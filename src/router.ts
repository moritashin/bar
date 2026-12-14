import { createRouter, createWebHashHistory } from 'vue-router'
import Home from './views/Home.vue'
import RecipeDetail from './views/RecipeDetail.vue'
import Pantry from './views/Pantry.vue'
import Matches from './views/Matches.vue'
import Saved from './views/Saved.vue'
import { byId } from './session'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/recipe/:id', name: 'recipe', component: RecipeDetail },
    { path: '/pantry', component: Pantry, meta: { title: '我能调什么' } },
    { path: '/matches', component: Matches, meta: { title: '匹配结果' } },
    { path: '/saved', component: Saved, meta: { title: '我的收藏' } },
    {
      path: '/tastings',
      component: () => import('./views/Tastings.vue'),
      meta: { title: '我的试调本' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path !== from.path) return { top: 0 }
  },
})
router.afterEach((to) => {
  const title = to.name === 'recipe' ? byId.get(String(to.params.id))?.name : to.meta.title
  document.title = title ? title + ' · Mori Bar' : 'Mori Bar · 微醺研究所'
})
