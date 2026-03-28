import type {
  AddressItem,
  CreateMedicalOrderParams,
  Logistics,
  MedicalOrderPayParams,
  OrderDetail,
  OrderPre,
} from '@/types/order'
import { localRequest, request } from '@/utils/request'

// 药品预支付快照继续走上游接口，保证商品数据和原项目保持一致。
export const getMedicalOrderPre = (params: { prescriptionId: string }) =>
  request<OrderPre>('/patient/medicine/order/pre', 'GET', params)

//！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！//
// 收货地址改走本地接口，彻底绕开坏掉的地址后端。
export const getAddressList = () => localRequest<AddressItem[]>('/patient/order/address')

// 通过处方 ID 回查本地药品订单，避免同一张处方重复下单。
export const getLocalMedicalOrderByPrescription = (prescriptionId: string) =>
  localRequest<OrderDetail | null>(`/patient/medicine/order/prescription/${prescriptionId}`)

// 创建药品订单时把上游商品快照一并传给本地接口，用来沉淀完整订单详情。
export const createMedicalOrder = (data: CreateMedicalOrderParams) =>
  localRequest<{ id: string }>('/patient/medicine/order', 'POST', data)

// 药品支付改走本地模拟支付接口，回跳结果页后继续复用原有组件。
export const getMedicalOrderPayUrl = (data: MedicalOrderPayParams) =>
  localRequest<{ payUrl: string }>('/patient/medicine/pay', 'POST', data)

// 药品订单详情全部走本地接口，后续物流和地图也会基于同一份本地订单数据。
export const getMedicalOrderDetail = (id: string) =>
  localRequest<OrderDetail>(`/patient/medicine/order/detail/${id}`)

export const getMedicalOrderLogistics = (id: string) =>
  localRequest<Logistics>(`/patient/order/${id}/logistics`)

// 发货接口：从待发货状态变为待收货状态。
export const shipMedicalOrder = (id: string) =>
  localRequest<OrderDetail>(`/patient/medicine/order/${id}/ship`, 'PUT')

// 确认收货先补本地闭环，保证详情页底部按钮可正常流转到“已完成”。
export const completeMedicalOrder = (id: string) =>
  localRequest<OrderDetail>(`/patient/medicine/order/${id}/receive`, 'PUT')
