<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Pencil } from '@lucide/vue'
import HeaderBar from '../components/HeaderBar.vue'
import ModeSwitch from '../components/ModeSwitch.vue'
import DrinkGrid from '../components/DrinkGrid.vue'
import { drinks, label, resetFilters, state } from '../session'
import { match } from '../menu/match'
import { selectedName } from '../menu/preferences'
import type { Recipe } from '../menu/model'

const router = useRouter()
function edit() {
  if (window.history.state?.back === '/pantry') router.back()
  else router.replace('/pantry')
}

const results = computed(() => {
  const groups = new Map<number, Recipe[]>()
  const missing = new Map<string, string>()
  for (const row of match(drinks, state.mode, state.owned)) {
    const count = row.missing.length
    if (!groups.has(count)) groups.set(count, [])
    groups.get(count)!.push(row.recipe)
    if (count) missing.set(row.recipe.id, row.missing.map(label).join('、'))
  }
  return { groups, missing }
})
function groupTitle(count: number) {
  if (count === 0) return '现在就能做'
  if (count === 1) return '只差一种'
  return '还差 ' + count + ' 种'
}
const total = computed(() =>
  Array.from(results.value.groups.values()).reduce((n, rows) => n + rows.length, 0),
)
const alternative = computed(() => match(drinks, 'all', state.owned).length)
</script>

<template>
  <HeaderBar />
  <h1 class="page-title">匹配结果</h1>
  <div class="summary row">
    <div class="selection">
      <strong>已选 {{ state.owned.length }} 种材料</strong>
      <p v-if="state.owned.length">{{ state.owned.map(selectedName).join('、') }}</p>
    </div>
    <button @click="edit"><Pencil :size="16" aria-hidden="true" />修改材料</button>
  </div>
  <ModeSwitch v-model="state.mode" />
  <p v-if="total" class="muted" style="margin-top: 12px">找到 {{ total }} 款搭配，按缺料从少到多排列</p>
  <section v-for="[count, rows] in results.groups" :key="count" :aria-label="groupTitle(count)">
    <h2>{{ groupTitle(count) }}</h2>
    <DrinkGrid :rows="rows" :missing="results.missing" />
  </section>
  <div v-if="!results.groups.size" class="empty">
    {{ state.owned.length ? '当前模式没有用到这些材料的配方' : '还没有选择材料' }}
    <button v-if="alternative" class="primary" @click="state.mode = 'all'">
      查看全部 {{ alternative }} 款搭配
    </button>
    <RouterLink v-else class="primary" to="/" @click="resetFilters">看全部</RouterLink>
  </div>
</template>

<style scoped>
.summary {
  flex-wrap: wrap;
  gap: 4px;
  margin: 0 0 18px;
  padding: 10px 14px;
  background: var(--sage);
  border-radius: 12px;
}
.selection {
  flex: 1;
  min-width: 0;
}
.selection p {
  font-size: 14px;
  margin-top: 2px;
}
.summary button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
}
section {
  margin-top: 24px;
}
h2 {
  margin: 0 0 14px;
  font: bold 1.5rem/1.3 var(--serif);
}
</style>
