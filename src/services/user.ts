import { request } from '@/utils/request'
import type { User, CodeType, UserInfo, PatientList, Patient } from '@/types/user'

//密码登录
export const loginByPasswordAPI = (mobile: string, password: string) => {
  return request<User>('/login/password', 'POST', {
    mobile,
    password,
  })
}
//发送短信验证码
export const sendMobileCodeAPI = (mobile: string, type: CodeType) => {
  return request('code', 'GET', {
    mobile,
    type,
  })
}
//短信登录
export const loginByMobileAPI = (mobile: string, code: string) => {
  return request<User>('/login', 'POST', {
    mobile,
    code,
  })
}
//获取用户信息
export const getUserInfoAPI = () => {
  return request<UserInfo>('/patient/myUser', 'GET')
}
//获取患者列表
export const getPatientListAPI = () => {
  return request<PatientList>('/patient/mylist', 'GET')
}
//患者表单的提交
export const submitPatientAPI = (patient: Patient) => {
  return request<Patient>('/patient/add', 'POST', patient)
}
//患者表单编辑合并
export const editPatientAPI = (patient: Patient) => {
  return request<Patient>('/patient/update', 'PUT', patient)
}
//删除患者
export const deletePatientAPI = (id: string) => {
  return request<Patient>(`/patient/del/${id}`, 'DELETE')
}
//患者详情
export const getPatientDetailAPI = (id: string) => {
  return request<Patient>(`/patient/info/${id}`, 'GET')
}
//自己的未读消息
export const getUnreadMessageCountAPI = () => {
  return request<number>('/patient/message/unRead/all', 'GET')
}
//三方登录
export const loginByQQAPI = (openId: string) =>
  request<User>('login/thirdparty', 'POST', {
    openId,
    source: 'qq',
  })
//绑定手机号
export const bindMobileAPI = (data: { mobile: string; code: string; openId: string }) => {
  return request<User>('/login/binding', 'POST', data)
}
