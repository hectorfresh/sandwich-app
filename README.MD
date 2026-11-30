# 🥪 La Sandwicherie

Application mobile Vue 3 + Vite + Pinia + Vue Router.
Thème : sandwichs artisanaux. Données en dur (backend à venir).

## Lancer
```bash
npm install
npm run dev



---

## 🚀 Bootstrap

### `src/main.js`
```js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')