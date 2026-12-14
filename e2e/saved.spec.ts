import { test, expect } from '@playwright/test'
test('收藏刷新保留，链接可以直接打开', async ({ page }) => {
  await page.goto('./#/recipe/screwdriver')
  await page.getByRole('button', { name: '收藏螺丝起子' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '取消收藏螺丝起子' })).toBeVisible()
  await page.goto('./#/saved')
  await expect(page.getByText('螺丝起子', { exact: true })).toBeVisible()
})
