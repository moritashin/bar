import type { Mode, Recipe, Method } from './model'

function requiredIds(method: Method) {
  return [...new Set(method.items.filter((item) => !item.optional).map((item) => item.id))]
}

export function missingIds(method: Method, owned: string[]) {
  return requiredIds(method).filter((id) => !owned.includes(id))
}

export function match(rows: Recipe[], mode: Mode, owned: string[]) {
  if (!owned.length) return []
  const selected = new Set(owned)
  return rows
    .flatMap((recipe) => {
      const method = recipe[mode]
      if (!method) return []
      const required = requiredIds(method)
      const missing = required.filter((id) => !selected.has(id))
      // 只要用到至少一种已选的必需材料，就保留这杯作为搭配建议。
      return missing.length < required.length ? [{ recipe, missing }] : []
    })
    .sort((a, b) => a.missing.length - b.missing.length)
}
