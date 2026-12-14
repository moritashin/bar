import { computed, reactive, ref } from 'vue'
import data from './data/recipes.json'
import ingredients from './data/ingredients.json'
import type { Method, Mode, Recipe } from './menu/model'
import { menu } from './menu/catalog'
import { changeSaved, readSaved, savedKey } from './menu/saved'

export const preview = import.meta.env.DEV || import.meta.env.MODE === 'demo'
export const drinks = menu(data as Recipe[], preview)
export const byId = new Map(drinks.map(r => [r.id, r]))
export const materials = new Map(ingredients.map(i => [i.id, i]))
export const label = (id: string) => materials.get(id)?.name ?? id
export const picture = (id: string) => import.meta.env.BASE_URL + 'drinks/' + id + '.webp'
export const art = (name: string) => import.meta.env.BASE_URL + 'art/' + name + '.webp'
export const artByGroup: Record<string, string> = { 基酒: 'gin', 茶饮与汽水: 'tea', 果汁与鲜果: 'fruit' }
export const summary = (m: Method) => m.items.filter(x => !x.optional).map(x => label(x.id))
export const detail = (id: string, mode: Mode) => ({name: 'recipe', params: {id}, query: {mode}})
export const sweetness = ['', '清甜', '适中', '偏甜']
export const strength = ['无酒精', '轻', '适中', '浓']
const availableSaved = (ids: string[]) => ids.filter(id => byId.has(id))
export const state = reactive({
  mode: 'easy' as Mode, owned: [] as string[], tag: '全部', query: '', sweet: -1, strength: -1,
  saved: availableSaved(readSaved() ?? []),
})
function syncSaved(event: StorageEvent) {
  if (event.key !== null && event.key !== savedKey) return
  const latest = readSaved()
  if (latest) state.saved = availableSaved(latest)
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', syncSaved)
  import.meta.hot?.dispose(() => window.removeEventListener('storage', syncSaved))
}
export function resetFilters() {
  Object.assign(state, { tag: '全部', query: '', sweet: -1, strength: -1 })
}

export const visible = computed(() => {
  const key = state.query.trim().toLowerCase()
  return drinks.filter(r => {
    const method = r[state.mode]
    if (!method || (state.tag !== '全部' && !r.tags.includes(state.tag))) return false
    if (state.sweet >= 0 && state.sweet !== method.sweet) return false
    if (state.strength >= 0 && state.strength !== method.strength) return false
    return [r.name, r.en, ...method.items.map(item => label(item.id))].some(t => t.toLowerCase().includes(key))
  })
})

export const message = ref('')
let timer: number
export function notify(text: string) {
  message.value = text
  clearTimeout(timer)
  timer = window.setTimeout(() => { message.value = '' }, 2600)
}
export function toggleSave(id: string) {
  const remove = state.saved.includes(id)
  const { ids, sessionOnly } = changeSaved(id, remove, state.saved)
  state.saved = availableSaved(ids)
  notify(sessionOnly ? '本次收藏仅在当前页面有效' : (remove ? '已取消收藏' : '已加入收藏'))
}

// 卡片显示简短品类，购买、匹配和用量表保留完整含糖说明。
export const shortMix = (m: Method) => summary(m).map(s => s.replace(/^(含糖|无糖)/, ''))
