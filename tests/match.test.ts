import { expect, it } from 'vitest'
import data from '../src/data/recipes.json'
import type { Recipe } from '../src/menu/model'
import { match, missingIds } from '../src/menu/match'
const rows = data as Recipe[]
const get = (id: string) => rows.find((r) => r.id === id)!
it('每款可由单项材料发现，并能在集齐必需材料后直接调制', () => {
  expect(match(rows, 'all', [])).toEqual([])
  for (const r of rows) {
    const required = r.items.filter((x) => !x.optional && !x.extra).map((i) => i.id)
    expect(required.length).toBeGreaterThan(0)
    for (const id of required) {
      for (const mode of [r.mode, 'all'] as const) {
        const m = match(rows, mode, [id]).find((x) => x.recipe === r)
        expect(m, r.name + ' ' + id).toBeDefined()
        expect(m!.missing).not.toContain(id)
      }
    }
    expect(match(rows, 'all', required).find((x) => x.recipe === r)?.missing).toEqual([])
    expect(match([r], r.mode === 'easy' ? 'pro' : 'easy', required)).toEqual([])
  }
})
it('普通伏特加列出十二款直接匹配和一种风味基酒建议', () => {
  const results = match(rows, 'all', ['vodka'])
  expect(results.filter((r) => r.hits)).toHaveLength(12)
  expect(results.find((r) => r.recipe.id === 'cosmopolitan')?.missing).toContain('citron')
  expect(results.find((r) => r.recipe.id === 'screwdriver')?.missing).toEqual(['orange'])
  expect(results.find((r) => r.recipe.id === 'absolut-cola')?.missing).toEqual(['cola'])
  expect(results.some((r) => r.recipe.id === 'cuba-libre')).toBe(false)
})
it('可替换项满足其一即可，不将装饰、可选调料当作缺料或独立匹配', () => {
  expect(missingIds(get('sprite-mint'), ['rum', 'lime', 'mint', 'sparkling'])).toEqual([])
  expect(missingIds(get('grape-fizz'), ['grape', 'sparkling'])).toEqual([])
  expect(match([get('grape-fizz')], 'all', ['lemon'])).toEqual([])
  expect(missingIds(get('orange-tea'), ['orange', 'jasmine'])).toEqual([])
  expect(missingIds(get('pina-colada'), ['rum', 'coconut', 'pineapple'])).toEqual([
    'white-rum',
    'cream',
    'fresh-pineapple',
  ])
  expect(missingIds(get('absolut-cran'), ['vodka', 'cranberry'])).toEqual(['sweet-cranberry'])
})
it('相同材料不重复计数，齐料优先，缺同样多时命中多的在前', () => {
  const matches = match(rows, 'all', ['vodka', 'vodka', 'orange', 'cola'])
  expect(matches).toEqual(match(rows, 'all', ['vodka', 'orange', 'cola']))
  expect(matches[0].recipe.id).toBe('orange-cola')
  const counts = matches.map((m) => m.missing.length)
  expect(counts).toEqual([...counts].sort((a, b) => a - b))
})
