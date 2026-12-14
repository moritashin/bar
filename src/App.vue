<script setup lang="ts">
import { message, preview, drinks } from './session'
</script>

<template>
  <main class="shell">
    <RouterView :key="$route.path" />
    <footer v-if="preview && drinks.some((r) => !r.tried)">配方出处见详情 · 口味未经站内试调</footer>
  </main>
  <div role="status" class="toast" v-show="message">{{ message }}</div>
</template>
