import { test, expect } from '../../web/fixtures'

test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.**/*', (route) => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('preview tools, narrow layouts and chunk requests across pages', async ({
  page,
}) => {
  const failures: string[] = []
  page.on('response', (response) => {
    if (response.url().includes('/chunks/') && !response.ok())
      failures.push(response.url())
  })
  await page.goto('/reading/')
  const tools = page.getByRole('form', { name: 'Preview settings' })
  await tools.getByLabel('Width').selectOption('320px')
  await tools.getByLabel('Palette').selectOption('izumi')
  await tools.getByLabel('Show outlines').check()
  for (const [path, count] of [
    ['reading', 16],
    ['controls', 11],
    ['tables', 3],
  ] as const) {
    if (path !== 'reading')
      await page.locator(`article > p:last-child a[href*="${path}"]`).click()
    await expect(page.locator('[data-bless-state=mounted]')).toHaveCount(count)
    await expect(tools).toHaveCount(1)
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'izumi')
    await expect(page.locator('.bless-island').first()).toHaveCSS(
      'outline-style',
      'dashed',
    )
    const overflow = await page
      .locator('.bless-island')
      .evaluateAll((nodes) =>
        nodes
          .filter(
            (el) => el.clientWidth > 320 || el.scrollWidth > el.clientWidth + 1,
          )
          .map((el) => el.getAttribute('data-bless')),
      )
    expect(overflow).toEqual([])
  }
  expect(failures).toEqual([])
  await tools.getByRole('button', { name: 'Reset' }).click()
  await expect(tools.getByLabel('Width')).toHaveValue('100%')
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'megumi')
})

test('rich Markdown, spoiler focus and expansion', async ({ page }) => {
  await page.goto('/reading/')
  await expect(page.locator('[data-bless-state=mounted]')).toHaveCount(16)
  await expect(page.locator('.bless-card ol ul li')).toHaveCount(2)
  await expect(page.locator('.bless-card table tbody tr')).toHaveCount(2)
  await page
    .getByRole('button', { name: /Where was the ticket/ })
    .press('Enter')
  await expect(page.locator('.bless-spoiler').first()).toBeFocused()
  await expect(page.locator('.bless-readmore__toggle')).toHaveCount(1)
  await page.getByRole('button', { name: 'Read more' }).click()
  await page.getByRole('button', { name: 'Show less' }).click()
  await expect(page.locator('.bless-readmore__toggle')).toHaveAttribute(
    'aria-expanded',
    'false',
  )
})

test('manual tabs, multiple disclosures and independent sliders', async ({
  page,
}) => {
  await page.goto('/controls/')
  const draft = page.getByRole('tab', { name: 'Draft' })
  await draft.press('ArrowRight')
  await expect(draft).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Enter')
  await expect(
    page.getByText('Two reviewers are reading the draft.'),
  ).toBeVisible()
  for (const summary of ['Check spelling', 'Check links'])
    await page.getByText(summary, { exact: true }).click()
  await expect(page.locator('details[open].bless-collapsible')).toHaveCount(2)
  const vertical = page.getByRole('slider', { name: 'Translation progress' })
  await vertical.press('End')
  // WebKit reverses Home and End on native vertical ranges.
  const end = await vertical.inputValue()
  await vertical.press('Home')
  expect([end, await vertical.inputValue()].sort()).toEqual(['0', '100'])
  await expect(
    page.getByRole('slider', { name: 'Draft progress' }),
  ).toHaveValue('35')
})

test('table sorting and isolated filters', async ({ page }) => {
  await page.goto('/tables/')
  const tables = page.locator('.bless-datatable')
  const first = tables.first()
  await first.getByRole('button', { name: 'Pages', exact: true }).click()
  await expect(first.locator('tbody tr td:last-child')).toHaveText([
    '9',
    '12',
    '24',
  ])
  const search = first.getByLabel('Search rows')
  await search.fill('Mira')
  await expect(first.locator('tbody tr td:nth-child(2)')).toHaveText([
    'Mira',
    'Mira',
    'Mira',
  ])
  await search.fill('zzz')
  await expect(first.getByText('No rows.')).toBeVisible()
  await expect(tables.nth(1).locator('tbody tr')).toHaveCount(3)
  await expect(tables.last().getByText('No rows.')).toBeVisible()
  await search.clear()
  await expect(first.locator('tbody tr')).toHaveCount(3)
})

test('package manager selection propagates to the second command', async ({
  page,
}) => {
  await page.goto('/controls/')
  const commands = page.locator('.bless-code')
  await expect(commands).toHaveCount(2)
  await commands.first().getByRole('tab', { name: 'npm', exact: true }).click()
  await expect(commands.first()).toContainText('npm install')
  // Reproduced with two standalone BlessCodeTabs instances. An upstream
  // fix should cause an unexpected pass so this annotation can be removed.
  test.fail(
    true,
    'Blessing UI 0.15.0 does not notify the second CodeTabs instance',
  )
  await expect(commands.last()).toContainText('npm run test', { timeout: 1000 })
})

test('dismissing an alert removes its layout space', async ({ page }) => {
  await page.goto('/reading/')
  const alert = page.locator('[data-bless="BlessAlert"]').first()
  await alert.getByRole('button').click()
  await expect(alert).toHaveCSS('display', 'none')
  await expect(page.locator('.bless-alert')).toHaveCount(2)
})

test('accordion arrows fit inside the summary at phone width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/controls/')
  const arrows = page.locator('.bless-collapsible__chevron')
  await expect(arrows).toHaveCount(4)
  const clipped = await arrows.evaluateAll(
    (nodes) =>
      nodes.filter((arrow) => {
        const box = arrow.getBoundingClientRect()
        const summary = arrow.closest('summary')!.getBoundingClientRect()
        return box.left < summary.left || box.right > summary.right
      }).length,
  )
  expect(clipped).toBe(0)
})

test.describe('static tables', () => {
  test.use({ javaScriptEnabled: false })
  test('render column labels, visible values and empty state', async ({
    page,
  }) => {
    await page.goto('/tables/')
    const list = page.getByRole('table', { name: 'Reading list' })
    await expect(list.getByRole('columnheader')).toHaveText([
      'Title',
      'Author',
      'Pages',
    ])
    await expect(list.locator('tbody tr').first().getByRole('cell')).toHaveText(
      ['Winter', 'Mira', '105'],
    )
    await expect(list.locator('tbody tr')).toHaveCount(7)
    await expect(
      page.getByRole('table', { name: 'Unassigned reviews' }),
    ).toContainText('No rows.')
  })
})
