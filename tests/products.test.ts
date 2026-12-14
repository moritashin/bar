import { it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import products from '../src/data/products.json'
import { choices, productForRecipe } from '../src/menu/products'
import { materials } from '../src/menu/ingredients'
import { missingIds } from '../src/menu/match'
import type { Recipe } from '../src/menu/model'
import data from '../src/data/recipes.json'
it('商品映射、素材和署名完整', () => {
  expect(new Set(products.map((p) => p.id)).size).toBe(products.length)
  for (const p of products) {
    expect(materials.has(p.ingredient)).toBe(true)
    expect(existsSync('public/bottles/' + p.id + '.webp')).toBe(true)
    expect(p.author && p.license && p.keyword).toBeTruthy()
    expect(p.source).toMatch(/^https:\/\//)
    expect(choices(p.ingredient)).toContain(p)
  }
})
it('原方指定的品牌和原料不会被默认偏好替换', () => {
  expect(productForRecipe('vodka', '斯米诺伏特加')?.id).toBe('smirnoff')
  expect(productForRecipe('syrup', '冰糖糖浆')).toBeUndefined()
  expect(productForRecipe('grenadine')?.id).toBe('grenadine')
})
it('原味和风味伏特加不可互相算作齐料', () => {
  const get = (id: string) => (data as Recipe[]).find((r) => r.id === id)!
  expect(missingIds(get('screwdriver'), ['citron', 'orange'])).toEqual(['vodka'])
  expect(missingIds(get('cosmopolitan'), ['vodka'])).toContain('citron')
  expect(missingIds(get('tequila-sunrise'), ['syrup'])).toContain('grenadine')
})
