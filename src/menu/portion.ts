import type { Item, Recipe } from './model'

// 只有明确给出数量的材料才能按杯数相乘。比例、补满和少许仍按每杯说明。
export function quantity(item: Item, count: number) {
  if (item.perCup) return (count > 1 ? '每杯 ' : '') + item.perCup
  const scaled = (n: number) => Number((n * count).toFixed(3))
  return (
    (item.approx ? '约 ' : '') +
    scaled(item.amount!) +
    (item.max ? '–' + scaled(item.max) : '') +
    ' ' +
    item.unit
  )
}
export function portion(recipe: Recipe, cups: number) {
  const count = Number.isFinite(cups) ? Math.max(1, Math.min(6, Math.trunc(cups))) : 1
  return { count, items: recipe.items.map((item) => ({ ...item, quantity: quantity(item, count) })) }
}
