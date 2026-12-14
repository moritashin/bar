import list from '../data/ingredients.json'
import type { Ingredient, Item } from './model'

export const materials = new Map<string, Ingredient>(list.map((i) => [i.id, i]))
export const label = (id: string) => materials.get(id)?.name ?? id
export const displayItem = (item: Item) => item.product ?? label(item.id)
export const searchable = (id: string) =>
  [label(id), ...(materials.get(id)?.aliases ?? [])].join(' ').toLowerCase()
export const accepts = (item: Item) => [item.id, ...(item.alternatives ?? [])]
