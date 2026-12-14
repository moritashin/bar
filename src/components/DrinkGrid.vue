<script setup lang="ts">
import type { Mode, Recipe } from '../menu/model'
import { detail, picture, shortMix } from '../session'
import SaveButton from './SaveButton.vue'
defineProps<{ rows: Recipe[]; mode: Mode; missing?: Map<string, string> }>()
</script>
<template>
  <div class="grid">
    <article v-for="r in rows" :key="r.id" class="card">
      <RouterLink
        :to="detail(r.id, mode)"
        :aria-label="r.name"
        :aria-description="missing?.get(r.id) ? '还差' + missing.get(r.id) : undefined"
      >
        <div class="cover"><img :src="picture(r.id)" :alt="r.name" loading="lazy" /></div>
        <h3>{{ r.name }}</h3>
        <b v-if="missing?.get(r.id)" class="needs">还差{{ missing.get(r.id) }}</b>
        <p v-else>{{ shortMix(r[mode]!).join(' · ') }}</p>
      </RouterLink>
      <SaveButton :recipe="r" />
    </article>
  </div>
</template>
<style scoped>
.needs {
  display: block;
  text-wrap: balance;
}
</style>
