<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ExternalLink, Copy, Minus, Plus, Share, Snowflake, NotebookPen } from '@lucide/vue'
import TastingEditor from '../components/TastingEditor.vue'
import { entries, temporary, localWarning } from '../tasting/book'
import { recipeSample } from '../tasting/options'
import {
  art,
  byId,
  detail,
  label,
  notify,
  picture,
  state,
  sweetness,
  strength,
  groupArt,
  materials,
} from '../session'
import { portion } from '../menu/portion'
import { missingIds } from '../menu/match'
import { displayItem } from '../menu/ingredients'
import { productForRecipe } from '../menu/products'
import { usual } from '../menu/preferences'
import type { Item } from '../menu/model'
import ProductPhoto from '../components/ProductPhoto.vue'
import ProductSheet from '../components/ProductSheet.vue'
import HeaderBar from '../components/HeaderBar.vue'

import SaveButton from '../components/SaveButton.vue'

const route = useRoute()
const router = useRouter()
const recipe = byId.get(String(route.params.id))
const cups = ref(1)
const method = computed(() => recipe && portion(recipe, cups.value))
const missing = computed(() => (recipe && state.owned.length ? missingIds(recipe, state.owned) : []))
const manual = ref('')
const editor = ref<InstanceType<typeof TastingEditor>>()
const shopping = ref<InstanceType<typeof ProductSheet>>()
function example(item: Item) {
  return item.product ? productForRecipe(item.id, item.product) : usual(item.id)
}
const latest = computed(() => entries.value.find((e) => e.key === recipe?.id + ':ref'))
async function share() {
  if (!recipe) return
  const url = new URL(location.href)
  url.search = ''
  url.hash = router.resolve(detail(recipe.id)).fullPath
  try {
    await navigator.clipboard.writeText(url.href)
    manual.value = ''
    notify('已复制配方链接')
  } catch {
    manual.value = url.href
    notify('请手动复制下方链接')
  }
}
</script>
<template>
  <HeaderBar>
    <template v-if="recipe">
      <SaveButton :recipe="recipe" />
      <button class="icon" aria-label="复制分享链接" @click="share"><Share /></button>
    </template>
  </HeaderBar>
  <div v-if="manual" class="searchbox">
    <Copy /><input
      aria-label="配方链接"
      :value="manual"
      readonly
      @focus="($event.target as HTMLInputElement).select()"
    />
  </div>
  <div v-if="recipe && method" class="recipe">
    <div class="photo"><img :src="picture(recipe.id)" :alt="recipe.name" /></div>
    <div class="instructions">
      <div class="row">
        <div>
          <h1>{{ recipe.name }}</h1>
          <i>{{ recipe.en }}</i>
        </div>
        <span class="difficulty">{{ recipe.mode === 'easy' ? '懒人模式' : '高手模式' }}</span>
      </div>
      <a class="compare" :href="recipe.url" target="_blank" rel="noopener noreferrer"
        >原方 · {{ recipe.author }} <ExternalLink :size="15"
      /></a>
      <a v-if="recipe.also" class="compare" :href="recipe.also" target="_blank" rel="noopener noreferrer"
        >另见 B 站 <ExternalLink :size="15"
      /></a>
      <div class="rate">
        <button @click="editor?.open(recipeSample(recipe, cups))">
          <NotebookPen :size="19" />{{ latest ? '再评一次' : '我来试调' }}
        </button>
        <span v-if="latest">我的评分 {{ latest.score }}/5</span>
        <RouterLink to="/tastings">试调本</RouterLink>
      </div>
      <p class="muted" v-if="temporary">{{ localWarning }}</p>
      <p v-if="!recipe.tried" class="muted">
        {{ latest ? '已记录你的评定 · 站内配方待复核。' : '按公开原方整理，尚未进行站内试调。' }}
      </p>
      <TastingEditor ref="editor" />
      <div class="row amounts">
        <h2>所需材料</h2>
        <div class="stepper">
          <button class="icon" aria-label="减少杯数" :disabled="cups === 1" @click="cups--">
            <Minus />
          </button>
          <span aria-live="polite">{{ cups }} 杯</span>
          <button class="icon" aria-label="增加杯数" :disabled="cups === 6" @click="cups++">
            <Plus />
          </button>
        </div>
      </div>
      <p class="missing" v-if="missing.length">还差{{ missing.map(label).join('、') }}</p>
      <ul>
        <li v-for="item in method.items" :key="item.id" class="ingredient">
          <button
            class="buy"
            :aria-label="'查看商品：' + displayItem(item)"
            @click="shopping?.open(item.id, example(item), true, item.product)"
          >
            <ProductPhoto v-if="example(item)" :product="example(item)!" />
            <img v-else :src="art(groupArt(materials.get(item.id)?.group ?? ''))" alt="" />
            <span
              ><span>{{ displayItem(item) }}</span
              ><small>{{ missing.includes(item.id) ? '还缺 · ' : '' }}购买参考 ›</small></span
            >
          </button>
          <small v-if="item.optional || item.extra">{{ item.extra ?? '可选' }}</small>
          <b>{{ item.quantity }}</b>
        </li>
      </ul>
      <ProductSheet ref="shopping" />
      <p class="tools"><Snowflake />另备{{ recipe.tools.join('、') }}</p>
      <h2>调制步骤</h2>
      <ol>
        <li v-for="(step, i) in recipe.steps" :key="step">
          <span>{{ i + 1 }}</span>{{ step }}
        </li>
      </ol>
      <aside>
        <h3>原方说明</h3>
        <p>{{ recipe.tip }}</p>
        <p class="muted">
          预估甜度 {{ sweetness[recipe.sweet] }} · 酒感 {{ strength[recipe.strength] }} ·
          {{ recipe.tried ? '站内已试调' : '待试调' }}
        </p>
      </aside>
    </div>
  </div>
  <div class="empty" v-else>
    这款配方已下架或链接无效。旧试调记录仍保留在试调本中。<RouterLink to="/" class="primary"
      >回首页</RouterLink
    >
  </div>
</template>
<style scoped>
.buy {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  flex: 1;
  min-width: 0;
  padding: 6px 0;
  font: inherit;
}
.buy .bottle,
.buy img {
  width: 44px;
  height: 55px;
  flex: none;
}
.buy small {
  display: block;
  color: var(--orange);
  font: 400 12px/1.6 system-ui;
}
.rate {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  padding: 3px 13px;
  background: var(--sage);
  border-radius: 12px;
  margin: 14px 0 10px;
}
.rate button,
.rate a,
.compare {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  min-height: 44px;
}
.rate a {
  margin-left: auto;
}
.rate span {
  color: var(--orange);
  font-size: 14px;
}
.compare {
  font-size: 14px;
  text-decoration: underline;
  text-underline-offset: 4px;
}
@media (max-width: 359px) {
  .rate {
    font-size: 14px;
    padding: 2px 8px;
  }
}
.difficulty {
  color: var(--green);
  font-size: 14px;
  border-radius: 20px;
  background: var(--sage);
  padding: 5px 12px;
}
.compare {
  gap: 6px;
  margin-right: 12px;
}
.ingredient span {
  overflow-wrap: anywhere;
}
.ingredient b {
  max-width: 43%;
  white-space: normal;
  text-align: right;
}
.ingredient small {
  white-space: nowrap;
}
@media (max-width: 500px) {
  .photo {
    aspect-ratio: 1.28;
  }
  .ingredient img {
    width: 36px;
    height: 42px;
  }
  .ingredient {
    font-size: 16px;
    gap: 7px;
  }
}
</style>
