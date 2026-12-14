<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NotebookPen, Download, Upload, Star, ExternalLink, ChevronDown, Search } from '@lucide/vue'
import HeaderBar from '../components/HeaderBar.vue'
import TastingEditor from '../components/TastingEditor.vue'
import {
  entries,
  encode,
  temporary,
  variant,
  importBook,
  removeEntry,
  localWarning,
  type Entry,
} from '../tasting/book'
import { menuSamples, sourceSamples, sources, sampleRoute, relatedTo } from '../tasting/options'
import { notify, picture, byId } from '../session'

const route = useRoute()
const router = useRouter()
const editor = ref<InstanceType<typeof TastingEditor>>()
const fileInput = ref<HTMLInputElement>()
const removing = ref('')
const search = ref('')
const feedback = ref('')
const tab = computed(() =>
  route.query.tab === 'sources' ? 'sources' : route.query.tab === 'menu' ? 'menu' : 'log',
)
const related = computed(() => (tab.value === 'sources' ? route.query.related : undefined))
const menuCount = computed(
  () => menuSamples.filter((sample) => entries.value.some((e) => e.key === sample.key)).length,
)
const tabs = computed(() => [
  { id: 'log', text: '评定记录', count: entries.value.length },
  { id: 'menu', text: '站内做法', count: menuSamples.length },
  { id: 'sources', text: '参考配方', count: sourceSamples.length },
])
function change(id: string) {
  search.value = ''
  router.replace({ path: '/tastings', query: id === 'log' ? {} : { tab: id } })
}
watch(
  () => route.fullPath,
  () => {
    removing.value = ''
    feedback.value = ''
    window.scrollTo(0, 0)
  },
)
function find(...terms: string[]) {
  const keyword = search.value.trim().toLowerCase()
  return terms.some((term) => term.toLowerCase().includes(keyword))
}
const trials = computed(() =>
  entries.value.filter((e) => find(e.name, e.mix, e.actual, e.notes, variant(e.key), e.decision)),
)
const menu = computed(() => menuSamples.filter((s) => find(s.name, s.mix, variant(s.key))))
const references = computed(() => {
  const id = related.value
  const rows = typeof id === 'string' && byId.has(id) ? relatedTo(id) : sourceSamples
  return rows.filter((s) => find(s.name, s.author, s.category, s.mix))
})
const last = (key: string) => entries.value.find((e) => e.key === key)

