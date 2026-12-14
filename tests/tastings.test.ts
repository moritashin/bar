import { expect, it } from 'vitest'
import { decode, encode, merge, type Entry } from '../src/tasting/book'
import refs from '../src/data/references.json'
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
it('参考配方与站内试调状态分开管理', () => {
  expect(new Set(refs.map((r) => r.id)).size).toBe(refs.length)
  expect(refs.length).toBeGreaterThanOrEqual(30)
  for (const r of refs) {
    expect(new URL(r.url).protocol).toBe('https:')
    expect(r.author && r.mix && r.how).toBeTruthy()
    expect(recipes.some((item) => item.id === r.related)).toBe(true)
  }
})
