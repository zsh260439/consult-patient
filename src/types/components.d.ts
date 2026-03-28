import { type CpRadioBtnProps } from '@/components/CpRadioBtn.vue'
import { type CpPaySheetProps } from '@/components/CpPaySheet.vue'
declare module 'vue' {
  interface GlobalComponents {
    CpRadioBtn: typeof CpRadioBtnProps
    CpPaySheet: typeof CpPaySheetProps
  }
}
