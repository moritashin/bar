import type { Mode, Recipe, Method } from './model'
export function missingIds(method: Method, owned: string[]) {
  const need = method.items.filter((x) => !x.optional).map((x) => x.id)
  return [...new Set(need)].filter((id) => !owned.includes(id))
}
export function match(rows: Recipe[], mode: Mode, owned: string[]) {
  if (!owned.length) return []
  return rows
    .filter((r) => r[mode])
    .map((recipe) => ({ recipe, missing: missingIds(recipe[mode]!, owned) }))
    .filter((row) => row.missing.length <= 1)
    .sort((a, b) => a.missing.length - b.missing.length)
}
