import type { Recipe } from './model'

export function menu(all: Recipe[], preview: boolean): Recipe[] {
  if (preview) return all
  // 所有配方都以懒人版为默认入口，高手版单独验收。
  return all
    .filter(r => r.easy.tried === true)
    .map(r => r.pro?.tried === true ? r : { ...r, pro: undefined })
}
