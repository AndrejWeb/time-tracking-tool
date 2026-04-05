import { createApp } from 'vue';
import { createPinia } from 'pinia';
import './index.css';
import App from './App.vue';
import router from './router';
import { setRouter } from './api/client';
import { useAuthStore } from './stores/auth';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

setRouter(router);

const authStore = useAuthStore();
authStore.fetchMe().finally(() => {
  app.mount('#app');
});
