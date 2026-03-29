import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 导入 Vant 样式
import 'vant/lib/index.css'
// 导入全局样式
import '@/styles/main.scss'
import pinia from './stores'

const app = createApp(App)
app.use(pinia)
app.use(router)

app.mount('#app')
console.log(import.meta.env.VITE_APP_CALLBACK)
