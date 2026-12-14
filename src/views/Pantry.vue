<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Check, Search, X } from '@lucide/vue'
import HeaderBar from '../components/HeaderBar.vue'
import { art, groupArt, drinks, materials, resetFilters, state } from '../session'
import type { Ingredient } from '../menu/model'

import { accepts, searchable } from '../menu/ingredients'
const required = new Set(
  drinks.flatMap((r) => r.items.filter((i) => !i.optional && !i.extra).flatMap(accepts)),
)
const options = [...materials.values()].filter((i) => required.has(i.id))
const query = ref('')
const groups = computed(() => {
  const key = query.value.trim().toLowerCase()
  const result = new Map<string, Ingredient[]>()
  for (const item of options) {
    if (!searchable(item.id).includes(key)) continue
    if (!result.has(item.group)) result.set(item.group, [])
    result.get(item.group)!.push(item)
  }
  return result
})

function toggle(id: string) {
  const index = state.owned.indexOf(id)
  if (index === -1) state.owned.push(id)
  else state.owned.splice(index, 1)
}

function clear() {
  state.owned = []
  query.value = ''
}
</script>

<template>
  <HeaderBar><button class="clear" @click="clear">清空</button></HeaderBar>
  <div class="pantry">
    <div class="intro">
      <div>
        <svg
          class="sunrise"
          viewBox="0 0 48 30"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M12 26a12 12 0 0 1 24 0M24 2v7M9 7l5 5M39 7l-5 5M2 18l6 2M46 18l-6 2" />
        </svg>
        <h1>我能调什么？</h1>
        <p>选一种材料也能找搭配</p>
      </div>
      <img :src="art('bag')" alt="" />
    </div>
    <div class="search">
      <Search :size="21" aria-hidden="true" />
      <input
        v-model="query"
        type="search"
        aria-label="搜索材料"
        placeholder="搜索材料"
        @keydown.esc="query = ''"
      />
      <button v-if="query" class="icon" aria-label="清除搜索" @click="query = ''">
        <X :size="18" />
      </button>
    </div>
    <div v-if="state.owned.length" class="picked" aria-label="已选材料">
      <button
        v-for="id in state.owned"
        :key="id"
        :aria-label="'移除' + materials.get(id)?.name"
        @click="toggle(id)"
      >
        {{ materials.get(id)?.name }} <X :size="14" />
      </button>
    </div>
    <div class="categories">
      <section v-for="[name, items] in groups" :key="name" class="category" :aria-label="name">
        <img :src="art(groupArt(name))" alt="" />
        <div class="choices">
          <h2>{{ name }}</h2>
          <div class="chips">
            <button
              v-for="item in items"
              :key="item.id"
              class="chip"
              :aria-pressed="state.owned.includes(item.id)"
              @click="toggle(item.id)"
            >
              <Check v-if="state.owned.includes(item.id)" :size="16" aria-hidden="true" />
              {{ item.name }}
            </button>
          </div>
        </div>
      </section>
      <div v-if="!groups.size" class="empty">
        {{ options.length ? '没找到这种材料' : '暂无可选材料' }}
        <button v-if="query" class="primary" @click="query = ''">显示全部材料</button>
      </div>
    </div>
    <aside v-if="groups.size" class="tip">
      <svg viewBox="0 0 98 46" aria-hidden="true">
        <ellipse cx="50" cy="40" rx="42" ry="3" fill="#89955f" opacity=".22" />
        <g stroke="#526736" fill="#93ac43">
          <path d="M34 32Q17 36 3 18Q27 14 34 32ZM34 32Q21 44 8 37Q16 25 34 32Z" />
          <path d="M12 21L34 32L15 36" fill="none" />
        </g>
        <g stroke="#4c7b81" stroke-linejoin="round">
          <g id="ice">
            <path d="M29 10Q29 7 32 6L47 2L58 8L59 28L46 36L30 30Z" fill="#f8fdf9" />
            <path d="M29 10L45 15L46 36L30 30Z" fill="#c1e4ed" />
            <path d="M45 15L58 8M46 36L45 15" fill="none" />
            <path
              d="M32 25L32 14L39 16M49 30L55 26L55 17"
              fill="none"
              stroke="white"
              stroke-width="2.5"
            />
          </g>
          <use href="#ice" transform="translate(29 5) rotate(7 44 19)" />
        </g>
      </svg>
      <span>冰块、用水和装饰不计入缺料</span>
    </aside>
    <div class="selection row">
      <strong aria-live="polite" aria-atomic="true">已选 {{ state.owned.length }} 种</strong>
      <button v-if="state.owned.length" class="primary" @click="$router.push('/matches')">
        查看匹配结果 <ArrowRight :size="20" aria-hidden="true" />
      </button>
      <RouterLink v-else class="primary" to="/" @click="resetFilters">
        浏览全部酒单 <ArrowRight :size="20" aria-hidden="true" />
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.clear {
  min-width: 44px;
  min-height: 44px;
  font-size: 16px;
}
.pantry {
  display: flex;
  flex-direction: column;
  min-height: calc(100svh - 58px);
}
.intro {
  display: grid;
  grid-template-columns: 55% 45%;
  align-items: center;
  background: radial-gradient(ellipse at 80% 73%, #f2d6a3a6, transparent 64%);
}
.intro img {
  width: 100%;
  max-width: 236px;
  justify-self: center;
  aspect-ratio: 1;
}
.sunrise {
  display: block;
  width: clamp(32px, 9vw, 48px);
  color: #d9560b;
}
h1 {
  font: 800 clamp(1.625rem, 8.25vw, 3.25rem)/1.3 var(--serif);
  margin: 4px 0 6px;
}
.intro p {
  font-size: clamp(0.875rem, 3.9vw, 1.25rem);
  margin: 0;
}
.search {
  display: flex;
  align-items: center;
  border: 1px solid var(--ink);
  border-radius: 32px;
  margin: 12px 0 6px;
  padding-left: 15px;
  gap: 8px;
}
.search:focus-within {
  box-shadow: 0 0 0 2px var(--green);
}
.search input {
  min-width: 0;
  flex: 1;
  height: 44px;
  padding: 0;
  font-size: 16px;
  color: inherit;
  outline: none;
  border: none;
  background: transparent;
}
.search input::placeholder {
  color: #516a57;
}
.search input::-webkit-search-cancel-button {
  display: none;
}
.categories {
  flex: 1;
}
.category {
  display: grid;
  grid-template-columns: min(24%, 124px) 1fr;
  align-items: center;
  padding: 20px 0;
}
.category + .category {
  border-top: 1px solid var(--line);
}
.category img {
  width: 96%;
  aspect-ratio: 1;
}
.choices {
  grid-column: 2;
  border-left: 1px solid #daceb4;
  padding-left: clamp(10px, 3vw, 32px);
}
h2 {
  font: bold 1.375rem/1.25 var(--serif);
  margin: 0 0 10px 3px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 6px;
}
.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 16px;
  min-height: 44px;
  border: 1px solid var(--ink);
  border-radius: 32px;
  font-size: 0.9375rem;
}
.chip[aria-pressed='true'] {
  gap: 4px;
  padding-inline: 6px;
  color: white;
  background: var(--green);
  border-color: var(--green);
}
.tip {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0;
  border: 0;
  padding: 4px 10px;
  gap: 14px;
  background: var(--sage);
  border-radius: 12px;
}
.tip svg {
  width: min(30%, 108px);
}
.tip span {
  padding-left: 14px;
  border-left: 1px solid;
  font-size: 0.9375rem;
}
.selection {
  position: sticky;
  bottom: 0;
  flex-wrap: wrap;
  margin: 14px -16px 0;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
  background: var(--paper);
  gap: 8px;
}
.selection strong {
  font: bold 1.125rem var(--serif);
  font-variant-numeric: tabular-nums;
}
@media (min-width: 768px) {
  .pantry {
    min-height: calc(100svh - 84px);
  }
  .intro {
    padding-inline: 7%;
  }
  .chip {
    font-size: 1rem;
  }
  .chips {
    gap: 10px;
  }
  .selection {
    margin-inline: 0;
    padding-inline: 0;
  }
}
.picked {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0;
}
.picked button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 34px;
  background: var(--sage);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 14px;
}
@media (max-width: 640px) {
  .category {
    display: block;
    position: relative;
  }
  .category img {
    width: 40px;
    height: 40px;
    position: absolute;
    top: 12px;
  }
  .choices {
    border: 0;
    padding: 0;
  }
  .choices h2 {
    margin: 0 0 16px 48px;
  }
  .chips .chip {
    font-size: 14px;
    padding-inline: 12px;
  }
  .chip[aria-pressed='true'] {
    padding-inline: 5px;
  }
  .tip span {
    font-size: 14px;
  }
}
</style>
