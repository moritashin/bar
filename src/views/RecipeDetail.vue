<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Clock, Copy, Minus, Plus, Share, Snowflake, NotebookPen } from '@lucide/vue'
import TastingEditor from '../components/TastingEditor.vue'
import { entries, temporary, localWarning } from '../tasting/book'
import { recipeSample, relatedTo } from '../tasting/options'
import { art, byId, detail, label, notify, picture, state, sweetness, strength } from '../session'
import { portion } from '../menu/portion'
import { missingIds } from '../menu/match'
import type { Mode } from '../menu/model'
import HeaderBar from '../components/HeaderBar.vue'
import ModeSwitch from '../components/ModeSwitch.vue'
import SaveButton from '../components/SaveButton.vue'

const route = useRoute()
const router = useRouter()
const recipe = byId.get(String(route.params.id))
const cups = ref(1)
const method = computed(() => recipe && portion(recipe, route.query.mode, cups.value))
const mode = computed<Mode>({
  get: () => method.value?.mode ?? 'easy',
  set: (value) => {
    if (recipe) router.replace(detail(recipe.id, value))
  },
})
const missing = computed(() =>
  state.owned.length && method.value ? missingIds(method.value, state.owned) : [],
)
const manual = ref('')
const editor = ref<InstanceType<typeof TastingEditor>>()
const latest = computed(() => entries.value.find((e) => e.key === recipe?.id + ':' + mode.value))
const related = recipe ? relatedTo(recipe.id) : []
watch(mode, () => {
  manual.value = ''
})
async function share() {
  if (!recipe) return
  const url = new URL(location.href)
  url.search = ''
  url.hash = router.resolve(detail(recipe.id, mode.value)).fullPath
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
        <span class="time"><Clock />{{ method.minutes }} 分钟</span>
      </div>
      <ModeSwitch v-if="recipe.pro" v-model="mode" />
      <div class="rate">
        <button @click="editor?.open(recipeSample(recipe, mode, cups))">
          <NotebookPen :size="19" />{{ latest ? '再评一次' : '我来试调' }}
        </button>
        <span v-if="latest">我的评分 {{ latest.score }}/5</span>
        <RouterLink to="/tastings">试调本</RouterLink>
      </div>
      <p class="muted" v-if="temporary">{{ localWarning }}</p>
      <p v-if="!method.tried" class="muted">
        {{ latest ? '已记录你的评定 · 站内配方待复核。' : '预览配方尚未试调，用量和风味仅供参考。' }}
      </p>
      <RouterLink
        v-if="related.length"
        class="compare"
        :to="{ path: '/tastings', query: { tab: 'sources', related: recipe.id } }"
      >
        查看相近配方与出处（{{ related.length }}）→
      </RouterLink>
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
          <img
            :src="
              art(
                ['gin', 'rum', 'vodka'].includes(item.id)
                  ? 'gin'
                  : /tea|jasmine|oolong/.test(item.id)
                    ? 'tea'
                    : 'fruit',
              )
            "
            alt=""
          />
          <span>{{ label(item.id) }}</span><small v-if="item.optional">可选</small>
          <b>{{ item.amount }} {{ item.unit }}</b>
        </li>
      </ul>
      <p class="tools"><Snowflake />另备冰块、{{ method.tools.join('、') }}</p>
      <h2>调制步骤</h2>
      <ol>
        <li v-for="(step, i) in method.steps" :key="step">
          <span>{{ i + 1 }}</span>{{ step }}
        </li>
      </ol>
      <aside>
        <h3>调味小贴士</h3>
        <p>{{ method.tip }}</p>
        <p class="muted">
          甜度 {{ sweetness[method.sweet] }} · 酒感 {{ strength[method.strength] }} ·
          {{ method.tried ? '站内已试调' : '站内拟定' }}
        </p>
      </aside>
    </div>
  </div>
  <div class="empty" v-else>没找到这杯酒<RouterLink to="/" class="primary">回首页</RouterLink></div>
</template>
<style scoped>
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
</style>
