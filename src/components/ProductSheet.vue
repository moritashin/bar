<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { ArrowRight, Check, Copy, X, ExternalLink } from '@lucide/vue'
import ProductPhoto from './ProductPhoto.vue'
import { choices, forIngredient, syrups, type Product } from '../menu/products'
import { usual } from '../menu/preferences'
import { label } from '../menu/ingredients'

const emit = defineEmits<{ choose: [id: string, product?: Product] }>()
const dialog = ref<HTMLDialogElement>()
const current = ref<Product>()
const options = ref<Product[]>([])
const requested = ref('')
const plainName = ref('')
const shopping = ref(false)
const copied = ref('')
const manual = ref<HTMLInputElement>()
const links = ref<HTMLDetailsElement>()
const id = computed(() => current.value?.ingredient ?? requested.value)
const isSyrup = computed(() => syrups.includes(id.value))
const title = computed(() =>
  shopping.value
    ? '购买参考'
    : isSyrup.value
      ? '你用的是哪种糖浆？'
      : ['vodka', 'citron'].includes(id.value)
        ? '你用的是哪款伏特加？'
        : '确认' + label(id.value),
)
const keyword = computed(() => current.value?.keyword || plainName.value)
async function open(ingredient: string, product?: Product, readOnly = false, specified?: string) {
  requested.value = ingredient
  shopping.value = readOnly
  plainName.value = specified ?? label(ingredient)
  options.value = readOnly
    ? specified
      ? product
        ? [product]
        : []
      : forIngredient(ingredient)
    : choices(ingredient)
  current.value = product ?? (specified ? undefined : usual(ingredient))
  copied.value = ''
  if (links.value) links.value.open = false
  await nextTick()
  dialog.value?.showModal()
  if (dialog.value) dialog.value.scrollTop = 0
}
function pick(p: Product) {
  current.value = p
  copied.value = ''
  if (links.value) links.value.open = false
}
function confirm(brand: boolean) {
  emit('choose', id.value, brand ? current.value : undefined)
  dialog.value?.close()
}
async function copy() {
  const value = keyword.value
  try {
    await navigator.clipboard.writeText(value)
    if (value === keyword.value) copied.value = '已复制'
  } catch {
    if (value !== keyword.value) return
    copied.value = '请长按复制'
    await nextTick()
    manual.value?.select()
  }
}
defineExpose({ open })
</script>
<template>
  <dialog ref="dialog" aria-labelledby="choose-title" @click.self="dialog?.close()">
    <div class="sheet">
      <div class="grip"></div>
      <div class="heading">
        <h2 id="choose-title">{{ title }}</h2>
        <button class="icon" aria-label="关闭商品选择" @click="dialog?.close()"><X :size="19" /></button>
      </div>
      <p class="sub" v-if="shopping">按原方选购，图片和规格仅作识别参考。</p>
      <p class="sub" v-else-if="isSyrup">对照英文品名，选配方里需要的那一种。</p>
      <p class="sub" v-else-if="options.length > 1">看瓶身上的英文，原味和柠檬味分开匹配。</p>
      <p class="sub" v-else>按品类匹配，其他品牌也可以选。</p>
      <div v-if="options.length" class="choices" :class="{ single: options.length === 1 }">
        <button
          v-for="p in options"
          :key="p.id"
          :aria-pressed="current?.id === p.id"
          :aria-label="p.title"
          class="option"
          @click="pick(p)"
        >
          <span class="tick" v-if="options.length > 1"
            ><Check v-if="current?.id === p.id" :size="15"
          /></span>
          <ProductPhoto :product="p" />
          <span class="caption"
            ><b>{{ p.title }}</b
            ><small>{{ p.english }}</small
            ><span class="tag">{{ p.hint }}</span></span
          >
        </button>
      </div>
      <div class="shopping">
        <div>
          <small>购买时搜这个名字</small>
          <p>{{ keyword }}</p>
        </div>
        <button @click="copy" aria-label="复制商品名">
          <Copy :size="16" /><span aria-live="polite">{{ copied || '复制' }}</span>
        </button>
      </div>
      <input
        v-if="copied === '请长按复制'"
        readonly
        ref="manual"
        :value="keyword"
        aria-label="商品搜索词"
        @focus="manual?.select()"
      />
      <details v-if="current" ref="links">
        <summary>商品图片来源与规格说明</summary>
        <p>包装随地区与批次变化。搜索规格是示例，请以实际商品为准。品牌仅供辨认。</p>
        <p>
          <a :href="current.source" target="_blank" rel="noopener noreferrer"
            >{{ current.source.includes('wikimedia') ? 'Wikimedia Commons' : 'Open Food Facts' }} ·
            {{ current.author }} <ExternalLink :size="13"
          /></a>
          ·
          <a
            :href="'https://creativecommons.org/licenses/' + current.license + '/'"
            rel="noopener noreferrer"
            target="_blank"
            >CC {{ current.license.replace('/', ' ').toUpperCase() }}</a
          >
        </p>
        <p>缩放、转为 WebP 并调整瓶身展示范围，按原图许可提供。</p>
      </details>
      <div class="bottom" v-if="!shopping">
        <button @click="confirm(false)">
          {{ id === 'vodka' ? '不限品牌，按原味选' : '不限品牌，选' + label(id) }}
        </button>
        <button class="primary" @click="confirm(true)">选用这瓶<ArrowRight /></button>
      </div>
      <button v-else class="primary done" @click="dialog?.close()">完成</button>
    </div>
  </dialog>
