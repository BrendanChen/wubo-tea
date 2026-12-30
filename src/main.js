import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import Loading from 'vue3-loading-overlay'
import 'vue3-loading-overlay/dist/vue3-loading-overlay.css'
import 'bootstrap-icons/font/bootstrap-icons.css'

import { currency } from './methods/filters'
import ValidatePlugin from './assets/plugins/validate' // ✅ 引入

const app = createApp(App)
app.config.globalProperties.$filters = {
  currency,
}

app.use(createPinia()) // 路由守衛會用到 store，要在 router 之前安裝
app.use(router)
app.use(ValidatePlugin) // ✅ 掛載 VeeValidate
app.component('LoadingComponent', Loading)
app.mount('#app')
