import { test, expect } from '@playwright/test'
test('酒单按当前模式显示', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: '探索酒单' })).toBeVisible()
  await page.getByRole('button', { name: '高手模式' }).click()
  await expect(page.getByRole('link', { name: /白桃乌龙/ })).toBeVisible()
  await expect(page.getByRole('button', { name: '高手模式' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: /白桃乌龙/ })).toHaveAttribute('href', /mode=pro/)
})
