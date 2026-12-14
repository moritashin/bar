import { expect, it } from 'vitest'
import type { Recipe } from '../src/menu/model'
import { portion } from '../src/menu/portion'
import data from '../src/data/recipes.json'

const recipes = data as Recipe[]
it('从单杯原值换算，边界及反复切换不会叠乘', () => {
  const peach = recipes.find((r) => r.id === 'peach-oolong')!
  const before = JSON.stringify(peach)
  expect(portion(peach, 'easy', 2).items.map((item) => item.amount)).toEqual([60, 120, 180])
  expect(portion(peach, 'pro', 2).items.find((i) => i.id === 'syrup')?.amount).toBe(10)
  expect(portion(peach, 'easy', Infinity).count).toBe(1)
  expect(portion(peach, 'easy', -1).count).toBe(1)
  expect(portion(peach, 'easy', 7).count).toBe(6)
  expect(JSON.stringify(peach)).toBe(before)
})
it('不存在的做法回落到懒人版', () => {
  const row = recipes.find((r) => !r.pro)!
  expect(portion(row, 'pro', 1).mode).toBe('easy')
  expect(portion(row, 'invalid', 2).mode).toBe('easy')
})
