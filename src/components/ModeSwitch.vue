<script setup lang="ts">
import type { Mode } from '../menu/model'
const mode = defineModel<Mode>({ required: true })
</script>
<template>
  <div class="switch" role="group" aria-label="调制方式">
    <button :aria-pressed="mode === 'easy'" @click="mode = 'easy'">懒人模式</button>
    <button :aria-pressed="mode === 'pro'" @click="mode = 'pro'">高手模式</button>
  </div>
</template>
