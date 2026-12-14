export type Mode = 'easy' | 'pro'

export interface Ingredient {
  id: string
  name: string
  group: string
}

export interface Method {
  tried: boolean
  minutes: number
  items: {
    id: string
    amount: number
    unit: 'ml' | 'g' | '片' | '个'
    optional?: boolean
  }[]
  tools: string[]
  steps: string[]
  tip: string
  sweet: 1 | 2 | 3
  strength: 0 | 1 | 2 | 3
}

export interface Recipe {
  id: string
  name: string
  en: string
  tags: string[]
  reason: string
  easy: Method
  pro?: Method
}
