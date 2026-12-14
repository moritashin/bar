import { expect, it } from 'vitest'
import data from '../src/data/recipes.json'
import type { Recipe } from '../src/menu/model'
import { match } from '../src/menu/match'
it('不混淆含糖、无糖和不同做法', () => {
  const rows = (data as Recipe[]).filter((r) => r.id === 'peach-oolong')
  const owned = ['gin', 'oolong', 'peach-soda']
  expect(match(rows, 'easy', owned)[0].missing).toEqual([])
  expect(match(rows, 'easy', ['gin', 'oolong', 'peach-zero'])[0].missing).toEqual(['peach-soda'])
  expect(match(rows, 'pro', owned)[0].missing).toEqual([
    'peach-puree',
    'cold-oolong',
    'fresh-lemon',
    'soda',
  ])
  expect(match(rows, 'pro', ['syrup'])).toEqual([])
  expect(match(rows, 'pro', ['oolong', 'peach-soda'])).toEqual([])
  expect(match(rows, 'easy', [])).toEqual([])
})
it('只选伏特加时保留所有相关做法，列出每一种缺料', () => {
  const rows = data as Recipe[]
  const easy = match(rows, 'easy', ['vodka'])
  expect(easy.map(({ recipe, missing }) => [recipe.id, missing])).toEqual([
    ['lychee-jasmine', ['lychee-juice', 'jasmine']],
    ['lemon-tea', ['iced-tea', 'lemon']],
    ['grape-soda', ['grape-juice', 'sparkling-water']],
  ])
  expect(match(rows, 'pro', ['vodka']).map(({ recipe }) => recipe.id)).toEqual(['lychee-jasmine'])
})
it('每种必需材料单独选择，都能找出当前模式下用到它的配方', () => {
  const rows = data as Recipe[]
  for (const mode of ['easy', 'pro'] as const) {
    const required = (r: Recipe) => r[mode]?.items.filter((i) => !i.optional).map((i) => i.id) ?? []
    for (const id of new Set(rows.flatMap(required))) {
      const expected = rows.filter((r) => required(r).includes(id)).map((r) => r.id)
      expect(
        match(rows, mode, [id])
          .map((r) => r.recipe.id)
          .sort(),
      ).toEqual(expected.sort())
    }
  }
})
it('补料越少越靠前，不重复计算已选材料', () => {
  const rows = data as Recipe[]
  const results = match(rows, 'easy', ['vodka', 'vodka', 'iced-tea', 'grape-juice', 'sparkling-water'])
  const counts = results.map((row) => row.missing.length)
  expect(counts).toEqual([...counts].sort((a, b) => a - b))
  expect(new Set(counts)).toEqual(new Set([0, 1, 2]))
})
it('可选糖浆不计缺料，能直接做的排在前面', () => {
  const rows = data as Recipe[]
  const result = match(rows, 'easy', ['gin', 'oolong', 'peach-soda', 'jasmine'])
  const index = result.findIndex((r) => r.recipe.id === 'jasmine-tonic')
  expect(index).toBeGreaterThan(result.findIndex((r) => r.recipe.id === 'peach-oolong'))
  expect(result[index].missing).toEqual(['tonic'])
  const pro = match(rows, 'pro', ['gin', 'peach-puree', 'cold-oolong', 'fresh-lemon', 'soda'])
  expect(pro.find((r) => r.recipe.id === 'peach-oolong')?.missing).toEqual([])
})
