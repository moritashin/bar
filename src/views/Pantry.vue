<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Check, ChevronRight, Plus, Search, Sparkles, X } from '@lucide/vue'
import HeaderBar from '../components/HeaderBar.vue'
import ProductSheet from '../components/ProductSheet.vue'
import ProductPhoto from '../components/ProductPhoto.vue'
import { art, drinks, materials, resetFilters, state, label } from '../session'
import { accepts, searchable } from '../menu/ingredients'
import {
  findProduct,
  forIngredient,
  normalize,
  productWords,
  spirits,
  syrups,
  type Product,
} from '../menu/products'
import { usual, selectedName, removeMaterial, chooseMaterial } from '../menu/preferences'
import { match } from '../menu/match'

const sheet = ref<InstanceType<typeof ProductSheet>>()
const query = ref('')
const tabs = ['常用', '基酒', '饮料', '糖浆', '鲜果'] as const
type Tab = (typeof tabs)[number]
const tab = ref<Tab>('常用')
const required = new Set(
  drinks.flatMap((r) => r.items.filter((i) => !i.optional && !i.extra).flatMap(accepts)),
)
const options = [...materials.values()].filter((i) => required.has(i.id))
const term = computed(() => normalize(query.value))
const isCommon = computed(() => !term.value && tab.value === '常用')
const topDrinks = ['orange', 'cola', 'tonic', 'oolong']
const results = computed(() => match(drinks, 'all', state.owned))
const ready = computed(() => results.value.filter((r) => !r.missing.length).length)
const suggestions = computed(() => {
  const picks = new Map<string, string>()
  for (const { missing, recipe, hits } of results.value) {
    if (hits && missing.length === 1 && !picks.has(missing[0])) picks.set(missing[0], recipe.name)
    if (picks.size === 4) break
  }
  return [...picks]
})
const groups = computed(() => {
  const out = new Map<string, string[]>()
  for (const { id, group } of options) {
    const category =
      group === '基酒'
        ? '基酒'
        : syrups.includes(id)
          ? '糖浆'
          : group === '鲜果与香草' || group === '调味与其他'
            ? '鲜果'
            : '饮料'
    if (term.value ? !normalize(searchable(id)).includes(term.value) : category !== tab.value) continue
    const name = category === '糖浆' ? category : group
    if (!out.has(name)) out.set(name, [])
    out.get(name)!.push(id)
  }
  return out
})
const active = (id: string) => state.owned.includes(id)
function product(id: string) {
  const matches =
    term.value &&
    forIngredient(id).find((p) => productWords(p).some((word) => normalize(word).includes(term.value)))
  return matches || findProduct(state.bottles[id]) || usual(id)
}
function changeTab(next: Tab) {
  query.value = ''
  tab.value = next
  window.scrollTo(0, 0)
}
function select(id: string, p?: Product) {
  chooseMaterial(id, p)
  if (term.value) {
    query.value = ''
    tab.value = '常用'
  }
}
function toggle(id: string) {
  if (active(id)) return removeMaterial(id)
  const p = product(id)
  if (p) sheet.value?.open(id, p)
  else select(id)
}
function clear() {
  state.owned = []
  state.bottles = {}
  changeTab('常用')
}
function showMatches() {
  state.mode = 'all'
}
</script>
<template>
  <HeaderBar
    ><button class="clear" :disabled="!state.owned.length && !query" @click="clear">
      清空
    </button></HeaderBar
  >
  <div class="pantry">
    <div class="intro">
      <div>
        <h1>我能调什么？</h1>
        <p>选一种材料，就能找到搭配</p>
      </div>
      <img :src="art('bag')" alt="" />
    </div>
    <div class="toolbar">
      <div class="lookup">
        <Search :size="20" /><input
          type="search"
          v-model="query"
          aria-label="搜索材料"
          placeholder="搜名称或品牌，比如「绝对伏特加」"
          @keydown.esc="query = ''"
        />
        <button v-if="query" class="icon" aria-label="清除搜索" @click="query = ''">
          <X :size="17" />
        </button>
      </div>
      <div class="kinds" role="group" aria-label="材料分类">
        <button
          v-for="name in tabs"
          :key="name"
          :aria-pressed="!term && tab === name"
          @click="changeTab(name)"
        >
          {{ name }}
        </button>
      </div>
    </div>
    <template v-if="isCommon">
      <section aria-label="常用基酒">
        <div class="section">
          <h2>常用基酒</h2>
          <button @click="changeTab('基酒')">全部基酒<ChevronRight /></button>
        </div>
        <div class="spirits">
          <button
            class="tile"
            v-for="id in spirits"
            :key="id"
            :aria-label="label(id)"
            :aria-pressed="active(id)"
            @click="toggle(id)"
          >
            <ProductPhoto v-if="product(id)" :product="product(id)!" />
            <b>{{ label(id) }}</b><small>{{
              active(id) && !state.bottles[id] ? '不限品牌' : product(id)?.brand
            }}</small>
            <Check v-if="active(id)" class="selected" />
          </button>
        </div>
      </section>
      <section v-if="suggestions.length">
        <div class="section">
          <h2><Sparkles class="spark" :size="18" />再加一种就能调</h2>
          <button @click="changeTab('饮料')">全部饮料<ChevronRight /></button>
        </div>
        <div class="suggestions">
          <button
            v-for="[id, name] in suggestions"
            :key="id"
            :aria-label="label(id)"
            @click="toggle(id)"
          >
            <b>{{ label(id) }}</b><small>{{ name }}</small
            ><Plus :size="18" />
          </button>
        </div>
      </section>
      <section v-else>
        <div class="section">
          <h2>常用饮料</h2>
          <button @click="changeTab('饮料')">全部饮料<ChevronRight /></button>
        </div>
        <div class="quick">
          <button v-for="id in topDrinks" :key="id" :aria-pressed="active(id)" @click="toggle(id)">
            {{ label(id) }}
          </button>
        </div>
      </section>
      <section>
        <div class="section">
          <h2>常用糖浆</h2>
          <button @click="sheet?.open('syrup')">查看区别<ChevronRight /></button>
        </div>
        <div class="syrups">
          <button
            v-for="id in syrups"
            :key="id"
            class="tile syrup"
            :aria-label="product(id)!.title"
            :aria-pressed="active(id)"
            @click="toggle(id)"
          >
            <ProductPhoto :product="product(id)!" />
            <span
              ><small>MONIN 莫林</small><b>{{ product(id)!.title }}</b
              ><small>{{ product(id)!.english.replace('MONIN ', '') }}</small></span
            >
            <Check v-if="active(id)" class="selected" />
          </button>
        </div>
      </section>
      <button class="fruit" @click="changeTab('鲜果')">
        <img :src="art('fruit')" alt="" />鲜果与调味<ChevronRight />
      </button>
    </template>
    <template v-else>
      <section v-for="[group, ids] in groups" :key="group" :aria-label="group">
        <h2 class="group-title">{{ group }}</h2>
        <div v-if="ids.some((id) => product(id))" class="spirits">
          <button
            v-for="id in ids.filter((id) => product(id))"
            :key="id"
            class="tile"
            :aria-label="label(id)"
            :aria-pressed="active(id)"
            @click="toggle(id)"
          >
            <ProductPhoto :product="product(id)!" /><b>{{
              syrups.includes(id) ? product(id)!.title : label(id)
            }}</b>
            <small>{{ product(id)?.brand }}</small><Check v-if="active(id)" class="selected" />
          </button>
        </div>
        <div class="chips">
          <button
            v-for="id in ids.filter((id) => !product(id))"
            :key="id"
            class="chip"
            :aria-pressed="active(id)"
            @click="toggle(id)"
          >
            <Check v-if="active(id)" :size="15" />{{ label(id) }}
          </button>
        </div>
      </section>
      <div v-if="!groups.size" class="empty">
        没找到这种材料<button class="primary" @click="changeTab('常用')">返回常用材料</button>
      </div>
      <p class="muted" v-else>冰块、用水和装饰不计入缺料。瓶身仅供辨认，不限品牌。</p>
    </template>
    <div class="selection">
      <div class="inner">
        <div class="picked" v-if="state.owned.length">
          <button
            v-for="id in state.owned"
            :key="id"
            :aria-label="'移除' + label(id)"
            @click="removeMaterial(id)"
          >
            {{ selectedName(id) }} <X :size="14" />
          </button>
        </div>
        <div class="row">
          <div aria-live="polite">
            <strong>已选 {{ state.owned.length }} 种</strong
            ><small v-if="ready">现在能做 {{ ready }} 款</small>
          </div>
          <RouterLink v-if="state.owned.length" class="primary" to="/matches" @click="showMatches"
            >查看 {{ results.length }} 款搭配 <ArrowRight
          /></RouterLink>
          <RouterLink v-else class="primary" to="/" @click="resetFilters"
            >浏览全部 {{ drinks.length }} 款 <ArrowRight
          /></RouterLink>
        </div>
      </div>
    </div>
    <ProductSheet ref="sheet" @choose="select" />
  </div>
