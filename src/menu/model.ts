export type Mode = 'all' | 'easy' | 'pro'
export interface Ingredient {
  id: string
  name: string
  group: string
  aliases?: string[]
  parent?: string
}
export interface Item {
  id: string
  product?: string
  optional?: boolean
  extra?: '常备' | '装饰'
  alternatives?: string[]
  amount?: number
  max?: number
  unit?: string
  approx?: boolean
  perCup?: string
}
export interface Recipe {
  id: string
  name: string
  en: string
  category: string
  author: string
  url: string
  also?: string
  mode: Exclude<Mode, 'all'>
  tags: string[]
  tried: boolean
  items: Item[]
  tools: string[]
  steps: string[]
  tip: string
  sweet: 1 | 2 | 3
  strength: 0 | 1 | 2 | 3
}
