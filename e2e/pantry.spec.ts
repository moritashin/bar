import { test, expect } from '@playwright/test'
test('单选伏特加，逐项补齐可乐和橙汁，切换模式', async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#/pantry')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('伏特加')
  await click('不限品牌，按原味选')
  await page.getByRole('link', { name: /查看 \d+ 款搭配/ }).click()
  await expect(page.getByRole('article')).toHaveCount(13)
  await expect(
    page.getByRole('region', { name: '只差一种' }).getByRole('link', { name: '螺丝起子' }),
  ).toContainText('还差橙汁')
  await expect(page.getByRole('link', { name: '大都会' })).toContainText('柠檬味伏特加')
  await page.screenshot({ path: info.outputPath('vodka.png') })
  await click('高手模式')
  await expect(page.getByRole('link', { name: '螺丝起子' })).toBeVisible()
  await click('懒人模式')
  await expect(page.getByRole('link', { name: '伏特加可乐' })).toBeVisible()
  await click('不限')
  await click('修改材料')
  await click('可乐')
  await page.getByRole('link', { name: /查看 \d+ 款搭配/ }).click()
  await expect(page.getByRole('region', { name: '现在就能做' })).toContainText('伏特加可乐')
  await click('修改材料')
  await click('橙汁')
  await page.getByRole('link', { name: /查看 \d+ 款搭配/ }).click()
  await expect(page.getByRole('region', { name: '现在就能做' })).toContainText('橙汁可乐伏特加')
  await expect(page.getByRole('region', { name: '现在就能做' })).toContainText('螺丝起子')
})
test('按品牌搜索，只有其他模式有结果时可恢复不限', async ({ page }) => {
  await page.goto('./#/pantry')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByRole('searchbox').fill('元气森林白桃')
  await click('白桃味苏打水')
  await page.getByRole('link', { name: /查看 \d+ 款搭配/ }).click()
  await click('懒人模式')
  await click('查看全部 1 款搭配')
  await expect(page.getByRole('link', { name: '白桃气泡冷泡茶' })).toContainText('还差乌龙茶叶')
})

test('勾齐材料后同一结果页完整覆盖 50 款，全部可以打开', async ({ page }) => {
  test.setTimeout(45000)
  await page.goto('./#/pantry')
  for (const name of ['基酒', '饮料', '糖浆', '鲜果']) {
    await page.getByRole('button', { name, exact: true }).click()
    const items = page.locator('.pantry section button[aria-pressed]')
    const count = await items.count()
    for (let i = 0; i < count; i++) {
      const item = items.nth(i)
      if ((await item.getAttribute('aria-pressed')) === 'true') continue
      const product = await item.locator('.bottle').count()
      await item.click()
      if (product) await page.getByRole('button', { name: '选用这瓶' }).click()
    }
  }
  await page.getByRole('link', { name: '查看 50 款搭配' }).click()
  const ready = page.getByRole('region', { name: '现在就能做' })
  await expect(ready.getByRole('article')).toHaveCount(50)
  await expect(page.locator('.needs')).toHaveCount(0)
  const links = await ready
    .getByRole('link')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')))
  expect(new Set(links).size).toBe(50)
})
