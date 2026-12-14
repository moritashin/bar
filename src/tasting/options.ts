import { drinks, byId, detail } from '../session'
import { displayItem } from '../menu/ingredients'
import type { Recipe } from '../menu/model'
import { portion } from '../menu/portion'
import type { Sample } from './book'

// 保留原有 30 款的 :ref 标识，调制、查来源和试调使用同一个版本。
export function recipeSample(recipe: Recipe, cups = 1): Sample {
  const part = portion(recipe, cups)
  return {
    key: recipe.id + ':ref',
    name: recipe.name,
    cups: part.count,
    mix: part.items
      .map(
        (i) =>
          displayItem(i) +
          ' ' +
          i.quantity +
          (i.optional ? '（可选）' : i.extra ? '（' + i.extra + '）' : ''),
      )
      .join('、'),
    steps: recipe.steps.join(' '),
  }
}
export const menuSamples = drinks.map((r) => ({
  ...recipeSample(r),
  id: r.id,
  category: r.category,
  author: r.author,
  url: r.url,
  also: r.also,
}))
export const sources = new Map(menuSamples.map((s) => [s.key, s]))
export function sampleRoute(key: string) {
  const [id, suffix] = key.split(':')
  if (suffix === 'ref' && byId.has(id)) return detail(id)
}
