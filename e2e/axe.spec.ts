import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const schemes = ['light', 'dark'] as const

for (const scheme of schemes) {
  test(`dashboard: no serious/critical a11y violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await page.getByText('Portfolio', { exact: false }).first().waitFor({ timeout: 10_000 }).catch(() => {})
    await page.waitForTimeout(500)

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    const serious = results.violations.filter(
      v => v.impact === 'serious' || v.impact === 'critical',
    )
    const summary = serious.map(v => `${v.id} (${v.impact}): ${v.help} [${v.nodes.length}]`).join('\n')
    expect(serious, summary).toEqual([])
  })
}