function exportFile() {
  const blob = new Blob([encode(entries.value)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'Mori-Bar-试调本-' + new Date().toISOString().slice(0, 10) + '.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
async function restore() {
  const input = fileInput.value
  const file = input?.files?.[0]
  if (!input || !file) return
  input.value = ''
  if (file.size > 10 * 1024 * 1024) {
    feedback.value = '文件过大，请选择 10 MB 以内的备份。'
    return
  }
  try {
    const count = importBook(await file.text())
    await router.replace('/tastings')
    search.value = ''
    feedback.value = count
      ? '已恢复 ' + count + ' 条记录，原有记录已保留。'
      : '没有新记录，未覆盖本机评定。'
  } catch {
    feedback.value = '无法读取这份备份，请选择试调本导出的 JSON 文件。'
  }
}
function discard(entry: Entry) {
  const ok = removeEntry(entry)
  removing.value = ''
  notify(ok ? '已删除这条评定' : '记录已变更，请重新确认')
}
</script>
<template>
  <HeaderBar />
  <div class="book">
    <section class="intro">
      <div>
        <h1>我的试调本</h1>
        <p>站内做法已评 {{ menuCount }} / {{ menuSamples.length }} · 共 {{ entries.length }} 次试调</p>
      </div>
      <NotebookPen :size="48" aria-hidden="true" />
    </section>
    <div class="row storage">
      <p class="muted" :class="{ warning: temporary }">
        {{ temporary ? localWarning : '仅存此浏览器，不公开。换设备前请导出备份。' }}
      </p>
      <div>
        <button :disabled="!entries.length" @click="exportFile"><Download :size="16" />导出备份</button>
        <button @click="fileInput?.click()"><Upload :size="16" />导入备份</button>
        <input type="file" hidden ref="fileInput" accept=".json,application/json" @change="restore" />
      </div>
    </div>
    <p class="feedback" v-if="feedback" role="alert">{{ feedback }}</p>
    <div class="book-tabs" role="group" aria-label="试调本分类">
      <button v-for="t in tabs" :key="t.id" :aria-pressed="tab === t.id" @click="change(t.id)">
        {{ t.text }} <small>{{ t.count }}</small>
      </button>
    </div>
    <div class="searchbox" v-if="tab !== 'log' || entries.length">
      <Search /><input
        type="search"
        v-model="search"
        aria-label="搜索试调本"
        :placeholder="tab === 'log' ? '搜索饮品、笔记或用料' : '搜索饮品、材料或来源'"
      />
    </div>
    <template v-if="tab === 'log'">
      <section v-if="!entries.length" class="first">
        <h2>从一杯喜欢的开始</h2>
        <p>选做法、打个分，记下下次想改的地方。</p>
        <button class="primary" @click="change('menu')">选择一杯来评定</button>
      </section>
      <article class="trial" v-for="e in trials" :key="e.id">
        <div class="row">
          <h2>{{ e.name }}</h2>
          <b><Star fill="currentColor" :size="17" />{{ e.score }}/5</b>
        </div>
        <p class="muted">
          {{ variant(e.key) }} ·
          {{ new Date(e.created).toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }) }}
          · {{ e.key.endsWith(':ref') ? '原方用量' : e.cups + ' 杯' }}
        </p>
        <p class="tags" v-if="e.sweet || e.acid || e.body || e.decision">
          <span v-if="e.sweet">甜度 · {{ e.sweet }}</span
          ><span v-if="e.acid">酸度 · {{ e.acid }}</span
          ><span v-if="e.body">酒感 · {{ e.body }}</span
          ><span v-if="e.decision">{{ e.decision }}</span>
        </p>
        <p v-if="e.actual" class="note">
          <strong>实际用料</strong><span>{{ e.actual }}</span>
        </p>
        <p v-if="e.notes" class="note">
          <strong>品尝笔记</strong><span>{{ e.notes }}</span>
        </p>
        <details>
          <summary>当时的配方 <ChevronDown :size="15" /></summary>
          <p>{{ e.mix }}</p>
          <p>{{ e.steps }}</p>
          <a
            v-if="sources.has(e.key)"
            :href="sources.get(e.key)?.url"
            target="_blank"
            rel="noopener noreferrer"
            >查看来源 · {{ sources.get(e.key)?.author }}</a
          >
        </details>
        <div class="tools-row">
          <template v-if="removing === e.id"
            ><span>删除这条评定？</span><button @click="removing = ''">取消</button
            ><button class="warning" @click="discard(e)">确认删除</button></template
          >
          <template v-else>
            <RouterLink v-if="sampleRoute(e.key)" :to="sampleRoute(e.key)!">当前配方</RouterLink>
            <button @click="editor?.open(e, e)">编辑</button
            ><button @click="removing = e.id">删除</button>
            <button class="again" @click="editor?.open(e)">按此再试</button>
          </template>
        </div>
      </article>
    </template>
    <template v-else-if="tab === 'menu'">
      <p class="muted">站内用量由 Mori Bar 拟定。懒人版和高手版分别评分，分数只代表你的体验。</p>
      <article class="pick" v-for="s in menu" :key="s.key">
        <RouterLink :to="sampleRoute(s.key)!" class="open"
          ><img :src="picture(s.key.split(':')[0])" alt="" />
          <div>
            <h3>{{ s.name }}</h3>
            <span class="muted"
              >{{ variant(s.key)
              }}<template v-if="last(s.key)"> · {{ last(s.key)?.score }}/5</template></span
            >
          </div></RouterLink
        >
        <button class="again" :aria-label="'评定' + s.name + variant(s.key)" @click="editor?.open(s)">
          评定
        </button>
      </article>
    </template>
    <template v-else>
      <p class="muted">
        根据公开资料整理，核对日期
        2026-12-14。保留原文的范围与「补满」等量法。参考配方与站内做法分开评定。
      </p>
      <button v-if="related" @click="change('sources')">查看全部参考配方 →</button>
      <details v-for="s in references" :key="s.key" class="source">
        <summary>
          <div>
            <h3>{{ s.name }}</h3>
            <span class="muted"
              >{{ s.category }} · {{ s.author
              }}<template v-if="last(s.key)"> · {{ last(s.key)?.score }}/5</template></span
            >
          </div>
          <ChevronDown />
        </summary>
        <p>{{ s.mix }}</p>
        <p>{{ s.how }}</p>
        <div class="row">
          <a :href="s.url" target="_blank" rel="noopener noreferrer"
            >{{ s.author }} <ExternalLink :size="16"
          /></a>
          <a v-if="s.also" :href="s.also" target="_blank" rel="noopener noreferrer"
            >另见 B 站 <ExternalLink :size="16"
          /></a>
          <button class="primary" @click="editor?.open(s)">评定这份配方</button>
        </div>
      </details>
    </template>
    <p
      class="first"
      v-if="
        (tab === 'menu' && !menu.length) ||
        (tab === 'sources' && !references.length) ||
        (tab === 'log' && entries.length && !trials.length)
      "
    >
      没有符合条件的记录
    </p>
    <TastingEditor ref="editor" @saved="change('log')" />
  </div>
</template>
<style scoped>
.book {
  max-width: 740px;
  margin: auto;
  overflow-wrap: anywhere;
}
.intro {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 22px clamp(15px, 4vw, 32px);
  border-radius: 18px;
  background: linear-gradient(110deg, #e4ead2, #f6ecd5);
}
.intro p {
  margin-top: 6px;
  font-size: 14px;
}
.storage {
  margin: 14px 0 8px;
  gap: 2px;
}
.storage button,
.trial b,
.source a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}
.storage button + button {
  margin-left: 18px;
}
.feedback,
.warning,
.trial b {
  color: var(--orange);
}
.book-tabs {
  display: flex;
  border-bottom: 1px solid var(--line);
  margin-bottom: 14px;
}
.book-tabs button {
  flex: 1;
  padding: 10px 0;
  min-height: 48px;
  font-weight: 600;
  font-size: clamp(14px, 4vw, 17px);
}
.book-tabs button[aria-pressed='true'] {
  border-bottom: 3px solid var(--orange);
}
.searchbox input {
  padding-right: 10px;
}
.first {
  text-align: center;
  margin: 56px auto 20px;
}
.first p {
  margin: 10px 0 20px;
}
.trial {
  background: #fffefb;
  border: 1px solid #dce1d0;
  border-radius: 16px;
  margin-top: 16px;
  padding: 18px 16px 4px;
}
.trial h2 {
  font-size: 22px;
}
.trial b {
  font-size: 18px;
}
.trial p,
.source p {
  margin-top: 9px;
}
.tags,
.tools-row,
.open,
.pick,
summary {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tags {
  flex-wrap: wrap;
  font-size: 13px;
  gap: 6px;
}
.tags span {
  border-radius: 6px;
  background: var(--sage);
  padding: 4px 8px;
}
.note {
  white-space: pre-wrap;
}
.note strong {
  display: block;
  font-size: 14px;
  color: #5a6d5a;
}
.tools-row {
  flex-wrap: wrap;
  justify-content: flex-end;
  border-top: 1px solid var(--line);
  padding: 8px 0;
  font-size: 14px;
}
.tools-row a {
  margin-right: auto;
}
.tools-row button {
  min-width: 44px;
}
.again {
  padding: 0 14px;
  border-radius: 28px;
  background: var(--sage);
  font-weight: 600;
}
details a {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.trial details {
  font-size: 14px;
  margin: 6px 0 12px;
}
summary {
  cursor: pointer;
  list-style: none;
  min-height: 40px;
}
summary::-webkit-details-marker {
  display: none;
}
details[open] summary svg {
  transform: rotate(180deg);
}
.pick,
.source {
  padding: 15px 0;
  border-bottom: 1px solid var(--line);
}
.pick,
.source summary {
  justify-content: space-between;
}
.open {
  flex: 1;
}
.open img {
  width: clamp(59px, 16vw, 82px);
  aspect-ratio: 1.1;
  object-fit: cover;
  object-position: right;
  border-radius: 10px;
}
.source .row {
  margin-top: 12px;
}
.source a {
  min-height: 44px;
}
</style>
