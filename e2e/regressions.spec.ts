import { expect, test } from '@playwright/test'

test('固定随机值时连续换杯也会排除当前一杯', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await page.goto('./#/')
  const title = page.getByRole('heading', { level: 1 })
  for (let i = 0; i < 3; i++) {
    const before = await title.innerText()
    await page.getByRole('button', { name: '换一杯' }).click()
    await expect(title).not.toHaveText(before)
  }
})

test('按当前模式的可选材料搜索，卡片仍只列必需材料', async ({ page }) => {
  await page.goto('./#/')
  await page.getByLabel('搜索配方').click()
  await page.getByRole('searchbox').fill('糖浆')
  await page.getByRole('button', { name: '高手模式' }).click()
  const peach = page.getByRole('link', { name: '橙 C 冰茶' })
  await expect(peach).toHaveCount(0)
  await page.getByRole('button', { name: '懒人模式' }).click()
  await expect(peach).toBeVisible()
  await expect(peach).not.toContainText('糖浆')
})

test('分享保留部署路径和配方，去除页面和路由的额外参数', async ({ page, baseURL }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto('./?source=invite#/recipe/screwdriver?cups=4')
  await page.getByLabel('复制分享链接').click()
  await expect(page.getByLabel('配方链接')).toHaveValue(new URL('./#/recipe/screwdriver', baseURL).href)
})

test('读取收藏失败时仅更新会话并提示，不覆盖原有收藏', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('mori.saved.v1', '["lime-cola"]')
    const getItem = Storage.prototype.getItem
    Storage.prototype.getItem = function (key) {
      if (key === 'mori.saved.v1') {
        Storage.prototype.getItem = getItem
        throw new Error('读取失败')
      }
      return getItem.call(this, key)
    }
  })
  await page.goto('./#/recipe/screwdriver')
  await page.getByLabel('收藏螺丝起子').click()
  await expect(page.getByRole('status')).toContainText('仅在当前页面有效')
  await page.goto('./#/saved')
  await page.getByLabel('取消收藏螺丝起子').click()
  await expect(page.getByText('还没有收藏的配方')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('mori.saved.v1'))).toBe('["lime-cola"]')
})

test('两个标签页合并收藏并同步取消，漏掉一次存储通知也不丢失', async ({ page, context }) => {
  const other = await context.newPage()
  // 模拟第二个标签页提交时尚未收到第一个标签页的更新。
  await other.addInitScript(() => {
    window.addEventListener('storage', (event) => event.stopImmediatePropagation(), { once: true })
  })
  await Promise.all([page.goto('./#/'), other.goto('./#/')])
  await expect(other.getByLabel('收藏自由古巴')).toBeVisible()
  await page.getByLabel('收藏螺丝起子').click()
  await other.getByLabel('收藏自由古巴').click()
  await expect(page.getByLabel('取消收藏自由古巴')).toBeVisible()
  await expect(other.getByLabel('取消收藏螺丝起子')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('取消收藏螺丝起子')).toBeVisible()
  await page.getByLabel('取消收藏自由古巴').click()
  await expect(other.getByLabel('收藏自由古巴', { exact: true })).toBeVisible()
  await other.reload()
  await expect(other.getByLabel('取消收藏螺丝起子')).toBeVisible()
  await expect(other.getByLabel('收藏自由古巴', { exact: true })).toBeVisible()
})
