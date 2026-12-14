import { test, expect } from '@playwright/test'
test('白桃乌龙双杯和模式切换', async ({ page }) => {
  await page.goto('./#/recipe/peach-oolong?mode=easy')
  await expect(page.getByText('90 ml', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '增加杯数' }).click()
  await expect(page.getByText('180 ml', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '高手模式' }).click()
  await expect(page.getByText('白桃果泥', { exact: true })).toBeVisible()
  await expect(page.getByText('含糖白桃汽水', { exact: true })).toHaveCount(0)
  await expect(page.getByText('2 杯', { exact: true })).toBeVisible()
  await expect(page).toHaveURL(/mode=pro/)
})
