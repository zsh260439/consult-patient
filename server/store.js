// 导入 dayjs 时间处理库，用于生成、格式化时间字符串
import dayjs from 'dayjs'
// 导入 mongoose，用于操作 MongoDB 数据库
import mongoose from 'mongoose'
// 从配置文件导入数据库连接地址
import { MONGODB_URI } from './config.js'
// 导入种子数据（默认地址、各种物流状态构造函数）
import {
  buildCompletedLogistics,
  buildPaidLogistics,
  buildPendingExpressInfo,
  buildShippedLogistics,
  defaultAddresses,
} from './seed.js'

// 定义 mongoose 混合类型，可存储任意结构数据（对象/数组等）
const mixedType = mongoose.Schema.Types.Mixed

// -------------------------- 地址集合 Schema 定义 --------------------------
// 定义收货地址的数据结构
const addressSchema = new mongoose.Schema(
  {
    // 地址唯一ID，字符串，必填，唯一
    id: { type: String, required: true, unique: true },
    // 收货手机号
    mobile: String,
    // 收件人姓名
    receiver: String,
    // 省份
    province: String,
    // 城市
    city: String,
    // 区县
    county: String,
    // 详细地址
    addressDetail: String,
    // 是否默认地址 1=是 0=否
    isDefault: Number,
  },
  {
    // 关闭 mongoose 自动生成的 __v 版本字段
    versionKey: false,
    // 指定对应的集合表名：local_addresses
    collection: 'local_addresses',
  },
)

// -------------------------- 药品订单集合 Schema 定义 --------------------------
// 定义药品订单的数据结构
const medicineOrderSchema = new mongoose.Schema(
  {
    // 订单唯一ID
    id: { type: String, required: true, unique: true },
    // 订单编号
    orderNo: String,
    // 订单类型
    type: Number,
    // 创建时间
    createTime: String,
    // 处方ID，必填，建立索引方便查询
    prescriptionId: { type: String, required: true, index: true },
    // 订单状态数字
    status: Number,
    // 订单状态文字
    statusValue: String,
    // 药品列表，混合类型数组，默认为空数组
    medicines: { type: [mixedType], default: [] },
    // 支付倒计时秒数
    countDown: Number,
    // 地址信息（任意结构）
    addressInfo: mixedType,
    // 快递信息（任意结构）
    expressInfo: mixedType,
    // 支付时间
    payTime: String,
    // 支付方式
    paymentMethod: Number,
    // 订单金额
    payment: Number,
    // 积分抵扣
    pointDeduction: Number,
    // 优惠券抵扣
    couponDeduction: Number,
    // 快递费
    expressFee: Number,
    // 实付金额
    actualPayment: Number,
    // 房间ID（问诊房间）
    roomId: String,
    // 物流信息（任意结构）
    logistics: mixedType,
  },
  {
    // 关闭版本字段 __v
    versionKey: false,
    // 指定集合表名：local_medicine_orders
    collection: 'local_medicine_orders',
  },
)

// -------------------------- 模型定义（防止重复注册） --------------------------
// 如果模型已注册则使用，否则创建新模型
const AddressModel = mongoose.models.LocalAddress || mongoose.model('LocalAddress', addressSchema)
const MedicineOrderModel =
  mongoose.models.LocalMedicineOrder || mongoose.model('LocalMedicineOrder', medicineOrderSchema)

// -------------------------- 工具函数 --------------------------
// 深拷贝：把对象转 JSON 再转回对象，实现数据隔离
const cloneValue = (value) => JSON.parse(JSON.stringify(value))

// 把完整地址对象转为接口需要的精简地址信息
const toAddressInfo = (address) => ({
  id: address.id,
  mobile: address.mobile,
  receiver: address.receiver,
  province: address.province,
  city: address.city,
  county: address.county,
  addressDetail: address.addressDetail,
})

// 订单详情格式化：直接深拷贝返回
const toOrderDetail = (order) => cloneValue(order)

