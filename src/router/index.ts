import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    redirect: { name: 'world' },
  },
  {
    path: '/world',
    name: 'world',
    component: () => import('../pages/World/WorldPage.vue'),
  },
  {
    path: '/album',
    name: 'album',
    component: () => import('../pages/Album/AlbumView.vue'),
  },
  {
    path: '/share',
    name: 'share',
    component: () => import('../pages/Share/ShareView.vue'),
  },
]

export function createAppRouter() {
  return createRouter({
    history: createWebHistory(),
    routes,
  })
}
