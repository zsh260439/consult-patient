import axios, { type AxiosError, type AxiosInstance, type Method } from 'axios'
import router from '@/router'
import { useUserStore } from '@/stores'
import { showToast } from 'vant'

// 线上接口继续负责问诊与药品预支付快照。
export const baseURL = 'https://consult-api.itheima.net/'

// 本地接口负责地址、药品订单、支付结果和物流链路。
export const localBaseURL =
  import.meta.env.VITE_LOCAL_API_BASE_URL || 'http://127.0.0.1:3001/local-api'

type Data<T> = {
  code: number
  message: string
  data: T
}

type SubmitData = object | FormData

const createHttpInstance = (instanceBaseURL: string, attachToken = true) => {
  const httpInstance = axios.create({
    baseURL: instanceBaseURL,
    timeout: 40000,
  })

  httpInstance.interceptors.request.use(
    (config) => {
      if (attachToken) {
        const store = useUserStore()
        if (store.user?.token) {
          config.headers.Authorization = `Bearer ${store.user.token}`
        }
      }
      return config
    },
    (error) => Promise.reject(error),
  )

  httpInstance.interceptors.response.use(
    (res) => {
      if (res.data.code !== 10000) {
        showToast(res.data.message || '业务处理失败')
        return Promise.reject(res.data)
      }
      return res.data
    },
    (error: AxiosError) => {
      if (attachToken && error.response?.status === 401) {
        const userStore = useUserStore()
        userStore.delUser()
        router.push({
          path: '/login',
          query: {
            returnUrl: router.currentRoute.value.fullPath,
          },
        })
      }
      return Promise.reject(error)
    },
  )
  return httpInstance
}

const httpInstance = createHttpInstance(baseURL)
const localHttpInstance = createHttpInstance(localBaseURL, false)

const baseRequest = <T>(
  http: AxiosInstance,
  url: string,
  method: Method = 'GET',
  submitData?: SubmitData,
) => {
  return http.request<any, Data<T>>({
    url,
    method,
    [method.toUpperCase() === 'GET' ? 'params' : 'data']: submitData,
  })
}

export const request = <T>(url: string, method: Method = 'GET', submitData?: SubmitData) =>
  baseRequest<T>(httpInstance, url, method, submitData)

export const localRequest = <T>(url: string, method: Method = 'GET', submitData?: SubmitData) =>
  baseRequest<T>(localHttpInstance, url, method, submitData)

export default httpInstance
