import { test, expect } from '@playwright/test'
test('删去汽水后明确缺料', async ({ page }) => {
  await page.goto('./#/pantry')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  for (const name of ['金酒', '无糖乌龙茶', '含糖白桃汽水']) await click(name)
  await click('查看匹配结果')
  await expect(page.getByRole('region', { name: '现在就能做' })).toContainText('白桃乌龙')
  await click('修改材料')
  await click('含糖白桃汽水')
  await click('查看匹配结果')
  await expect(page.getByText('还差含糖白桃汽水')).toBeVisible()
})
