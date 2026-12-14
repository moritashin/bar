import { expect, it } from 'vitest'
import data from '../src/data/recipes.json'
import { menu } from '../src/menu/catalog'
import type { Recipe } from '../src/menu/model'

const peach = (data as Recipe[]).find((row) => row.id === 'peach-oolong')!

it('白桃乌龙两版独立计量，高手版只将糖浆列为可选', () => {
  expect(peach.easy.items).toEqual([
    { id: 'gin', amount: 30, unit: 'ml' },
    { id: 'oolong', amount: 60, unit: 'ml' },
    { id: 'peach-soda', amount: 90, unit: 'ml' },
  ])
  expect(peach.pro?.items.map((i) => i.amount)).toEqual([30, 30, 60, 5, 60, 5])
  expect(peach.pro?.items.filter((i) => i.optional)).toEqual([
    { id: 'syrup', amount: 5, unit: 'ml', optional: true },
  ])
})

it('预览保留草案，正式菜单需要已试调的懒人版作为默认入口', () => {
  const draft = { ...peach, easy: { ...peach.easy, tried: false } }
  expect(menu([draft], true)).toEqual([draft])
  expect(menu([draft], false)).toEqual([])
  expect(menu([{ ...draft, pro: { ...peach.pro!, tried: true } }], false)).toEqual([])
})

it('正式菜单独立过滤高手版且保留预览数据和原有顺序', () => {
  const easy = { ...peach.easy, tried: true }
  const partial = { ...peach, easy, pro: { ...peach.pro!, tried: false } }
  const complete = { ...peach, id: 'complete', easy, pro: { ...peach.pro!, tried: true } }
  const rows = [partial, complete]
  const visible = menu(rows, false)
  expect(visible.map((r) => r.id)).toEqual(['peach-oolong', 'complete'])
  expect(visible[0].pro).toBeUndefined()
  expect(visible[1].pro).toEqual(complete.pro)
  expect(menu(rows, true)[0].pro?.tried).toBe(false)
})