// 生成订单ID：使用时间戳保证唯一
const createOrderId = () => `local-order-${Date.now()}`

// 生成订单编号：YP + 时间 + 随机两位数
const createOrderNo = () =>
  `YP${dayjs().format('YYYYMMDDHHmmss')}${Math.floor(Math.random() * 90 + 10)}`

// 创建带状态码的错误对象，方便接口异常处理
const createHttpError = (status, message) => Object.assign(new Error(message), { status })

// 创建空的默认物流信息结构
const createEmptyLogistics = () => ({
  estimatedTime: '',
  name: '',
  awbNo: '',
  status: 1,
  statusValue: '已发货',
  list: [],
  logisticsInfo: [],
  currentLocationInfo: {
    longitude: '',
    latitude: '',
  },
})

// 创建订单记录核心方法：根据地址、预订单、处方ID等生成完整订单对象
const createOrderRecord = ({ address, orderPre, prescriptionId, roomId, existingOrder }) => {
  // 有旧订单则用旧时间，没有则用当前时间
  const createTime = existingOrder?.createTime || dayjs().format('YYYY-MM-DD HH:mm:ss')

  // 返回完整订单结构
  return {
    id: existingOrder?.id || createOrderId(),
    orderNo: existingOrder?.orderNo || createOrderNo(),
    type: 1,
    createTime,
    prescriptionId,
    status: existingOrder?.status || 10,
    statusValue: existingOrder?.statusValue || '待支付',
    medicines: orderPre.medicines,
    countDown: existingOrder?.countDown ?? 30 * 60,
    addressInfo: toAddressInfo(address),
    expressInfo: existingOrder?.expressInfo || buildPendingExpressInfo(createTime),
    payTime: existingOrder?.payTime || '',
    paymentMethod: existingOrder?.paymentMethod,
    payment: orderPre.payment,
    pointDeduction: orderPre.pointDeduction,
    couponDeduction: orderPre.couponDeduction,
    expressFee: orderPre.expressFee,
    actualPayment: orderPre.actualPayment,
    roomId: roomId || existingOrder?.roomId || '',
    logistics: existingOrder?.logistics || createEmptyLogistics(),
  }
}

