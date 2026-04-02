// 导入 cors 跨域中间件，允许前端跨域访问接口
import cors from 'cors'
// 导入 express 框架，用于创建后端服务、路由、接口
import express from 'express'
// 导入配置文件里的本地接口前缀（比如 /local-api）
import { LOCAL_API_PREFIX } from './config.js'
// 导入订单仓储（所有数据操作：MongoDB/文件 都在这里）
import { createMedicineOrderStore } from './store.js'

// ====================== 工具函数 ======================

// 统一成功响应格式：code=10000 表示成功，返回数据+消息
const sendSuccess = (res, data, message = '请求成功') => {
  res.json({
    code: 10000, // 成功状态码
    message, // 提示信息
    data, // 接口返回的数据
  })
}

// 异步路由处理包装器：捕获 async 函数里的错误，自动交给错误中间件
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next)

// 给回调地址拼接查询参数（支付成功后跳回前端时用）
const appendQueryToCallback = (payCallback, query) => {
  // 把回调字符串转成 URL 对象
  const callbackUrl = new URL(payCallback)
  // 遍历参数，一个个拼到回调地址后面
  Object.entries(query).forEach(([key, value]) => {
    callbackUrl.searchParams.set(key, String(value))
  })
  // 返回拼接好的完整回调地址
  return callbackUrl.toString()
}

// ====================== 创建 Express 应用 ======================
export const createApp = async () => {
  // 初始化数据仓储（自动判断用 MongoDB 还是文件存储）
  const store = await createMedicineOrderStore()
  // 创建 express 实例
  const app = express()

  // 启用跨域，允许所有域名访问
  app.use(cors())
  // 解析 JSON 请求体，限制最大 2MB
  app.use(express.json({ limit: '2mb' }))

  // ====================== 接口路由 ======================

  // 健康检查接口：判断服务是否正常运行
  app.get(
    `${LOCAL_API_PREFIX}/health`,
    asyncHandler(async (_req, res) => {
      sendSuccess(res, { status: 'ok', storage: 'mongodb' })
    }),
  )

  // 获取收货地址列表
  app.get(
    `${LOCAL_API_PREFIX}/patient/order/address`,
    asyncHandler(async (_req, res) => {
      sendSuccess(res, await store.getAddresses())
    }),
  )

  // 根据处方ID 获取订单
  app.get(
    `${LOCAL_API_PREFIX}/patient/medicine/order/prescription/:prescriptionId`,
    asyncHandler(async (req, res) => {
      sendSuccess(res, await store.getOrderByPrescription(req.params.prescriptionId))
    }),
  )

  // 创建订单 / 复用已有订单
  app.post(
    `${LOCAL_API_PREFIX}/patient/medicine/order`,
    asyncHandler(async (req, res) => {
      const order = await store.createOrReuseOrder(req.body)
      sendSuccess(res, { id: order.id })
    }),
  )

  // 根据订单ID 获取订单详情
  app.get(
    `${LOCAL_API_PREFIX}/patient/medicine/order/detail/:id`,
    asyncHandler(async (req, res) => {
      sendSuccess(res, await store.getOrderDetail(req.params.id))
    }),
  )

  // 根据订单ID 获取物流信息
  app.get(
    `${LOCAL_API_PREFIX}/patient/order/:id/logistics`,
    asyncHandler(async (req, res) => {
      sendSuccess(res, await store.getLogistics(req.params.id))
    }),
  )

  // 发起支付（生成模拟支付链接）
  app.post(
    `${LOCAL_API_PREFIX}/patient/medicine/pay`,
    asyncHandler(async (req, res) => {
      // 从请求体获取参数
      const { orderId, paymentMethod, payCallback } = req.body
      // 校验必填参数是否完整
      if (!orderId || paymentMethod === undefined || !payCallback) {
        throw Object.assign(new Error('支付参数不完整'), { status: 400 })
      }

      // 构造模拟支付页面地址
      const payUrl = new URL(`${req.protocol}://${req.get('host')}${LOCAL_API_PREFIX}/mock-pay`)
      // 把订单ID、支付方式、回调地址 拼到支付链接里
      payUrl.searchParams.set('orderId', orderId)
      payUrl.searchParams.set('paymentMethod', String(paymentMethod))
      payUrl.searchParams.set('payCallback', payCallback)

      // 返回支付URL给前端
      sendSuccess(res, { payUrl: payUrl.toString() })
    }),
  )

  // 模拟支付页面：支付成功后修改订单状态，并跳回前端回调
  app.get(
    `${LOCAL_API_PREFIX}/mock-pay`,
    asyncHandler(async (req, res) => {
      // 从查询参数获取信息
      const orderId = req.query.orderId
      const paymentMethod = Number(req.query.paymentMethod)
      const payCallback = req.query.payCallback

      // 校验参数
      if (typeof orderId !== 'string' || typeof payCallback !== 'string') {
        throw Object.assign(new Error('支付回跳参数不完整'), { status: 400 })
      }

      // 调用仓储方法：修改订单为已支付
      await store.payOrder({ orderId, paymentMethod })
      // 重定向回前端回调地址，并带上订单ID和支付结果
      res.redirect(
        appendQueryToCallback(payCallback, {
          id: orderId,
          payResult: 'true',
        }),
      )
    }),
  )

  // 商家发货接口（修改订单为待收货）
  app.put(
    `${LOCAL_API_PREFIX}/patient/medicine/order/:id/ship`,
    asyncHandler(async (req, res) => {
      sendSuccess(res, await store.shipOrder(req.params.id))
    }),
  )

  // 用户确认收货接口（订单变为已完成）
  app.put(
    `${LOCAL_API_PREFIX}/patient/medicine/order/:id/receive`,
    asyncHandler(async (req, res) => {
      sendSuccess(res, await store.completeOrder(req.params.id))
    }),
  )

  // ====================== 错误处理 ======================

  // 404 接口不存在
  app.use((_req, res) => {
    res.status(404).json({
      code: 40400,
      success: false,
      message: '本地接口不存在',
    })
  })

  // 全局异常捕获：所有接口报错都会走到这里
  app.use((error, _req, res) => {
    res.status(error.status || 500).json({
      code: error.status || 500,
      success: false,
      message: error.message || '本地接口异常',
    })
  })

  // 返回创建好的 express 应用
  return app
}
