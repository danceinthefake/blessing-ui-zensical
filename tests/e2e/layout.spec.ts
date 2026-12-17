import { test, expect } from '../../web/fixtures'
import { resolve } from 'node:path'

for (const width of [375, 1400]) {
  test(`island layout matches standalone Blessing UI at ${width}px`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('https://fonts.**/*', (route) => route.abort())
    await page.goto('/components/')
    await expect(page.locator('[data-bless-state=mounted]')).toHaveCount(16)

    // Render the same markup with the npm stylesheet alone. Compare computed
    // layout rather than pixels so font rasterization cannot hide regressions.
    const standalone = await context.newPage()
    await standalone.setViewportSize({ width, height: 900 })
    const fragments = await page
      .locator('.bless-island')
      .evaluateAll((nodes) => nodes.map((node) => node.outerHTML).join(''))
    await standalone.setContent(fragments)
    await standalone.addStyleTag({
      path: resolve('node_modules/blessing-ui/dist/blessing-ui.css'),
    })

    function measure() {
      const checks = {
        '.bless-eyecatch__title': [
          'fontSize',
          'lineHeight',
          'marginTop',
          'marginBottom',
          'color',
        ],
        '.bless-novel': ['display', 'paddingInlineStart'],
        '.bless-collapsible__summary': [
          'display',
          'paddingInlineStart',
          'paddingTop',
          'marginBottom',
        ],
        '.bless-code': ['display', 'marginTop'],
        '.bless-code__head': ['display', 'fontStyle', 'marginTop'],
        '.bless-code__pre': ['paddingTop', 'marginTop'],
        '.bless-code__pre > code': ['padding', 'borderWidth'],
        '.bless-steps': ['display', 'marginInlineStart', 'gap'],
        '.bless-steps__item': ['marginInlineStart'],
        '.bless-timeline__item': ['marginInlineStart', 'paddingBottom'],
        '.bless-table__cell': ['padding', 'borderBottomWidth'],
        '.bless-pagination__list': [
          'display',
          'listStyleType',
          'marginInlineStart',
        ],
      }
      return Object.fromEntries(
        Object.entries(checks).map(([selector, keys]) => {
          const style = getComputedStyle(document.querySelector(selector)!)
          return [
            selector,
            keys.map((k) => style[k as keyof CSSStyleDeclaration]),
          ]
        }),
      )
    }
    const reference = await standalone.evaluate(measure)
    await standalone.close()
    expect(await page.evaluate(measure)).toEqual(reference)
    const overflow = await page
      .locator('.bless-island')
      .evaluateAll((nodes) =>
        nodes
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.getAttribute('data-bless')),
      )
    expect(overflow).toEqual([])
    const labelsVisible = await page
      .locator('.bless-compare')
      .evaluate((slider) => {
        const bounds = slider.getBoundingClientRect()
        const split = bounds.left + bounds.width / 2
        function textBounds(selector: string) {
          const range = document.createRange()
          range.selectNodeContents(slider.querySelector(selector)!)
          return range.getBoundingClientRect()
        }
        return (
          textBounds('.bless-compare__after div').right < split &&
          textBounds('.bless-compare__before div').left > split
        )
      })
    expect(labelsVisible).toBe(true)
    await page.locator('.bless-collapsible__summary').first().click()
    await expect(
      page.getByText('No. The wheel includes compiled assets.'),
    ).toBeVisible()
  })
}
