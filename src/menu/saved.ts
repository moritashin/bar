export const savedKey = 'mori.saved.v1'
// 一旦存储不可用，本页后续操作只改会话，避免临时列表覆盖原收藏。
let sessionOnly = false
export function readSaved(): string[] | undefined {
  if (sessionOnly) return
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(savedKey) ?? '[]')
    if (Array.isArray(raw)) return [...new Set(raw.filter(id => typeof id === 'string'))]
  } catch {
    // 读取被禁用或数据损坏时，保留页面已有的收藏。
  }
  sessionOnly = true
}

export function changeSaved(id: string, remove: boolean, current: string[]) {
  // 其他标签页的通知可能尚未送达，按用户点选的操作合并最新列表。
  const latest = readSaved() ?? current
  const ids = latest.filter(item => item !== id)
  if (!remove) ids.unshift(id)
  if (!sessionOnly) {
    try {
      localStorage.setItem(savedKey, JSON.stringify(ids))
    } catch {
      sessionOnly = true
    }
  }
  return { ids, sessionOnly }
}
