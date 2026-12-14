import { it, expect } from 'vitest'
import data from '../src/data/recipes.json'
import type { Recipe } from '../src/menu/model'
import { portion } from '../src/menu/portion'
const scale = (id: string, n: number) =>
  portion(
    (data as Recipe[]).find((r) => r.id === id)!,
    n,
  ).items.map((i) => i.quantity)
it('数值按杯数计算，补满、范围、估值与比例保留原量法', () => {
  expect(scale('california', 2)).toEqual(['90 ml', '240 ml', '每杯 补满'])
  expect(scale('cold-peach', 2)).toEqual(['2 瓶', '10–20 g'])
  expect(scale('orange-cola', 2)).toEqual(['50 ml', '约 500 ml', '约 300 ml'])
  expect(scale('vodka-tonic', 2)).toEqual(['每杯 1份', '每杯 2 或 3 份'])
  expect(scale('cran-jasmine', 1)).toEqual(['10 g', '10 朵', '30 g', '100 g'])
})
it('不累乘且限制一到六杯', () => {
  expect(scale('screwdriver', 7)[0]).toBe('270 ml')
  for (const n of [NaN, -1, 1, Infinity]) expect(scale('screwdriver', n)).toEqual(['45 ml', '90 ml'])
})
