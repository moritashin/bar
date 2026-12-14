<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Pencil } from '@lucide/vue'
import HeaderBar from '../components/HeaderBar.vue'
import ModeSwitch from '../components/ModeSwitch.vue'
import DrinkGrid from '../components/DrinkGrid.vue'
import { drinks, label, resetFilters, state } from '../session'
import { match } from '../menu/match'
import type { Recipe } from '../menu/model'

const router = useRouter()
function edit() {
  if (window.history.state?.back === '/pantry') router.back()
  else router.replace('/pantry')
}

const results = computed(() => {
  const ready: Recipe[] = []
  const almost: Recipe[] = []
  const missing = new Map<string, string>()
  for (const row of match(drinks, state.mode, state.owned)) {
    if (!row.missing.length) ready.push(row.recipe)
    else {
      almost.push(row.recipe)
      missing.set(row.recipe.id, label(row.missing[0]))
    }
  }
  return { ready, almost, missing }
})
</script>

<template>
  <HeaderBar />
  <h1 class="page-title">匹配结果</h1>
  <div class="summary row">
    <strong>已选 {{ state.owned.length }} 种材料</strong>
    <button @click="edit"><Pencil :size="16" aria-hidden="true" />修改材料</button>
  </div>
  <ModeSwitch v-model="state.mode" />
  <section v-if="results.ready.length" aria-label="现在就能做">
    <h2>现在就能做</h2>
    <DrinkGrid :rows="results.ready" :mode="state.mode" />
  </section>
  <section v-if="results.almost.length" aria-label="只差一种">
    <h2>只差一种</h2>
    <DrinkGrid :rows="results.almost" :mode="state.mode" :missing="results.missing" />
  </section>
  <div v-if="!results.ready.length && !results.almost.length" class="empty">
    {{ state.owned.length ? '暂时没有匹配的配方' : '还没有选择材料' }}
    <RouterLink class="primary" to="/" @click="resetFilters">看全部</RouterLink>
  </div>
</template>

<style scoped>
.summary {
  flex-wrap: wrap;
  gap: 4px;
  margin: 0 0 18px;
  padding: 4px 14px;
  background: var(--sage);
  border-radius: 12px;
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
