import { expect, it } from 'vitest'
import data from '../src/data/recipes.json'
import type { Recipe } from '../src/menu/model'
import { match } from '../src/menu/match'
it('不混淆含糖、无糖和不同做法', () => {
  const rows = (data as Recipe[]).filter((r) => r.id === 'peach-oolong')
  const owned = ['gin', 'oolong', 'peach-soda']
  expect(match(rows, 'easy', owned)[0].missing).toEqual([])
  expect(match(rows, 'easy', ['gin', 'oolong', 'peach-zero'])[0].missing).toEqual(['peach-soda'])
  expect(match(rows, 'pro', owned)).toEqual([])
  expect(match(rows, 'easy', [])).toEqual([])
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