</template>
<style scoped>
dialog {
  border: 0;
  border-radius: 24px;
  color: var(--ink);
  background: var(--paper);
  padding: 0;
  width: min(470px, 96vw);
  max-width: 100%;
  max-height: 94dvh;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #102c2380;
}
.sheet {
  padding: 10px clamp(13px, 4vw, 20px) max(18px, env(safe-area-inset-bottom));
}
.grip {
  width: 39px;
  height: 4px;
  border-radius: 5px;
  background: #d6d9cc;
  margin: 0 auto 12px;
}
.heading,
.shopping,
.bottom,
.shopping button,
.tick {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
h2 {
  font-size: clamp(21px, 6.1vw, 26px);
}
.heading .icon {
  background: var(--sage);
  width: 34px;
  min-height: 34px;
  height: 34px;
}
.sub {
  color: #5b6b5c;
  font-size: 14px;
  margin: 6px 0 15px;
}
.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.option {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  border: 1px solid #e3e3d5;
  background: #fffdf7;
  border-radius: 16px;
  padding: 7px 2px 11px;
  overflow: hidden;
}
.option .bottle {
  height: clamp(110px, 19vh, 174px);
}
.caption b,
.caption small {
  display: block;
}
.caption b {
  font-size: clamp(14px, 3.9vw, 16px);
}
.caption small {
  color: #5a685e;
  font-size: 12px;
  margin: 3px 0;
}
.tag {
  color: #914416;
  font-size: 12px;
  background: #f8eada;
  border-radius: 11px;
  padding: 3px 9px;
  display: inline-block;
  margin-top: 5px;
}
.tick {
  width: 21px;
  height: 21px;
  border-radius: 50%;
  border: 1px solid #b2bcad;
  position: absolute;
  top: 10px;
  right: 9px;
  justify-content: center;
  z-index: 2;
}
.option[aria-pressed='true'] {
  outline: 2px solid var(--green);
  outline-offset: -2px;
  background: #eff3e9;
}
.option[aria-pressed='true'] .tick {
  background: var(--green);
  color: white;
  border: 0;
}
.choices:not(.single) .option:nth-child(3) {
  grid-column: 1/-1;
  flex-direction: row;
  text-align: left;
  padding: 4px 14px;
  gap: 12px;
}
.option:nth-child(3) .bottle {
  height: 62px;
  width: 46px;
}
.option:nth-child(3) .tag {
  display: none;
}
.single {
  grid-template-columns: 1fr;
}
.single .option {
  cursor: default;
  outline: none;
}
.shopping {
  margin-top: 15px;
  background: #f4efde;
  border-radius: 13px;
  padding: 10px 13px;
  gap: 6px;
}
.shopping small {
  font-size: 12px;
  color: #6c6758;
}
.shopping p {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 600;
}
.shopping button {
  gap: 5px;
  white-space: nowrap;
  font-size: 14px;
}
input {
  width: 100%;
  margin: 8px 0;
  padding: 8px;
  border: 1px solid var(--line);
}
.bottom {
  font-size: 14px;
  gap: 10px;
  margin-top: 8px;
}
.bottom .primary {
  font-size: 15px;
  white-space: nowrap;
}
.done {
  width: 100%;
  margin-top: 10px;
}
details {
  font-size: 12px;
  color: #55675a;
  line-height: 1.7;
}
summary {
  padding: 9px 0;
  cursor: pointer;
}
details a {
  text-decoration: underline;
}
@media (max-width: 560px) {
  dialog {
    width: 100%;
    margin: auto auto 0;
    border-radius: 24px 24px 0 0;
  }
}
</style>
