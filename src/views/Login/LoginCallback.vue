<script setup lang="ts">
//告诉eslint不要检查QC
/*global QC*/
import { onMounted, ref } from 'vue'
import { loginByQQAPI } from '@/services/user'
import { mobileRules, codeRules } from '@/utils/rulers'
import { useMobileCode } from '@/composables'
import { bindMobileAPI } from '@/services/user'
import { useUserStore } from '@/stores'
import { User } from '@/types/user'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'
const router = useRouter()
const openId = ref('')
const isNeedBind = ref(false)
onMounted(() => {
    if (QC.Login.check()) {
        QC.Login.getMe((id) => {
            openId.value = id
            // QQ，登录
            loginByQQAPI(id)
                .then((res) => {
                    // 登录成功
                    loginSuccess(res)

                })
                .catch(() => {
                    // 登录失败
                    isNeedBind.value = true
                })
        })
    }
})
const mobile = ref('')
const code = ref('')
const { onSend, time } = useMobileCode(mobile, 'bindMobile')
const store = useUserStore()
const loginSuccess = (res: { data: User }) => {
    // 登录成功，保存用户信息
    store.setUser(res.data)
    //跳转首页
    router.replace(store.returnUrl || '/user')
    // 清空returnUrl
    store.setRetuenUrl('')
    showToast('登录成功')
}
//绑定
const bind = async () => {
    const res = await bindMobileAPI({ mobile: mobile.value, code: code.value, openId: openId.value })
    console.log('xxxxxxxxxxxxxxxxxxxxxxxxxx', res)
    //执行成功逻辑
    loginSuccess(res)
}
</script>

<template>
    <div class="login-page" v-if="isNeedBind">
        <cp-nav-bar></cp-nav-bar>
        <div class="login-head">
            <h3>手机绑定</h3>
        </div>
        <van-form autocomplete="off" ref="form">
            <van-field v-model="mobile" :rules="mobileRules" name="mobile" placeholder="请输入手机号"></van-field>
            <van-field v-model="code" :rules="codeRules" name="code" placeholder="请输入验证码">
                <template #button>
                    <span style="cursor: pointer;" class="btn-send" @click="onSend" :class="{ active: time > 0 }">{{
                        time
                            > 0 ?
                            `重新发送(${time}秒)`
                            :
                            '发送验证码'
                    }}</span>
                </template>
            </van-field>
            <div class="cp-cell">
                <van-button @click="bind" style="margin-top: 50px" block round type="primary" native-type="submit">
                    立即绑定
                </van-button>
            </div>
        </van-form>
    </div>
</template>

<style lang="scss" scoped>
@import '../../styles/login.scss';
</style>
