import { IllnessTime } from '@/enums'
import { test, expect } from 'vitest'
import { getIllnessTimeText } from '@/utils/filter'
import { getConsultFlagText } from '@/utils/filter'
//测试getIllnessTimeText函数
test('测试getIllnessTimeText函数', () => {
  //测试
  const text = getIllnessTimeText(IllnessTime.Month)
  expect(text).toBe('一月内')

  //测试
  const text2 = getIllnessTimeText(IllnessTime.week)
  expect(text2).toBe('一周内')
})

//测试getConsultFlagText函数
test('测试getConsultFlagText函数', () => {
  //测试
  const text = getConsultFlagText(0)
  expect(text).toBe('没就诊过')
})
