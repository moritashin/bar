import references from '../data/references.json'
import { drinks, label, byId } from '../session'
import type { Recipe, Mode } from '../menu/model'
import { portion } from '../menu/portion'
import type { Sample } from './book'

export function recipeSample(recipe: Recipe, mode: Mode, cups = 1): Sample {
  const part = portion(recipe, mode, cups)
  return {
    key: recipe.id + ':' + part.mode,
    name: recipe.name,
    cups: part.count,
    mix: part.items
      .map((i) => label(i.id) + ' ' + i.amount + ' ' + i.unit + (i.optional ? '（可选）' : ''))
      .join('、'),
    steps: part.steps.join(' '),
  }
}
export const menuSamples = drinks.flatMap((r) => [
  recipeSample(r, 'easy'),
  ...(r.pro ? [recipeSample(r, 'pro')] : []),
])
export const sourceSamples = references.map((r) => ({ ...r, key: r.id + ':ref', cups: 1, steps: r.how }))
export const sources = new Map(sourceSamples.map((r) => [r.key, r]))
// 同一份参考可以用于不同酒款的对照，仍只保留一份评定历史。
const moreRelated: Record<string, string[]> = {
  'lime-jasmine': ['lychee-ice', 'gin-jasmine'],
  'peach-lime': ['cold-peach', 'sprite-mint'],
  'orange-oolong': ['tea-sake', 'cold-peach'],
  'lemon-tea': ['cran-jasmine', 'gin-jasmine'],
}
export function relatedTo(id: string) {
  return sourceSamples.filter((s) => s.related === id || moreRelated[id]?.includes(s.id))
}
export function sampleRoute(key: string) {
  const [id, mode] = key.split(':')
  const row = byId.get(id)
  if (!row || (mode !== 'easy' && mode !== 'pro') || !row[mode]) return
  return { name: 'recipe', params: { id }, query: { mode } }
}
