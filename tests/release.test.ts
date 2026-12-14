import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import data from '../src/data/recipes.json'
import ingredients from '../src/data/ingredients.json'
import type { Recipe } from '../src/menu/model'
import { materials, accepts } from '../src/menu/ingredients'
import { menu } from '../src/menu/catalog'
const rows = data as Recipe[]
it('五十个不同名称和配比，材料字典无重复与悬空引用', () => {
  expect(rows).toHaveLength(50)
  expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
  expect(new Set(rows.map((r) => r.name)).size).toBe(rows.length)
  expect(
    new Set(rows.map((r) => JSON.stringify([...r.items].sort((a, b) => a.id.localeCompare(b.id))))).size,
  ).toBe(rows.length)
  expect(materials.size).toBe(ingredients.length)
  for (const i of materials.values()) {
    if (i.parent) expect(materials.has(i.parent)).toBe(true)
    expect(i.name.trim() && i.group.trim()).toBeTruthy()
  }
})
it.each(rows)('$name 的来源、用量、步骤、酒感和独立配图齐全', (r) => {
  expect(r.id).toMatch(/^[a-z0-9-]+$/)
  expect(existsSync('public/drinks/' + r.id + '.webp')).toBe(true)
  for (const text of [r.name, r.en, r.author, r.category, r.tip, ...r.steps, ...r.tools])
    expect(text.trim()).toBeTruthy()
  expect(r.url).toMatch(/^https:\/\/.+\/.+/)
  expect(['easy', 'pro']).toContain(r.mode)
  expect(typeof r.tried).toBe('boolean')
  expect(r.steps.length).toBeGreaterThan(0)
  expect(r.tools.length).toBeGreaterThan(0)
  expect(r.tags.length).toBeGreaterThan(0)
  expect([1, 2, 3]).toContain(r.sweet)
  expect([0, 1, 2, 3]).toContain(r.strength)
  expect(r.tags.includes('无酒精')).toBe(r.strength === 0)
  expect(r.items.some((i) => materials.get(i.id)?.group === '基酒')).toBe(r.strength !== 0)
  expect(new Set(r.items.map((i) => i.id)).size).toBe(r.items.length)
  for (const item of r.items) {
    for (const id of accepts(item)) expect(materials.has(id), id).toBe(true)
    if (item.optional !== undefined) expect(typeof item.optional).toBe('boolean')
    if (item.perCup) {
      expect(item.amount).toBeUndefined()
      expect(item.perCup.trim()).toBeTruthy()
    } else {
      expect(item.unit).toBeTruthy()
      expect(item.amount).toBeGreaterThanOrEqual(item.max ? 0 : 0.001)
      if (item.max) expect(item.max).toBeGreaterThan(item.amount!)
    }
  }
})
it.runIf(process.env.MORI_RELEASE === '1')('正式发布仍需实物试调', () => {
  expect(menu(rows, false).map((r) => r.id)).toEqual(rows.map((r) => r.id))
})