</template>

<style scoped>
.pantry,
.inner {
  max-width: 780px;
  margin: auto;
}
.pantry {
  padding-bottom: 64px;
}
.clear {
  min-width: 44px;
}
.intro,
.lookup,
.kinds,
.section,
.section button,
.syrup,
.picked,
.fruit,
.chip {
  display: flex;
  align-items: center;
}
.intro,
.kinds,
.section {
  justify-content: space-between;
}
.intro {
  padding: 0 4px;
  height: 90px;
  margin-bottom: 9px;
}
.intro h1 {
  font-size: clamp(28px, 8.4vw, 38px);
  letter-spacing: -1px;
  margin-bottom: 5px;
}
.intro img {
  height: 87px;
}
.intro p {
  font-size: 14px;
}
.toolbar {
  position: sticky;
  top: 0;
  background: var(--paper);
  padding-top: 4px;
  z-index: 3;
}
.lookup {
  background: #eaeede;
  border-radius: 28px;
  padding: 0 4px 0 14px;
  gap: 9px;
  color: #5e7064;
}
.lookup input {
  min-width: 0;
  flex: 1;
  height: 44px;
  color: var(--ink);
  font-size: 16px;
}
.lookup input::placeholder {
  color: #607365;
  font-size: 14px;
}
.lookup input::-webkit-search-cancel-button {
  display: none;
}
.kinds {
  border-bottom: 1px solid #d8ddcf;
  padding: 0 3px;
  gap: 3px;
  color: #556d60;
}
.kinds button {
  font-size: 16px;
  position: relative;
  min-width: 44px;
  height: 47px;
}
.kinds [aria-pressed='true'] {
  font-weight: bold;
  color: var(--ink);
}
.kinds [aria-pressed='true']::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 10%;
  right: 10%;
  height: 3px;
  border-radius: 3px;
  background: #db6b25;
}
.section {
  margin: 5px 0 2px;
}
h2 {
  font-size: clamp(20px, 5.6vw, 24px);
}
.group-title {
  margin: 22px 0 12px;
}
.section button {
  font-size: 14px;
  color: #42624d;
}
.section button svg {
  width: 15px;
}
.spirits,
.syrups,
.quick,
.suggestions {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.tile {
  position: relative;
  border-radius: 15px;
  background: linear-gradient(160deg, #fffefb, #f8f2e4);
  border: 1px solid #f0e8d8;
  padding: 5px 1px 10px;
  display: flex;
  align-items: center;
  flex-direction: column;
}
.tile .bottle {
  height: clamp(82px, 24vw, 125px);
}
.tile b,
.tile small,
.suggestions b,
.suggestions small {
  display: block;
}
.tile b {
  font-size: 15px;
}
.tile small {
  font-size: 12px;
  color: #676a59;
  margin-top: 1px;
}
.tile[aria-pressed='true'] {
  outline: 2px solid var(--green);
  outline-offset: -2px;
  background: #e4eedc;
}
.selected {
  position: absolute;
  right: 5px;
  top: 6px;
  color: white;
  background: var(--green);
  border-radius: 50%;
  width: 19px;
  height: 19px;
  padding: 3px;
}
.syrups,
.suggestions {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.syrup {
  flex-direction: row;
  height: 93px;
  justify-content: flex-start;
  gap: 6px;
  text-align: left;
  padding: 4px 7px;
}
.syrup .bottle {
  width: 32%;
  height: 100%;
}
.syrup small:first-child {
  color: #906135;
}
.syrup b {
  font-size: 16px;
}
.quick button,
.chip,
.picked button {
  background: var(--sage);
  border-radius: 12px;
  font-size: 14px;
}
.quick button[aria-pressed='true'],
.chip[aria-pressed='true'] {
  color: white;
  background: var(--green);
}
.spark {
  color: #c45812;
  margin-right: 6px;
}
.suggestions button {
  text-align: left;
  position: relative;
  background: #faf0de;
  border-radius: 12px;
  min-height: 68px;
  padding: 10px 24px 10px 12px;
}
.suggestions b {
  font-size: 15px;
}
.suggestions small {
  color: var(--orange);
  font-size: 13px;
}
.suggestions svg {
  position: absolute;
  right: 8px;
  top: 9px;
  color: var(--orange);
}
.fruit {
  width: 100%;
  border-top: 1px solid #dedfd0;
  padding: 10px 0;
  margin-top: 10px;
  font: 700 19px var(--serif);
  gap: 10px;
}
.fruit img {
  width: 38px;
}
.fruit svg {
  margin-left: auto;
}
.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 15px 0;
}
.chip {
  padding: 0 14px;
  gap: 5px;
}
.selection {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 3;
  background: var(--paper);
  border-top: 1px solid #d8ddcf;
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
}
.picked {
  overflow: auto;
  gap: 8px;
  padding-bottom: 8px;
}
.picked button {
  flex: none;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 11px;
  min-height: 36px;
}
.selection small {
  display: block;
  font-size: 13px;
  color: var(--orange);
}
.selection .primary {
  font-size: 16px;
}
@media (max-width: 375px) {
  .spirits,
  .quick {
    gap: 5px;
  }
  .tile b {
    font-size: 14px;
  }
  .tile small {
    font-size: 11px;
  }
  .syrup {
    gap: 1px;
    padding: 4px;
  }
  .syrup small {
    font-size: 11px;
  }
  .intro img {
    height: 78px;
  }
  .intro p {
    font-size: 13px;
  }
  .lookup input::placeholder {
    font-size: 13px;
  }
  .section button {
    font-size: 13px;
  }
  .selection .primary {
    font-size: 14px;
  }
  .intro {
    height: 82px;
  }
}
@media (min-width: 768px) {
  .pantry {
    padding-bottom: 102px;
  }
  .intro {
    height: 131px;
  }
  .intro img {
    height: 125px;
  }
  .syrup {
    height: 125px;
  }
  .suggestions {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
