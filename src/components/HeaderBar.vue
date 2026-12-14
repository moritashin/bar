<script setup lang="ts">
import { ChevronLeft } from '@lucide/vue'
import { useRouter } from 'vue-router'
defineProps<{ home?: boolean }>()
const router = useRouter()
function back() {
  if (window.history.state?.back) router.back()
  else router.replace('/')
}
</script>
<template>
  <header :class="{ home }">
    <button v-if="!home" class="icon" aria-label="返回" @click="back"><ChevronLeft /></button>
    <RouterLink to="/" class="brand">
      <img src="/art/logo.svg" alt="" />Mori Bar
      <span v-if="home">微醺研究所</span>
    </RouterLink>
    <div class="actions"><slot /></div>
  </header>
</template>
