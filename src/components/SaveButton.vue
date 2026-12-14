<script setup lang="ts">
import { computed } from 'vue'
import { Heart } from '@lucide/vue'
import { state, toggleSave } from '../session'
import type { Recipe } from '../menu/model'
const props = defineProps<{ recipe: Recipe }>()
const saved = computed(() => state.saved.includes(props.recipe.id))
</script>
<template>
  <button
    class="icon save"
    :aria-label="(saved ? '取消收藏' : '收藏') + recipe.name"
    :aria-pressed="saved"
    @click="toggleSave(recipe.id)"
  >
    <Heart :fill="saved ? 'currentColor' : 'none'" />
  </button>
</template>
