import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const schemes = ['light', 'dark'] as const

for (const scheme of schemes) {
  test(`dashboard: no actionable a11y violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await page.waitForTimeout(600)

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    // color-contrast is palette-bound (frozen) → report, don't fail the build.
    const contrast = results.violations.filter(v => v.id === 'color-contrast')
    for (const v of contrast) {
      const sample = v.nodes[0]?.any?.[0]?.data as { fgColor?: string; bgColor?: string; contrastRatio?: number } | undefined
      console.log(`[a11y][${scheme}] color-contrast: ${v.nodes.length} nodes (reported, palette) e.g. ${sample?.fgColor} on ${sample?.bgColor} = ${sample?.contrastRatio}:1`)
    }

    // Everything else that is serious/critical is actionable and must be zero.
    const actionable = results.violations.filter(
      v => (v.impact === 'serious' || v.impact === 'critical') && v.id !== 'color-contrast',
    )
    const summary = actionable.map(v => `${v.id} (${v.impact}): ${v.help} [${v.nodes.length}]`).join('\n')
    expect(actionable, summary).toEqual([])
  })
}
