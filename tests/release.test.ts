import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import ingredients from '../src/data/ingredients.json'
import data from '../src/data/recipes.json'
import { menu } from '../src/menu/catalog'
import type { Recipe } from '../src/menu/model'

const recipes = data as Recipe[]
const materials = new Map(ingredients.map((i) => [i.id, i]))

it('材料编号唯一，含糖和无糖白桃饮料各自独立', () => {
  expect(materials.size).toBe(ingredients.length)
  for (const i of ingredients) {
    expect(i.id).toMatch(/^[a-z0-9-]+$/)
    expect(i.name.trim()).toBeTruthy()
    expect(i.group.trim()).toBeTruthy()
  }
  expect(materials.get('peach-soda')?.name).toBe('含糖白桃汽水')
  expect(materials.get('peach-zero')?.name).toBe('无糖白桃气泡水')
})

it('酒单至少有 12 款、4 个高手版，并包含无酒精选项', () => {
  expect(recipes.length).toBeGreaterThanOrEqual(12)
  expect(recipes.filter((r) => r.pro).length).toBeGreaterThanOrEqual(4)
  expect(recipes.some((r) => r.tags.includes('无酒精'))).toBe(true)
  expect(new Set(recipes.map((r) => r.id)).size).toBe(recipes.length)
  expect(new Set(recipes.map((r) => r.name)).size).toBe(recipes.length)
})

it.each(recipes)('$name 的材料、用量、步骤与风味标记完整', (recipe) => {
  expect(recipe.id).toMatch(/^[a-z0-9-]+$/)
  for (const text of [recipe.name, recipe.en, recipe.reason]) expect(text.trim()).toBeTruthy()
  expect(recipe.tags.length).toBeGreaterThan(0)
  for (const tag of recipe.tags) expect(['茶香', '果香', '气泡', '无酒精']).toContain(tag)
  expect(recipe.easy.steps.length).toBeLessThanOrEqual(3)
  for (const method of [recipe.easy, recipe.pro]) {
    if (!method) continue
    expect(typeof method.tried).toBe('boolean')
    expect(method.minutes).toBeGreaterThan(0)
    expect(method.tools.length).toBeGreaterThan(0)
    expect(method.steps.length).toBeGreaterThan(0)
    for (const text of [...method.steps, ...method.tools, method.tip]) expect(text.trim()).toBeTruthy()
    expect([1, 2, 3]).toContain(method.sweet)
    expect([0, 1, 2, 3]).toContain(method.strength)
    const alcoholFree = recipe.tags.includes('无酒精')
    expect(method.strength === 0).toBe(alcoholFree)
    expect(method.items.some((i) => materials.get(i.id)?.group === '基酒')).toBe(!alcoholFree)
    expect(method.items.some((i) => !i.optional)).toBe(true)
    let hasOptional = false
    for (const item of method.items) {
      if (item.optional !== undefined) expect(typeof item.optional).toBe('boolean')
      expect(materials.has(item.id), item.id).toBe(true)
      expect(item.amount).toBeGreaterThan(0)
      expect(['ml', 'g', '片', '个']).toContain(item.unit)
      if (hasOptional) expect(item.optional).toBe(true)
      hasOptional ||= item.optional === true
    }
  }
})

it.runIf(process.env.MORI_RELEASE === '1')('正式菜单全部通过试调并有配图', () => {
  const untried = recipes.flatMap((r) => [
    ...(!r.easy.tried ? [r.id + '/easy'] : []),
    ...(r.pro && !r.pro.tried ? [r.id + '/pro'] : []),
  ])
  expect(untried, '仍有做法未完成试调').toEqual([])
  const rows = menu(recipes, false)
  expect(rows.length).toBeGreaterThanOrEqual(12)
  expect(rows.filter((r) => r.pro).length).toBeGreaterThanOrEqual(4)
  expect(rows.some((r) => r.tags.includes('无酒精'))).toBe(true)
  for (const r of rows) expect(existsSync('public/drinks/' + r.id + '.webp'), r.name).toBe(true)
})
