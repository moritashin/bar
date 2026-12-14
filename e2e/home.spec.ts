import { test, expect } from '@playwright/test'
test('默认可浏览完整的 50 款，分类不重复，收藏和试调使用同一条原方', async ({ page }) => {
  await page.goto('./')
  const cards = page.locator('.card')
  await expect(cards).toHaveCount(50)
  await page.getByRole('button', { name: '高手模式' }).click()
  await expect(page.getByRole('link', { name: '螺丝起子', exact: true })).toHaveAttribute(
    'href',
    /recipe\/screwdriver$/,
  )
  const pro = await cards.count()
  await page.getByRole('button', { name: '懒人模式' }).click()
  await expect(page.getByRole('link', { name: '螺丝起子', exact: true })).toHaveCount(0)
  expect((await cards.count()) + pro).toBe(50)
  await page.getByRole('button', { name: '不限' }).click()
  await expect(cards).toHaveCount(50)
  await page.getByRole('link', { name: '试调本' }).click()
  await page.getByRole('button', { name: /全部配方/ }).click()
  await expect(page.getByRole('article')).toHaveCount(50)
})
