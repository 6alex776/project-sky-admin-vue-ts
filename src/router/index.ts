import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import ChatWindow from '../views/ChatWindow.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/chat',
    name: 'ChatWindow',
    component: ChatWindow,
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;