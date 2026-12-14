import { test, expect } from '@playwright/test'
import data from '../src/data/recipes.json' with { type: 'json' }
test('每杯都能直达原始出处与评分入口，份量换算保留范围', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  test.setTimeout(45000)
  for (const r of data) {
    await page.goto('./#/recipe/' + r.id)
    await expect(page.getByRole('heading', { level: 1, name: r.name, exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: /原方 ·/ })).toHaveAttribute('href', r.url)
    await expect(page.getByText('我来试调')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), r.name).toBeLessThanOrEqual(
      320,
    )
  }
  await page.goto('./#/recipe/cold-peach')
  await expect(page.getByText('5–10 g')).toBeVisible()
  await page.getByLabel('增加杯数').click()
  await expect(page.getByText('10–20 g')).toBeVisible()
  await expect(page.getByText('2 瓶')).toBeVisible()
})
test('原参考链接可以继续评定，旧草案不会误指到新配方', async ({ page }) => {
  await page.goto('./#/tastings?tab=sources')
  await expect(page.getByRole('article')).toHaveCount(50)
  await page.goto('./#/recipe/peach-oolong?mode=easy')
  await expect(page.getByText(/这款配方已下架/)).toBeVisible()
})
