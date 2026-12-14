import { expect, it } from 'vitest'
import { decode, encode, merge, type Entry } from '../src/tasting/book'
import recipes from '../src/data/recipes.json'

const entry: Entry = {
  id: 'abc-1',
  created: 1710000000000,
  updated: 1710000000000,
  key: 'peach-oolong:easy',
  name: '白桃乌龙',
  mix: '金酒 30 ml',
  steps: '加冰',
  cups: 1,
  score: 4,
  sweet: '偏甜',
  acid: '刚好',
  body: '偏淡',
  decision: '调一下',
  actual: '桃汁',
  notes: '少加点',
}

it('导出可恢复原始快照，重复导入不覆盖已有评定', () => {
  const copy = decode(encode([entry]))
  expect(copy).toEqual([entry])
  expect(merge([entry], [{ ...entry, score: 1 }])).toEqual([entry])
  expect(merge([entry], [{ ...entry, id: 'other' }])).toHaveLength(2)
})
it('备份格式错误、分数或杯数越界时整批拒绝', () => {
  for (const bad of [
    '{}',
    'null',
    '[1]',
    encode([{ ...entry, score: 6 }]),
    encode([{ ...entry, cups: 0 }]),
    encode([{ ...entry, notes: 'x'.repeat(1001) }]),
  ])
    expect(() => decode(bad)).toThrow()
})
it('来源配方沿用旧编号，备份与下架做法可以一起恢复', () => {
  const original = { ...entry, id: 'ref-1', key: 'tea-sake:ref', name: '乌龙茶割' }
  expect(recipes.some((r) => r.id + ':ref' === original.key)).toBe(true)
  expect(decode(encode([entry, original]))).toEqual([entry, original])
})
