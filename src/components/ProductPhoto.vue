<script setup lang="ts">
import { ref, watch } from 'vue'
import { Wine } from '@lucide/vue'
import type { Product } from '../menu/products'
const props = defineProps<{ product: Product }>()
const failed = ref(false)
watch(
  () => props.product.id,
  () => {
    failed.value = false
  },
)
const base = import.meta.env.BASE_URL
</script>
<template>
  <span class="bottle" :class="product.id" aria-hidden="true">
    <img v-if="!failed" :src="base + 'bottles/' + product.id + '.webp'" alt="" @error="failed = true" />
    <Wine v-else />
  </span>
</template>
<style scoped>
.bottle {
  display: grid;
  place-items: center;
  position: relative;
  height: 100%;
  width: 100%;
  isolation: isolate;
  overflow: hidden;
  mix-blend-mode: multiply;
}
.bottle img {
  position: absolute;
  top: 50%;
  left: 50%;
  height: 90%;
  width: auto;
  max-width: none;
  transform: translate(-50%, -50%);
  object-fit: initial;
}
/* 按各张照片的比例限定瓶身展示范围，原图及署名可在商品面板中查看。 */
.absolut img {
  height: 106%;
}
.citron img {
  height: 92%;
}
.kaku img {
  clip-path: polygon(
    38% 3%,
    60% 3%,
    60% 16%,
    58% 17%,
    60% 20%,
    73% 27%,
    77% 32%,
    74% 89%,
    69% 93%,
    61% 95%,
    30% 95%,
    24% 93%,
    19% 89%,
    20% 32%,
    24% 27%,
    37% 21%,
    40% 17%,
    38% 16%
  );
}
.bombay img {
  left: 50%;
  transform: translate(-34%, -50%);
  clip-path: polygon(
    27% 3%,
    42% 3%,
    42% 17%,
    45% 20%,
    58% 28%,
    59% 31%,
    57% 95%,
    54% 97%,
    20% 97%,
    9% 89%,
    9% 31%,
    11% 27%,
    24% 19%,
    27% 15%
  );
}
.bacardi img {
  height: 75%;
  transform: translate(-50%, -50%) rotate(90deg);
  clip-path: polygon(
    5% 44%,
    6% 42%,
    31% 43%,
    36% 35%,
    85% 38%,
    89% 40%,
    92% 46%,
    92% 53%,
    89% 59%,
    85% 61%,
    36% 60%,
    31% 53%,
    6% 52%,
    5% 50%
  );
}
.cane img {
  clip-path: polygon(
    43% 0,
    56% 0,
    57% 21%,
    64% 27%,
    66% 31%,
    65% 86%,
    67% 93%,
    63% 98%,
    56% 100%,
    38% 100%,
    32% 98%,
    31% 93%,
    33% 85%,
    33% 28%,
    42% 21%
  );
  filter: brightness(1.12);
}
.smirnoff img {
  clip-path: polygon(42% 2%, 57% 2%, 58% 33%, 71% 45%, 71% 97%, 29% 97%, 29% 45%, 41% 33%);
}
</style>
