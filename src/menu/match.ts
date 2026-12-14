import type { Mode, Recipe } from './model'
import { materials, accepts } from './ingredients'

function compare(recipe: Recipe, owned: string[]) {
  const missing: string[] = []
  let hits = 0
  let related = false
  for (const item of recipe.items) {
    if (item.optional || item.extra) continue
    const candidates = accepts(item)
    // 原方指定的子类可满足通用品类，反过来只推荐，不能判定齐料。
    if (
      owned.some((id) => candidates.includes(id) || candidates.includes(materials.get(id)?.parent ?? ''))
    ) {
      hits++
    } else {
      missing.push(item.id)
      if (candidates.some((id) => owned.includes(materials.get(id)?.parent ?? ''))) related = true
    }
  }
  return { recipe, missing, hits, related }
}
export function missingIds(recipe: Recipe, owned: string[]) {
  return compare(recipe, owned).missing
}
export function match(rows: Recipe[], mode: Mode, owned: string[]) {
  if (!owned.length) return []
  return rows
    .filter((r) => mode === 'all' || r.mode === mode)
    .map((recipe) => compare(recipe, owned))
    .filter((row) => row.hits || row.related)
    .sort((a, b) => a.missing.length - b.missing.length || b.hits - a.hits)
}
