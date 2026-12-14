import { reactive } from 'vue'
import { findProduct, forIngredient, type Product } from './products'
import { label } from './ingredients'
import { state, notify } from '../session'
const prefix = 'mori.product.v1.'
const preferred = reactive<Record<string, string>>({})
export function usual(id: string) {
  if (!(id in preferred)) {
    try {
      preferred[id] = localStorage.getItem(prefix + id) ?? ''
    } catch {
      preferred[id] = ''
    }
  }
  const item = findProduct(preferred[id])
  return item?.ingredient === id ? item : forIngredient(id)[0]
}
export function selectedName(id: string) {
  const product = findProduct(state.bottles[id])
  return product ? product.title : label(id)
}
export function chooseMaterial(id: string, product?: Product) {
  if (!state.owned.includes(id)) state.owned.push(id)
  if (product) {
    state.bottles[id] = product.id
    preferred[id] = product.id
  } else {
    delete state.bottles[id]
    preferred[id] = ''
  }
  if (forIngredient(id).length) {
    try {
      if (product) localStorage.setItem(prefix + id, product.id)
      else localStorage.removeItem(prefix + id)
    } catch {
      notify('材料已选，浏览器未保存品牌偏好')
    }
  }
}
export function removeMaterial(id: string) {
  state.owned = state.owned.filter((item) => item !== id)
  delete state.bottles[id]
}
