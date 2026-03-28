import { SERVER_PORT } from './config.js'
import { createApp } from './app.js'

// 本地药品订单服务入口：单独运行在 3001 端口，前端通过 Vite 代理访问。
const app = await createApp()

app.listen(SERVER_PORT, () => {
  console.log(`[local-api] ready on http://localhost:${SERVER_PORT}`)
})
