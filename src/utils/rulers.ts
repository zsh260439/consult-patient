//提供校验规则
export const mobileRules = [
  {
    required: true,
    message: '请输入手机号',
  },
  {
    pattern: /^1[3-9]\d{9}$/,
    message: '请输入正确的手机号',
  },
]
// 密码校验规则
export const passwordRules = [
  {
    required: true,
    message: '请输入密码',
  },
  {
    pattern: /^\w{8,24}$/,
    message: '密码长度必须在8到24个字符之间',
  },
]
// 短信验证码校验规则
export const codeRules = [
  {
    required: true,
    message: '请输入短信验证码',
  },
  {
    pattern: /^\d{6}$/,
    message: '请输入正确的短信验证码',
  },
]
//姓名的校验
export const userNameRules = [
  {
    required: true,
    message: '请输入姓名',
  },
  {
    pattern: /^[\u4e00-\u9fa5]+$/,
    message: '请输入只能包含中文的姓名',
  },
]
//身份证号码的校验
export const idCardRules = [
  { required: true, message: '请输入身份证号码' },
  {
    pattern: /^[1-9]\d{5}(?:18|19|20)\d{2}(?:0[1-9]|10|11|12)(?:0[1-9]|[1-2]\d|30|31)\d{3}[\dXx]$/,
    message: '请输入正确的身份证号码',
  },
]
