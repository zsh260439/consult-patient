import { resolve } from 'path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
//配置vant ui组件库的解析器
import Components from 'unplugin-vue-components/vite'
import { VantResolver } from 'unplugin-vue-components/resolvers'

// https://vite.dev/config/
export default defineConfig({
  server: {
    // 端口必须是 80（和回调地址匹配）
    port: 80,
    // 允许外部/域名访问
    host: true,
  },
  plugins: [
    vue(),
    vueDevTools(),
    //样式重复引入
    Components({
      dts: false,
      // 自动导入vant ui组件库的组件
      resolvers: [VantResolver({ importStyle: false })],
    }),
  ],
  base: '/',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
})
