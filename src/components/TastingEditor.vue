<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Star, X } from '@lucide/vue'
import {
  scales,
  writeEntry,
  temporary,
  localWarning,
  variant,
  type Entry,
  type Sample,
} from '../tasting/book'
import { byId, notify } from '../session'
import { sources } from '../tasting/options'

const emit = defineEmits<{ saved: [] }>()
const box = ref<HTMLDialogElement>()
const form = ref<Entry>()
const fields = computed(() => {
  const key = form.value?.key ?? ''
  const alcoholFree = key.endsWith(':ref')
    ? sources.get(key)?.category === '无酒精'
    : byId.get(key.split(':')[0])?.tags.includes('无酒精')
  return alcoholFree ? scales.filter((s) => s.key !== 'body') : scales
})
let original: Entry | undefined
const conflict = ref(false)
const scores = ['轻触星星评分', '不喜欢', '一般', '还不错', '喜欢', '非常喜欢']
async function open(sample: Sample, previous?: Entry) {
  original = previous
  conflict.value = false
  const { key, name, mix, steps, cups } = sample
  form.value = previous
    ? { ...previous }
    : {
        key,
        name,
        mix,
        steps,
        cups,
        id: crypto.randomUUID(),
        created: Date.now(),
        updated: 0,
        score: 0,
        sweet: '',
        acid: '',
        body: '',
        decision: '',
        actual: '',
        notes: '',
      }
  await nextTick()
  box.value?.showModal()
  if (box.value) box.value.scrollTop = 0
}
defineExpose({ open })
function close() {
  box.value?.close()
  form.value = undefined
}
function save() {
  if (!form.value?.score) return
  const entry = { ...form.value, updated: Date.now() }
  if (conflict.value) {
    entry.id = crypto.randomUUID()
    entry.created = entry.updated
  }
  if (!writeEntry(entry, conflict.value ? undefined : original)) {
    conflict.value = true
    return
  }
  close()
  emit('saved')
  notify(temporary.value ? localWarning : '已记入试调本')
}
</script>
<template>
  <dialog ref="box" aria-labelledby="trial-name" @cancel="form = undefined">
    <form v-if="form" @submit.prevent="save">
      <div class="row">
        <span class="subtitle"
          >{{ original ? '编辑评定' : '记录试调' }} · {{ variant(form.key) }} ·
          {{ form.key.endsWith(':ref') ? '原方用量' : form.cups + ' 杯' }}</span
        >
        <button type="button" class="icon" aria-label="关闭评定" @click="close"><X /></button>
      </div>
      <h2 id="trial-name">{{ form.name }}</h2>
      <p class="sample">{{ form.mix }}</p>
      <p class="muted" v-if="sources.has(form.key)">{{ form.steps }}</p>
      <div class="rating" role="group" aria-label="整体评分">
        <button
          v-for="n in 5"
          :key="n"
          type="button"
          :aria-label="n + ' 星'"
          :aria-pressed="form.score === n"
          @click="form.score = n"
        >
          <Star :size="32" :fill="n <= form.score ? 'currentColor' : 'none'" />
        </button>
      </div>
      <p class="score">{{ scores[form.score] }}</p>
      <div v-for="s in fields" :key="s.key" class="scale" role="group" :aria-label="s.title">
        <strong>{{ s.title }}</strong>
        <button
          v-for="option in s.options"
          :key="option"
          type="button"
          :aria-pressed="form[s.key] === option"
          @click="form[s.key] = form[s.key] === option ? '' : option"
        >
          {{ option }}
        </button>
      </div>
      <label
        >实际用料<input
          v-model="form.actual"
          maxlength="1000"
          placeholder="品牌、用量、冰量或替换了什么（选填）"
      /></label>
      <label
        >品尝笔记<textarea
          v-model="form.notes"
          rows="2"
          maxlength="1000"
          placeholder="喜欢哪里？下次想怎么改？（选填）"
        ></textarea>
      </label>
      <p class="muted">
        {{ temporary ? localWarning : '只存在当前浏览器，不会公开或改变站内试调状态。' }}
      </p>
      <p role="alert" v-if="conflict">原记录已在其他页面变更，请另存本次评定。</p>
      <button class="primary" :disabled="!form.score">{{ conflict ? '另存一条' : '保存评定' }}</button>
    </form>
  </dialog>
</template>
<style scoped>
dialog {
  border: 0;
  border-radius: 22px;
  background: var(--paper);
  color: var(--ink);
  padding: 0;
  width: min(490px, 95vw);
  max-width: 100%;
  max-height: 92dvh;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #122f23a1;
}
form {
  padding: 12px clamp(14px, 4vw, 25px) max(20px, env(safe-area-inset-bottom));
}
.subtitle,
.score,
[role='alert'] {
  color: var(--orange);
  font-size: 14px;
}
.sample {
  margin: 8px 0;
  font-size: 15px;
  overflow-wrap: anywhere;
}
.rating {
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-top: 12px;
}
.rating button {
  width: 46px;
  display: grid;
  place-items: center;
  color: #bd580f;
}
.score {
  text-align: center;
  margin-bottom: 15px;
}
.scale {
  display: grid;
  grid-template-columns: 40px repeat(3, 1fr);
  align-items: center;
  font-size: 14px;
  gap: 6px;
  margin-top: 6px;
}
.scale button {
  min-height: 40px;
  border: 1px solid var(--line);
  border-radius: 24px;
}
.scale button[aria-pressed='true'] {
  color: white;
  background: var(--green);
}
label {
  font-size: 15px;
  font-weight: 600;
  display: block;
  margin-top: 14px;
}
input,
textarea {
  display: block;
  font: 400 16px/1.5 system-ui;
  margin: 5px 0 10px;
  padding: 10px;
  width: 100%;
  background: white;
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--ink);
  resize: vertical;
}
.primary {
  width: 100%;
  margin-top: 13px;
}
@media (max-width: 580px) {
  dialog {
    margin: auto auto 0;
    border-radius: 22px 22px 0 0;
    width: 100%;
    max-height: 95dvh;
  }
}
</style>
