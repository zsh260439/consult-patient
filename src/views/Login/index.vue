<script setup lang="ts">
import { ref } from 'vue'
import { mobileRules, passwordRules, codeRules } from '@/utils/rulers'
import { showToast } from 'vant'
import { loginByPasswordAPI } from '@/services/user'
import { useUserStore } from '@/stores'
import { useRouter, useRoute } from 'vue-router'
import { loginByMobileAPI } from '@/services/user'
import { useMobileCode } from '@/composables'
const mobile = ref('')
const password = ref('')
const checked = ref(false)
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const isPass = ref(true)
const eyeIconClose = ref(true)
const code = ref('')
//发送短信验证码
const { onSend, time } = useMobileCode(mobile, 'login')
//校验发送的验证码或密码
const onSubmit = async () => {
    if (checked.value === false) {
        return showToast('请先同意用户协议及隐私条款')
    } else {
        const res = isPass.value ? await loginByPasswordAPI(mobile.value, password.value) : await loginByMobileAPI(mobile.value, code.value)
        userStore.setUser(res.data)
        showToast('登录成功')
        router.replace(route.query.returnUrl as string || '/user')
    }
}
//http%3A%2F%2Fconsult-patients.itheima.net%2Flogin%2Fcallback
const url = 'https://graph.qq.com/oauth2.0/authorize?client_id=102015968&response_type=token&scope=all&redirect_uri=' + encodeURIComponent(import.meta.env.VITE_APP_CALLBACK + '/login/callback')
</script>

<template>
    <div class="login-page">
        <cp-nav-bar right-text="注册" @click-right="$router.push('/register')"></cp-nav-bar>
        <!-- 头部 -->
        <div class="login-head">
            <h3>{{ isPass ? '密码登录' : '短信验证码登录' }}</h3>
            <a href="javascript:;">
                <span @click="isPass = !isPass">{{ isPass ? '短信验证码登录' : '密码登录' }}</span>
                <van-icon name="arrow"></van-icon>
            </a>
        </div>
        <!-- 表单 -->
        <van-form autocomplete="off" @submit="onSubmit" ref="form">
            <van-field name="mobile" v-model="mobile" placeholder="请输入手机号" type="tel" :rules="mobileRules
                "></van-field>
            <van-field placeholder="请输入密码" :type="`${eyeIconClose ? 'password' : 'text'}`" v-model="password"
                :rules="passwordRules" v-if="isPass">
                <template #button>
                    <i :class="`iconfont ${eyeIconClose ? 'icon-eye-close' : 'icon-eye'}`"
                        @click="eyeIconClose = !eyeIconClose"></i>
                </template>
            </van-field>
            <van-field placeholder="请输入短信验证码" type="number" v-model="code" :rules="codeRules" v-else>
                <template #button>
                    <span class="btn-send" @click="onSend" :class="{ active: time > 0 }">{{ time > 0 ? `重新发送(${time}秒)`
                        :
                        '发送验证码'
                    }}</span>
                </template>
            </van-field>
            <div class="cp-cell">
                <van-checkbox v-model="checked">
                    <span>我已同意</span>
                    <a href="javascript:;">用户协议</a>
                    <span>及</span>
                    <a href="javascript:;">隐私条款</a>
                </van-checkbox>
            </div>
            <div class="cp-cell">
                <van-button native-type="submit" block round type="primary">登 录</van-button>
            </div>
            <div class="cp-cell">
                <a href="javascript:;">忘记密码？</a>
            </div>
        </van-form>
        <!-- 底部 -->
        <div class="login-other">
            <van-divider>第三方登录</van-divider>
            <a class="icon" @click="userStore.setRetuenUrl(route.query.returnUrl as string || '/user')" :href=url>
                <img src="@/assets/qq.svg" alt="" />
            </a>

        </div>
    </div>
</template>

<style lang="scss" scoped>
@import '../../styles/login.scss';
</style>
