import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '@/types/user'

export const useUserStore = defineStore(
  'cp-user',
  () => {
    //存储用户的信息
    const user = ref<User>()
    //编辑用户信息
    const setUser = (u: User) => {
      user.value = u
    }
    //删除用户信息
    const delUser = () => {
      user.value = undefined
    }
    //回跳的地址
    const returnUrl = ref('')
    const setRetuenUrl = (url: string) => {
      returnUrl.value = url
    }
    return {
      user,
      setUser,
      delUser,
      returnUrl,
      setRetuenUrl,
    }
  },
  {
    persist: true,
  },
)
