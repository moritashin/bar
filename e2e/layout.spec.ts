import { test, expect } from '@playwright/test'
for (const [width, height] of [
  [320, 640],
  [360, 800],
  [390, 844],
  [768, 1024],
  [1440, 900],
]) {
  test('布局检查 ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    for (const [name, path] of Object.entries({
      home: '/',
      pantry: '/pantry',
      recipe: '/recipe/peach-oolong?mode=easy',
    })) {
      await page.goto('./#' + path)
      await expect(
        page.locator({ home: '.hero', pantry: '.pantry', recipe: '.recipe' }[name]!),
      ).toBeVisible()
      await page.evaluate(async () => {
        await document.fonts.ready
        for (const img of document.images) img.loading = 'eager'
      })
      await expect
        .poll(() =>
          page.evaluate(() =>
            [...document.images]
              .filter((img) => !img.complete || !img.naturalWidth)
              .map((img) => img.src),
          ),
        )
        .toEqual([])
      await page.screenshot({ path: info.outputPath(name + '.png') })
      await page.screenshot({ path: info.outputPath(name + '-full.png'), fullPage: true })
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(
        width,
      )
    }
  })
}
