import { computed, reactive, ref } from 'vue'
import data from './data/recipes.json'
import { materials, label, searchable, displayItem, accepts } from './menu/ingredients'
export { materials, label }
import type { Mode, Recipe } from './menu/model'
import { menu } from './menu/catalog'
import { changeSaved, readSaved, savedKey } from './menu/saved'

export const preview = import.meta.env.DEV || import.meta.env.MODE === 'demo'
export const drinks = menu(data as Recipe[], preview)
export const byId = new Map(drinks.map((r) => [r.id, r]))
export const picture = (id: string) => import.meta.env.BASE_URL + 'drinks/' + id + '.webp'
export const art = (name: string) => import.meta.env.BASE_URL + 'art/' + name + '.webp'
export const groupArt = (group: string) =>
  group === '基酒' ? 'gin' : group === '茶饮与汽水' ? 'tea' : 'fruit'
export const shortMix = (r: Recipe) =>
  r.items.filter((x) => !x.optional && !x.extra).map((x) => label(x.id))
export const detail = (id: string) => ({ name: 'recipe', params: { id } })
export const sweetness = ['', '清甜', '适中', '偏甜']
export const strength = ['无酒精', '轻', '适中', '浓']
const availableSaved = (ids: string[]) => ids.filter((id) => byId.has(id))
export const state = reactive({
  mode: 'all' as Mode,
  owned: [] as string[],
  bottles: {} as Record<string,string>,
  tag: '全部',
  query: '',
  sweet: -1,
  strength: -1,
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
  Object.assign(state, { mode: 'all', tag: '全部', query: '', sweet: -1, strength: -1 })
}

export const visible = computed(() => {
  const key = state.query.trim().toLowerCase()
  return drinks.filter((r) => {
    if (
      (state.mode !== 'all' && r.mode !== state.mode) ||
      (state.tag !== '全部' && !r.tags.includes(state.tag))
    )
      return false
    if (state.sweet >= 0 && state.sweet !== r.sweet) return false
    if (state.strength >= 0 && state.strength !== r.strength) return false
    return [
      r.name,
      r.en,
      r.category,
      r.author,
      ...r.items.flatMap((item) => [displayItem(item), ...accepts(item).map(searchable)]),
    ].some((t) => t.toLowerCase().includes(key))
  })
})

export const message = ref('')
let timer: number
export function notify(text: string) {
  message.value = text
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    message.value = ''
  }, 2600)
}
export function toggleSave(id: string) {
  const remove = state.saved.includes(id)
  const { ids, sessionOnly } = changeSaved(id, remove, state.saved)
  state.saved = availableSaved(ids)
  notify(sessionOnly ? '本次收藏仅在当前页面有效' : remove ? '已取消收藏' : '已加入收藏')
}
