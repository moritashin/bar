<script setup lang="ts">
import { message, preview, drinks } from './session'
</script>

<template>
  <main class="shell">
    <RouterView :key="$route.path" />
    <footer v-if="preview && drinks.some((r) => !r.easy.tried || r.pro?.tried === false)">
      预览版 · 含尚未试调的配方
    </footer>
  </main>
  <div role="status" class="toast" v-show="message">{{ message }}</div>
</template>
