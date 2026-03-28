// src/stores/modules/consult.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ConsultIllness, PartialConsult } from '@/types/consult.d'
import { IllnessType, type ConsultType } from '@/enums'

export const useConsultStore = defineStore(
  'cp-consult',
  () => {
    // 记录问诊的信息
    const consult = ref<PartialConsult>({})
    // 记录科室名称（用于显示，不传递给API）
    const depName = ref<string>()

    // 记录问诊的类型
    const setType = (type: ConsultType) => (consult.value.type = type)
    // 设置急速问诊类型
    const setIllnessType = (type: IllnessType) => {
      consult.value.illnessType = type
    }
    // 设置科室
    const setDep = (id: string, name: string) => {
      consult.value.depId = id
      depName.value = name // 单独存储科室名称
    }
    // 设置病情类型
    const setIllness = (Illness: ConsultIllness) => {
      consult.value.illnessDesc = Illness.illnessDesc
      consult.value.illnessTime = Illness.illnessTime
      consult.value.consultFlag = Illness.consultFlag
      consult.value.pictures = Illness.pictures
    }
    // 记录患者的id
    const setPatient = (id: string) => (consult.value.patientId = id)
    // 记录优惠券
    const setCoupon = (id: string) => (consult.value.couponId = id)
    //清理数据
    const clear = () => {
      consult.value = {}
      depName.value = ''
    }
    return {
      consult,
      depName, // 导出科室名称
      setType,
      setIllnessType,
      setDep,
      setIllness,
      setPatient,
      setCoupon,
      clear,
    }
  },
  {
    persist: true,
  },
)
