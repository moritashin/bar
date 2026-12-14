<script setup lang="ts">
import { computed } from 'vue'
import { byId, state } from '../session'
import HeaderBar from '../components/HeaderBar.vue'
import DrinkGrid from '../components/DrinkGrid.vue'
const rows = computed(() => state.saved.map((id) => byId.get(id)!))
</script>
<template>
  <HeaderBar />
  <h1 class="page-title">我的收藏</h1>
  <DrinkGrid v-if="rows.length" :rows="rows" mode="easy" />
  <div class="empty" v-else>
    还没有收藏的配方<RouterLink class="primary" to="/">返回酒单</RouterLink>
  </div>
</template>
