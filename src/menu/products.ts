import products from '../data/products.json'

export type Product = (typeof products)[number]
export const spirits = ['vodka', 'gin', 'white-rum', 'whisky']
export const syrups = ['syrup', 'grenadine']
export const forIngredient = (id: string) => products.filter((p) => p.ingredient === id)
export const findProduct = (id: string) => products.find((p) => p.id === id)
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\s·.\-\u0300-\u036f]/g, '')
export const productWords = (p: Product) => [p.brand, p.title, p.english, p.keyword]
export function choices(id: string) {
  const family = ['vodka', 'citron'].includes(id)
    ? ['vodka', 'citron']
    : syrups.includes(id)
      ? syrups
      : [id]
  return products.filter((p) => family.includes(p.ingredient))
}
export function productForRecipe(id: string, specified?: string) {
  const candidates = forIngredient(id)
  if (!specified) return candidates[0]
  // 配方指定其他原料（例如冰糖糖浆）时，不用相似瓶身代替。
  return candidates.find((p) => specified.includes(p.brand))
}
