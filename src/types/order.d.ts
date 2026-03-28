import type { ExpressStatus, OrderType } from '@/enums'
import type { Medical } from './room'

export type OrderPre = {
  /** 处方 ID */
  id: string
  /** 优惠券 ID */
  couponId: string
  /** 积分抵扣 */
  pointDeduction: number
  /** 优惠券抵扣 */
  couponDeduction: number
  /** 药品金额 */
  payment: number
  /** 运费 */
  expressFee: number
  /** 实付款 */
  actualPayment: number
  /** 药品清单 */
  medicines: Medical[]
}
//!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!//
// 本地药品订单创建参数：把上游商品快照和本地地址一起沉淀成完整订单。
export type CreateMedicalOrderParams = {
  prescriptionId: string
  addressId: string
  roomId?: string
  orderPre: OrderPre
}

// 本地模拟支付参数：沿用现有支付抽屉组件，只切换到本地支付接口。
export type MedicalOrderPayParams = {
  orderId: string
  paymentMethod: 0 | 1
  payCallback: string
}
//!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!//
export type AddressItem = {
  /** 地址 ID */
  id: string
  /** 联系方式 */
  mobile: string
  /** 收货人 */
  receiver: string
  /** 省 */
  province: string
  /** 市 */
  city: string
  /** 区 */
  county: string
  /** 详细地址 */
  addressDetail: string
  /** 是否默认地址 */
  isDefault: 0 | 1
}

type Address = Omit<AddressItem, 'isDefault'>

export type OrderDetail = {
  /** 药品订单 ID */
  id: string
  /** 药品订单编号 */
  orderNo: string
  /** 订单类型 */
  type: number
  /** 创建时间 */
  createTime: string
  /** 处方 ID */
  prescriptionId: string
  /** 订单状态 */
  status: OrderType
  /** 订单状态文案 */
  statusValue: string
  /** 药品清单 */
  medicines: Medical[]
  /** 支付倒计时 */
  countDown: number
  /** 收货地址 */
  addressInfo: Address
  /** 最新物流信息 */
  expressInfo: {
    content: string
    time: string
  }
  /** 支付时间 */
  payTime: string
  /** 支付方式 */
  paymentMethod?: 0 | 1
  /** 药品金额 */
  payment: number
  /** 积分抵扣 */
  pointDeduction: number
  /** 优惠券抵扣 */
  couponDeduction: number
  /** 运费 */
  expressFee: number
  /** 实付款 */
  actualPayment: number
  /** 问诊室订单 ID */
  roomId: string
}

export type Express = {
  /** 物流节点 ID */
  id: string
  /** 物流内容 */
  content: string
  /** 创建时间 */
  createTime: string
  /** 物流状态 */
  status: ExpressStatus
  /** 状态文案 */
  statusValue: string
}

export type Location = {
  /** 经度 */
  longitude: string
  /** 纬度 */
  latitude: string
}

export type Logistics = {
  /** 预计送达时间 */
  estimatedTime: string
  /** 物流公司名称 */
  name: string
  /** 物流编号 */
  awbNo: string
  /** 最新物流状态 */
  status: ExpressStatus
  /** 最新物流状态文案 */
  statusValue: string
  /** 物流信息数组 */
  list: Express[]
  /** 轨迹点数组 */
  logisticsInfo: Location[]
  /** 当前运输位置 */
  currentLocationInfo: Location
}