// -------------------------- 仓储工厂函数 --------------------------
// 创建药品订单数据仓储（纯 MongoDB 版本）
export const createMedicineOrderStore = async () => {
  // 打印连接信息
  console.log('[local-api] 正在连接 MongoDB:', MONGODB_URI)

  // 连接 MongoDB，设置超时时间
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  })
  // 连接成功提示
  console.log('[local-api] MongoDB 连接成功')

  // 初始化默认地址：如果地址表为空，则插入默认地址
  const addressCount = await AddressModel.countDocuments()
  if (!addressCount) {
    await AddressModel.insertMany(defaultAddresses)
    console.log('[local-api] 已插入默认地址数据')
  }
  // 打印地址数量
  console.log('[local-api] 地址数据数量:', addressCount || defaultAddresses.length)

  // -------------------------- 仓储内部方法 --------------------------

  // 获取所有地址，按默认地址排序
  const getAddresses = async () => {
    return cloneValue(await AddressModel.find().sort({ isDefault: -1, id: 1 }).lean())
  }

  // 根据地址ID查询单个地址
  const getAddressById = async (addressId) => {
    const addressList = await getAddresses()
    return addressList.find((item) => item.id === addressId)
  }

  // 根据订单ID查询订单
  const getOrderRecordById = async (id) => {
    return cloneValue(await MedicineOrderModel.findOne({ id }).lean())
  }

  // 根据处方ID查询订单
  const getOrderRecordByPrescription = async (prescriptionId) => {
    return cloneValue(await MedicineOrderModel.findOne({ prescriptionId }).lean())
  }

  // 保存订单：存在则更新，不存在则插入
  const saveOrderRecord = async (order) => {
    await MedicineOrderModel.findOneAndUpdate({ id: order.id }, order, { upsert: true })
    return order
  }

  // 返回提供给外部使用的所有方法
  return {
    // 获取地址列表
    getAddresses,

    // 根据处方ID获取订单
    getOrderByPrescription: async (prescriptionId) => {
      const order = await getOrderRecordByPrescription(prescriptionId)
      return order ? toOrderDetail(order) : null
    },

    // 创建或复用订单
    createOrReuseOrder: async ({ prescriptionId, addressId, roomId, orderPre }) => {
      // 校验必填参数
      if (!prescriptionId) throw createHttpError(400, '缺少处方ID')
      if (!orderPre?.medicines?.length) throw createHttpError(400, '缺少药品快照')

      // 查询地址是否存在
      const address = await getAddressById(addressId)
      if (!address) throw createHttpError(404, '收货地址不存在')

      // 查询该处方是否已有订单
      const existingOrder = await getOrderRecordByPrescription(prescriptionId)
      // 如果已有非待支付订单，直接返回旧订单
      if (existingOrder && existingOrder.status !== 10) {
        return toOrderDetail(existingOrder)
      }

      // 创建新订单
      const nextOrder = createOrderRecord({
        address,
        orderPre,
        prescriptionId,
        roomId,
        existingOrder,
      })

      // 保存并返回
      await saveOrderRecord(nextOrder)
      return toOrderDetail(nextOrder)
    },

    // 根据ID获取订单详情
    getOrderDetail: async (id) => {
      const order = await getOrderRecordById(id)
      if (!order) throw createHttpError(404, '药品订单不存在')
      return toOrderDetail(order)
    },

    // 根据订单ID获取物流信息
    getLogistics: async (id) => {
      const order = await getOrderRecordById(id)
      if (!order) throw createHttpError(404, '药品订单不存在')
      return cloneValue(order.logistics)
    },

    // 订单支付：修改状态为待发货
    payOrder: async ({ orderId, paymentMethod }) => {
      const order = await getOrderRecordById(orderId)
      if (!order) throw createHttpError(404, '药品订单不存在')
      if (order.status !== 10) return toOrderDetail(order)

      const payTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      const nextLogistics = buildPaidLogistics({ orderId: order.id, payTime })
      const nextOrder = {
        ...order,
        status: 11,
        statusValue: '待发货',
        countDown: 0,
        payTime,
        paymentMethod,
        expressInfo: nextLogistics.expressInfo,
        logistics: nextLogistics.logistics,
      }

      await saveOrderRecord(nextOrder)
      return toOrderDetail(nextOrder)
    },

    // 订单发货：修改状态为待收货
    shipOrder: async (id) => {
      const order = await getOrderRecordById(id)
      if (!order) throw createHttpError(404, '药品订单不存在')
      if (order.status !== 11) return toOrderDetail(order)

      const shipTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      const nextLogistics = buildShippedLogistics({ orderId: order.id, shipTime })
      const nextOrder = {
        ...order,
        status: 12,
        statusValue: '待收货',
        expressInfo: nextLogistics.expressInfo,
        logistics: nextLogistics.logistics,
      }

      await saveOrderRecord(nextOrder)
      return toOrderDetail(nextOrder)
    },

    // 确认收货：订单状态改为已完成
    completeOrder: async (id) => {
      const order = await getOrderRecordById(id)
      if (!order) throw createHttpError(404, '药品订单不存在')
      if (order.status === 13) return toOrderDetail(order)

      const completeTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      const nextLogistics = buildCompletedLogistics({ order, completeTime })
      const nextOrder = {
        ...order,
        status: 13,
        statusValue: '已完成',
        expressInfo: nextLogistics.expressInfo,
        logistics: nextLogistics.logistics,
      }

      await saveOrderRecord(nextOrder)
      return toOrderDetail(nextOrder)
    },
  }
}
