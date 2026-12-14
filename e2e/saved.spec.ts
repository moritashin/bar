import { test, expect } from '@playwright/test'
test('收藏刷新保留，链接可以直接打开', async ({ page }) => {
  await page.goto('./#/recipe/peach-oolong?mode=pro')
  await page.getByRole('button', { name: '收藏白桃乌龙' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '取消收藏白桃乌龙' })).toBeVisible()
  await page.goto('./#/saved')
  await expect(page.getByText('白桃乌龙', { exact: true })).toBeVisible()
})
