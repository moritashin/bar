import type { Recipe, Mode } from './model'
export const portion = (recipe: Recipe, requested: unknown, cups: number) => {
  const mode: Mode = requested === 'pro' && recipe.pro ? 'pro' : 'easy'
  const method = recipe[mode]!
  const count = Number.isFinite(cups) ? Math.max(1, Math.min(6, Math.trunc(cups))) : 1
  return {
    ...method,
    mode,
    count,
    items: method.items.map((item) => ({ ...item, amount: Number((item.amount * count).toFixed(2)) })),
  }
}
