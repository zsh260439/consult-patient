import {
  type KnowledgeParams,
  type KnowledgePage,
  type PageParams,
  type DoctorPage,
  type FollowType,
  type TopDep,
  type Image,
  type ConsultOrderPreData,
  type ConsultOrderPreParams,
  type PartialConsult,
  type ConsultOrderItem,
  type ConsultOrderListParams,
  type ConsultOrderPage,
} from '@/types/consult'
import { request } from '@/utils/request'
//知识列表
export const getKnowledgeListAPI = (params: KnowledgeParams) => {
  return request<KnowledgePage>('/patient/home/knowledge', 'GET', params)
}
//医生列表
export const getDoctorPageListAPI = (params: PageParams) => {
  return request<DoctorPage>('/home/page/doc', 'GET', params)
}
//关注操作
export const followOrUnfollowAPI = (type: FollowType = 'doc', id: string) => {
  return request<string>('/like', 'POST', { type, id })
}
//科室操作
export const getAllDepAPI = () => {
  return request<TopDep[]>('/dep/all', 'GET')
}
//上传图片业务
export const uploadImage = (file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return request<Image>('/upload', 'POST', fd)
}
//预支付的api
export const getConsultOrderPreAPI = (params: ConsultOrderPreParams) => {
  return request<ConsultOrderPreData>('/patient/consult/order/pre', 'GET', params)
}
//支付订单的api
export const createConsultOrderAPI = (params: PartialConsult) => {
  return request<{ id: string }>('/patient/consult/order', 'POST', params)
}
//支付开始
export const getConsultOrderPayUrl = (params: {
  paymentMethod: 0 | 1
  orderId: string
  payCallback: string
}) => request<{ payUrl: string }>('/patient/consult/pay', 'POST', params)

export const getConsultOrderDetail = (orderId: string) => {
  return request<ConsultOrderItem>('/patient/consult/order/detail', 'GET', {
    orderId,
  })
}
//删除订单
export const deleteOrderAPI = (id: string) => request(`patient/order/${id}`, 'DELETE')
//取消订单
export const cancelOrderAPI = (id: string) => request(`patient/order/cancel/${id}`, 'PUT')

// 问诊取消继续走线上通用订单接口，保持现有问诊列表和详情页行为不变。
export const cancelConsultOrderAPI = (orderId: string) => {
  return request<string>(`/patient/order/cancel/${orderId}`, 'PUT')
}

// 问诊删除同样沿用线上订单删除接口，避免影响本次药品订单本地化改造。
export const deleteConsultOrderAPI = (orderId: string) => {
  return request<string>(`/patient/order/${orderId}`, 'DELETE')
}

// 问诊订单列表查询继续走线上接口。
export const getConsultOrderList = (params: ConsultOrderListParams) => {
  return request<ConsultOrderPage>('/patient/consult/order/list', 'GET', params)
}
// 查看处方
export const getPrescriptionPicAPI = (id: string) =>
  request<{ url: string }>(`patient/consult/prescription/${id}`)

// 评价问诊订单继续走线上接口。
export const evaluateConsultOrder = (params: {
  docId: string
  orderId: string
  score: number
  content: string
  anonymousFlag: number
}) => {
  return request<string>('/patient/order/evaluate', 'POST', params)
}
