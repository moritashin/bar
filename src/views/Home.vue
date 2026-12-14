<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Dices,
  Heart,
  House,
  NotebookPen,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sunrise,
  X,
} from '@lucide/vue'
import {
  art,
  detail,
  drinks,
  picture,
  resetFilters,
  state,
  strength,
  shortMix,
  sweetness,
  visible,
} from '../session'
import { another, daily, dayKey } from '../menu/today'
import type { Recipe } from '../menu/model'
import HeaderBar from '../components/HeaderBar.vue'
import DrinkGrid from '../components/DrinkGrid.vue'
import ModeSwitch from '../components/ModeSwitch.vue'

const router = useRouter()
const search = ref<HTMLInputElement>()
const searching = ref(!!state.query)
const filtering = ref(state.sweet >= 0 || state.strength >= 0)
const menuHeading = ref<HTMLElement>()
const now = ref(Date.now())
// 换杯按对象引用排除当前配方，保留推荐池中的原始对象。
const temporary = shallowRef<Recipe>()
// 固定推荐顺序，尽量错开相邻的基酒与口味。新配方也会进入轮换。
const rotation = [
  'peach-oolong',
  'lime-cola',
  'lychee-jasmine',
  'grapefruit',
  'lime-jasmine',
  'orange-sunset',
  'grape-soda',
  'orange-oolong',
  'jasmine-tonic',
  'lemon-tea',
  'coconut-pineapple',
  'peach-lime',
]
const pool = [...drinks].sort((a, b) => rotation.indexOf(a.id) - rotation.indexOf(b.id))
const featured = computed(() => temporary.value ?? daily(pool, now.value))
const rows = computed(() =>
  [...visible.value].sort((a, b) => Number(a.id === 'orange-sunset') - Number(b.id === 'orange-sunset')),
)
let timer: number
function refresh() {
  clearTimeout(timer)
  const time = Date.now()
  if (dayKey(time) !== dayKey(now.value)) temporary.value = undefined
  now.value = time
  timer = window.setTimeout(refresh, (dayKey(time) + 1) * 86400000 - 28800000 - time + 50)
}
onMounted(() => {
  refresh()
  document.addEventListener('visibilitychange', refresh)
})
onUnmounted(() => {
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', refresh)
})
async function find() {
  searching.value = true
  await nextTick()
  menuHeading.value?.scrollIntoView({ block: 'start' })
  search.value?.focus({ preventScroll: true })
}
function closeSearch() {
  state.query = ''
  searching.value = false
}
function windowToTop() {
  window.scrollTo(0, 0)
}
function random() {
  const pick = another(rows.value, undefined)
  if (pick) router.push(detail(pick.id, state.mode))
}
</script>

<template>
  <HeaderBar home>
    <template v-if="drinks.length">
      <button class="icon" @click="find" aria-label="搜索配方"><Search /></button>
      <button class="desktop-random" @click="random" :disabled="!rows.length"><Dices />随机一杯</button>
      <RouterLink class="desktop-random" to="/tastings"><NotebookPen />试调本</RouterLink>
      <RouterLink to="/saved" class="icon" aria-label="我的收藏"><Heart /></RouterLink>
    </template>
  </HeaderBar>
  <section v-if="featured" class="hero" aria-label="今日一杯">
    <img :src="picture(featured.id)" :alt="featured.name" fetchpriority="high" />
    <div class="hero-copy">
      <p class="sun"><Sunrise />今日一杯</p>
      <div aria-live="polite">
        <h1>{{ featured.name }}</h1>
        <i>{{ featured.en }}</i>
        <p class="mix">{{ shortMix(featured.easy).join(' × ') }}</p>
        <p class="reason">{{ featured.reason }}</p>
      </div>
      <div class="hero-buttons">
        <RouterLink class="primary" :to="detail(featured.id, 'easy')"
          >查看配方 <ArrowRight
        /></RouterLink>
        <button v-if="pool.length > 1" @click="temporary = another(pool, featured)">
          <Shuffle />换一杯
        </button>
      </div>
    </div>
  </section>
  <div class="empty" v-if="!drinks.length">酒单正在试调，敬请期待。</div>
  <template v-else>
    <RouterLink class="pantry-link" to="/pantry">
      <img :src="art('bag')" alt="" />
      <div>
        <h2>我能调什么？</h2>
        <p>选出手边的材料，匹配配方</p>
      </div>
      <ArrowRight />
    </RouterLink>
    <section class="explore" ref="menuHeading" aria-label="探索酒单">
      <div class="row">
        <h2>探索酒单</h2>
        <ModeSwitch v-model="state.mode" />
      </div>
      <div class="tabs">
        <button
          v-for="tag in ['全部', '茶香', '果香', '气泡', '无酒精']"
          :key="tag"
          :aria-pressed="state.tag === tag"
          @click="state.tag = tag"
        >
          {{ tag }}
        </button>
        <button
          class="icon"
          :class="{ active: state.sweet >= 0 || state.strength >= 0 }"
          aria-label="筛选甜度和酒感"
          :aria-expanded="filtering"
          @click="filtering = !filtering"
        >
          <SlidersHorizontal />
        </button>
      </div>
      <div v-if="searching" class="searchbox">
        <Search /><input
          ref="search"
          type="search"
          v-model="state.query"
          placeholder="搜索酒名或材料"
          aria-label="搜索酒名或材料"
        />
        <button class="icon" aria-label="关闭搜索" @click="closeSearch">
          <X />
        </button>
      </div>
      <div v-if="filtering" class="filters">
        <label
          >甜度<select v-model="state.sweet">
            <option :value="-1">不限</option>
            <option v-for="(v, i) in sweetness.slice(1)" :key="v" :value="i + 1">{{ v }}</option>
          </select></label
        >
        <label
          >酒感<select v-model="state.strength">
            <option :value="-1">不限</option>
            <option v-for="(v, i) in strength" :key="v" :value="i">{{ v }}</option>
          </select></label
        >
        <button v-if="rows.length" @click="resetFilters">清除筛选</button>
      </div>
      <DrinkGrid v-if="rows.length" :rows="rows" :mode="state.mode" />
      <div class="empty" v-else>
        没有符合条件的配方<button class="primary" @click="resetFilters">清除筛选</button>
      </div>
    </section>
    <nav>
      <button aria-current="page" @click="windowToTop"><House fill="currentColor" />首页</button>
      <button @click="random" :disabled="!rows.length"><Dices />随机一杯</button>
      <RouterLink to="/saved"><Heart />收藏</RouterLink>
      <RouterLink to="/tastings"><NotebookPen />试调本</RouterLink>
    </nav>
  </template>
</template>
