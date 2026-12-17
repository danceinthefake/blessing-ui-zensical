import { test, expect, AxeBuilder } from '../../web/fixtures'

test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.**/*', (route) => route.abort())
})

test('lazy islands survive instant navigation', async ({ page }) => {
  const chunks: string[] = []
  page.on('request', (req) => {
    if (req.url().includes('/chunks/')) chunks.push(req.url())
  })
  await page.goto('/')
  await page.evaluate(
    () => (document.documentElement.dataset.session = 'initial'),
  )
  expect(chunks).toEqual([])
  await page.locator('article a[href*="components"]').click()
  await expect(page.locator('[data-bless-state=mounted]')).toHaveCount(16)
  expect(
    await page.evaluate(() => document.documentElement.dataset.session),
  ).toBe('initial')
  expect(chunks.some((url) => url.includes('BlessTabs'))).toBe(true)
  await page.getByRole('tab', { name: 'Windows' }).click()
  await expect(page.getByText('Open PowerShell.')).toBeVisible()
  const host = await page.locator('[data-bless=BlessTabs]').elementHandle()
  await page.locator('article a[href*="theme"]').click()
  await expect(page.locator('article h1')).toHaveText('Theme')
  await expect
    .poll(() => host!.evaluate((el) => el.getAttribute('data-bless-state')))
    .toBeNull()
})

test('fallback without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  })
  const page = await context.newPage()
  await page.goto('/components/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('[data-bless=BlessAlert] strong')).toHaveText(
    'Markdown',
  )
  await expect(
    page.getByText('Open PowerShell.', { exact: false }),
  ).toBeVisible()
  const colors = await page.evaluate(() => {
    const root = document.documentElement
    root.dataset.palette = 'unknown'
    return ['golden', 'slate', 'unknown'].map((scheme) => {
      document.body.dataset.mdColorScheme = scheme
      const css = getComputedStyle(root)
      return ['--bless-color-bg', '--bless-color-accent-text'].map((prop) =>
        css.getPropertyValue(prop).trim(),
      )
    })
  })
  expect(colors).toEqual([
    ['#f6e7d4', '#b63c5c'],
    ['#111525', '#f47a9c'],
    ['#f6f1ee', '#b63c5c'],
  ])
  await context.close()
})

test('mood toggle, reduced motion and contrast across all palettes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/theme/')
  for (const [scheme, theme] of [
    ['default', 'light'],
    ['golden', 'golden'],
    ['slate', 'dark'],
  ]) {
    await expect(page.locator('body')).toHaveAttribute(
      'data-md-color-scheme',
      scheme,
    )
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    for (const palette of [
      'megumi',
      'utaha',
      'izumi',
      'michiru',
      'eriri',
      'tomoya',
    ]) {
      const values = await page.evaluate((palette) => {
        document.documentElement.dataset.palette = palette
        const styles = getComputedStyle(document.body)
        function luminance(prop: string) {
          const probe = document.createElement('span')
          probe.style.color = 'var(' + prop + ')'
          document.body.append(probe)
          const rgb = getComputedStyle(probe).color.match(/\d+/g)!.map(Number)
          probe.remove()
          return rgb.reduce((sum, v, i) => {
            const c = v / 255
            return (
              sum +
              [0.2126, 0.7152, 0.0722][i] *
                (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            )
          }, 0)
        }
        const bg = luminance('--md-default-bg-color')
        const ratios = [
          '--md-default-fg-color',
          '--md-typeset-a-color',
          '--md-primary-fg-color',
        ].map((prop) => {
          const fg = luminance(prop)
          return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)
        })
        return {
          ratios,
          duration: getComputedStyle(document.querySelector('article a')!)
            .transitionDuration,
          bg: styles.getPropertyValue('--bless-color-bg').trim(),
        }
      }, palette)
      expect(values.duration).toBe('0s')
      expect(Math.min(...values.ratios)).toBeGreaterThanOrEqual(4.5)
      expect(values.bg).toBe(
        { default: '#f6f1ee', golden: '#f6e7d4', slate: '#111525' }[scheme],
      )
    }
    await page
      .locator('[data-md-component=palette] label:visible')
      .first()
      .click()
  }
})

for (const path of [
  '/',
  '/theme/',
  '/components/',
  '/reading/',
  '/controls/',
  '/tables/',
]) {
  test('WCAG A and AA on ' + path, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    const total = await page.locator('[data-bless]').count()
    await expect(page.locator('[data-bless-state=mounted]')).toHaveCount(total)
    const issues: unknown[] = []
    for (const scheme of ['default', 'golden', 'slate']) {
      await page.evaluate(
        (scheme) => (document.body.dataset.mdColorScheme = scheme),
        scheme,
      )
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      issues.push(
        ...results.violations.map((v) => [
          scheme,
          v.id,
          v.nodes.map((n) => [n.target, n.failureSummary]),
        ]),
      )
    }
    expect(issues).toEqual([])
  })
}
