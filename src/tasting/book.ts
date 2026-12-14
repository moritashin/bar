import { shallowRef } from 'vue'

export type Sample = {
  key: string
  name: string
  cups: number
  mix: string
  steps: string
}
export type Entry = Sample & {
  id: string
  created: number
  updated: number
  score: number
  sweet: string
  acid: string
  body: string
  actual: string
  notes: string
  decision: string
}
export const scales = [
  { key: 'sweet', title: '甜度', options: ['偏淡', '刚好', '偏甜'] },
  { key: 'acid', title: '酸度', options: ['不够酸', '刚好', '偏酸'] },
  { key: 'body', title: '酒感', options: ['偏淡', '刚好', '偏重'] },
  { key: 'decision', title: '下次', options: ['照做', '调一下', '不再做'] },
] as const
const storageKey = 'mori.tastings.v1'

export function encode(rows: Entry[]) {
  return JSON.stringify({ format: storageKey, records: rows }, null, 2)
}

function validate(value: unknown): Entry {
  const r = value as Entry
  if (
    !r ||
    typeof r !== 'object' ||
    ![r.id, r.name, r.key, r.mix, r.steps, r.actual, r.notes].every(
      (s) => typeof s === 'string' && s.length <= 1000,
    ) ||
    !/^[a-z0-9-]{1,80}$/.test(r.id) ||
    !/^[a-z0-9-]{1,80}:(easy|pro|ref)$/.test(r.key) ||
    !r.name.trim() ||
    !r.mix.trim() ||
    !r.steps.trim() ||
    ![r.created, r.updated].every((n) => Number.isSafeInteger(n) && n > 0 && n < 8640000000000000) ||
    !Number.isInteger(r.cups) ||
    r.cups < 1 ||
    r.cups > 6 ||
    !Number.isInteger(r.score) ||
    r.score < 1 ||
    r.score > 5 ||
    scales.some((s) => r[s.key] !== '' && !s.options.some((o) => o === r[s.key]))
  )
    throw new Error('记录格式错误')
  const {
    id,
    key,
    name,
    mix,
    steps,
    cups,
    created,
    updated,
    score,
    sweet,
    acid,
    body,
    decision,
    actual,
    notes,
  } = r
  return {
    id,
    key,
    name,
    mix,
    steps,
    cups,
    created,
    updated,
    score,
    sweet,
    acid,
    body,
    decision,
    actual,
    notes,
  }
}
export function decode(text: string): Entry[] {
  const backup = JSON.parse(text)
  if (backup?.format !== storageKey || !Array.isArray(backup.records)) throw new Error('备份版本不匹配')
  const list: Entry[] = backup.records.map(validate)
  if (new Set(list.map((e) => e.id)).size !== list.length) throw new Error('重复的评定编号')
  return list
}
export function merge(current: Entry[], extra: Entry[]) {
  const known = new Set(current.map((e) => e.id))
  return [...current, ...extra.filter((e) => !known.has(e.id))].sort((a, b) => b.updated - a.updated)
}
export const entries = shallowRef<Entry[]>([])
export const temporary = shallowRef(false)
// 无法读取或保存时保留内存副本，避免用空列表覆盖损坏的原数据。
function refresh() {
  if (temporary.value) return
  try {
    const raw = localStorage.getItem(storageKey)
    entries.value = raw === null ? [] : decode(raw).sort((a, b) => b.updated - a.updated)
  } catch {
    temporary.value = true
  }
}
if (typeof window !== 'undefined') {
  refresh()
  const sync = (e: StorageEvent) => {
    if (!e.key || e.key === storageKey) refresh()
  }
  window.addEventListener('storage', sync)
  import.meta.hot?.dispose(() => window.removeEventListener('storage', sync))
}
function persist(rows: Entry[]) {
  entries.value = rows
  if (!temporary.value) {
    try {
      localStorage.setItem(storageKey, encode(rows))
    } catch {
      temporary.value = true
    }
  }
}
export function writeEntry(entry: Entry, original?: Entry) {
  refresh()
  if (original && !entries.value.some((e) => e.id === original.id && e.updated === original.updated))
    return false
  persist([validate(entry), ...entries.value.filter((e) => e.id !== entry.id)])
  return true
}
export function removeEntry(entry: Entry) {
  refresh()
  const next = entries.value.filter((e) => e.id !== entry.id || e.updated !== entry.updated)
  if (next.length === entries.value.length) return false
  persist(next)
  return true
}
export function importBook(text: string) {
  const incoming = decode(text)
  refresh()
  const next = merge(entries.value, incoming)
  const added = next.length - entries.value.length
  if (added) persist(next)
  return added
}
export const variant = (key: string) =>
  key.endsWith(':ref') ? '来源配方' : key.endsWith(':pro') ? '已下架 · 高手版' : '已下架 · 懒人版'
export const localWarning = '仅保留在本页，刷新前请导出备份。'
