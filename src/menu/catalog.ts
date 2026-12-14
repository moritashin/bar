import type { Recipe } from './model'

export function menu(all: Recipe[], preview: boolean): Recipe[] {
  return preview ? all : all.filter((r) => r.tried)
}
