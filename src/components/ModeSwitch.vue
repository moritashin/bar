<script setup lang="ts">
import type { Mode } from '../menu/model'
const mode = defineModel<Mode>({ required: true })
const tabs = [
  ['all', '不限'],
  ['easy', '懒人模式'],
  ['pro', '高手模式'],
] as const
</script>
<template>
  <div class="switch" role="group" aria-label="调制方式">
    <button v-for="[key, name] in tabs" :key="key" :aria-pressed="mode === key" @click="mode = key">
      {{ name }}
    </button>
  </div>
</template>
<style scoped>
.switch button {
  flex: 1 0 auto;
  white-space: nowrap;
}
@media (max-width: 470px) {
  .switch button {
    padding-inline: 9px;
  }
}
@media (max-width: 370px) {
  .switch button {
    padding-inline: 6px;
    font-size: 13px;
  }
}
</style>
