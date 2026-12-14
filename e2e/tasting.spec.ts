import { test, expect } from '@playwright/test'

test('不同原方分开评定，刷新、修改、再试与备份恢复', async ({ page, context }) => {
  await page.goto('./#/recipe/screwdriver')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('增加杯数')
  await click('我来试调')
  const modal = page.getByRole('dialog')
  await expect(modal).toContainText('180 ml')
  await expect(modal.getByText('保存评定')).toBeDisabled()
  await click('4 星')
  await click('偏甜')
  await click('调一下')
  await page.getByLabel('实际用料').fill('两杯橙汁共 140 ml')
  await page.getByLabel('品尝笔记').fill('橙香足，下次换果汁')
  await click('保存评定')
  await page.reload()
  await expect(page.getByText('我的评分 4/5')).toBeVisible()
  await page.goto('./#/recipe/cuba-libre')
  await expect(page.getByText('我的评分 4/5')).toHaveCount(0)
  await click('我来试调')
  await click('5 星')
  await click('保存评定')
  await page.getByRole('link', { name: '试调本' }).click()
  await expect(page.getByText('橙香足，下次换果汁')).toBeVisible()
  await expect(page.getByText('两杯橙汁共 140 ml')).toBeVisible()
  await page.getByRole('button', { name: '编辑' }).last().click()
  await click('3 星')
  await click('保存评定')
  await expect(page.getByText('3/5', { exact: true })).toBeVisible()
  const download = page.waitForEvent('download')
  await click('导出备份')
  const path = await (await download).path()
  await page
    .getByRole('article')
    .filter({ hasText: '橙香足，下次换果汁' })
    .getByRole('button', { name: '删除', exact: true })
    .click()
  await click('确认删除')
  await expect(page.getByText('橙香足，下次换果汁')).toHaveCount(0)
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.getByText('橙香足，下次换果汁')).toBeVisible()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.getByRole('button', { name: '编辑' })).toHaveCount(2)
  const other = await context.newPage()
  await other.goto('./#/recipe/cuba-libre')
  await expect(other.getByText('我的评分 5/5')).toBeVisible()
  await expect(other.getByText(/站内配方待复核/)).toBeVisible()
})

test('无酒精配方隐藏酒感，保留原方作者', async ({ page }) => {
  await page.goto('./#/recipe/grape-fizz')
  await expect(page.getByRole('link', { name: /蟹黄小笼包/ })).toBeVisible()
  await page.getByText('我来试调').click()
  await expect(page.getByRole('group', { name: '甜度' })).toBeVisible()
  await expect(page.getByRole('group', { name: '酒感' })).toHaveCount(0)
  await page.getByLabel('关闭评定').click()
  await page.goto('./#/recipe/orange-tea')
  await page.getByText('我来试调').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('group', { name: '酒感' })).toHaveCount(0)
})

test('首页可进试调本，参考配方可检索、打开来源、单独评分', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('./')
  await page.getByRole('link', { name: '试调本' }).click()
  await page.getByRole('button', { name: /全部配方/ }).click()
  await page.getByRole('searchbox').fill('自由古巴')
  await page.getByText('自由古巴', { exact: true }).click()
  await expect(page.getByRole('link', { name: /IBA/ })).toHaveAttribute(
    'href',
    'https://iba-world.com/iba-cocktail/cuba-libre/',
  )
  await page.getByRole('button', { name: '我来试调' }).click()
  await page.getByRole('button', { name: '5 星' }).click()
  await page.getByRole('button', { name: '保存评定' }).click()
  await page.getByRole('link', { name: '试调本' }).click()
  await expect(page.getByText('5/5', { exact: true })).toBeVisible()
  await expect(page.getByRole('article').getByRole('heading', { name: '自由古巴' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('存储损坏时保留原数据，不谎报持久化成功', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mori.tastings.v1', 'broken'))
  await page.goto('./#/recipe/cuba-libre')
  await page.getByText('我来试调').click()
  await page.getByLabel('3 星', { exact: true }).click()
  await page.getByText('保存评定').click()
  await expect(page.getByText(/仅保留在本页/).first()).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('mori.tastings.v1'))).toBe('broken')
})

test('同一配方多次试调和错误备份都不会丢失先前记录', async ({ page }, info) => {
  await page.goto('./#/recipe/screwdriver')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('我来试调')
  await click('4 星')
  await click('照做')
  await page.screenshot({ path: info.outputPath('editor.png') })
  await click('保存评定')
  await click('再评一次')
  await click('5 星')
  await click('保存评定')
  await page.getByRole('link', { name: '试调本' }).click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await page.locator('input[type=file]').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"format":"mori.tastings.v1","records":[{}]}'),
  })
  await expect(page.getByRole('alert')).toContainText('无法读取')
  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(2)
  await expect(page.getByText(/已评 1 \/ 50/)).toBeVisible()
  await page.screenshot({ path: info.outputPath('book.png') })
  await page.getByRole('button', { name: /全部配方/ }).click()
  await page.getByRole('button', { name: '评定螺丝起子' }).click()
  await expect(page.getByRole('dialog')).toContainText('橙汁')
})

test('原有参考评分仍对应同一杯，旧草案只保留历史，不算进新酒单', async ({ page }) => {
  await page.addInitScript(() => {
    const saved = {
      created: 1710000000000,
      updated: 1710000000000,
      cups: 1,
      score: 4,
      actual: '',
      notes: '保留笔记',
      mix: '原始用量',
      steps: '原始步骤',
      decision: '',
      acid: '',
      sweet: '',
      body: '',
    }
    localStorage.setItem(
      'mori.tastings.v1',
      JSON.stringify({
        format: 'mori.tastings.v1',
        records: [
          { ...saved, id: 'a1', key: 'tea-sake:ref', name: '乌龙茶割' },
          { ...saved, id: 'a2', key: 'peach-oolong:easy', name: '白桃乌龙' },
        ],
      }),
    )
  })
  await page.goto('./#/tastings?tab=log')
  await expect(page.getByText('保留笔记')).toHaveCount(2)
  await expect(page.getByText(/已评 1 \/ 50/)).toBeVisible()
  await expect(page.getByRole('link', { name: '当前配方' })).toHaveCount(1)
  await page.getByRole('link', { name: '当前配方' }).click()
  await expect(page.getByText('我的评分 4/5')).toBeVisible()
  await expect(page.getByRole('heading', { name: '乌龙茶割' })).toBeVisible()
})
