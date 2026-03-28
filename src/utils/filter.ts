import { optionsTime, optionsVisit } from '@/services/constants'
import { IllnessTime } from '@/enums'
//获取患病的时间并展示文字
export const getIllnessTimeText = (time: IllnessTime | undefined) =>
  optionsTime.find((item) => item.value === time)?.label
//获取咨询的类型并展示文字
export const getConsultFlagText = (flag: 0 | 1 | undefined) =>
  optionsVisit.find((item) => item.value === flag)?.label
