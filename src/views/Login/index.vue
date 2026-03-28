<script setup lang="ts">
import { ref } from 'vue'
import { mobileRules, passwordRules, codeRules } from '@/utils/rulers'
import { type FormInstance, showToast } from 'vant'
import { loginByPasswordAPI, sendMobileCodeAPI } from '@/services/user'
import { useUserStore } from '@/stores'
import { useRouter, useRoute } from 'vue-router'
import { onMounted } from 'vue'
import { loginByMobileAPI } from '@/services/user'
const mobile = ref('')
const password = ref('')
const checked = ref(false)
const router = useRouter()
const route = useRoute()
const isPass = ref(true)
const code = ref('')
const time = ref(0)
const form = ref<FormInstance>()
const eyeIconClose = ref(true)
const onSend = async () => {
    if (checked.value === false) return showToast('请先同意用户协议及隐私条款')
    if (time.value > 0) return
    await form.value?.validate('mobile')
    await sendMobileCodeAPI(mobile.value, 'login').then(() => {
        showToast('短信验证码发送成功')
        if (time.value) clearInterval(time.value)
        time.value = 60
        //每隔一秒time--
        setInterval(() => {
            time.value--
            if (time.value <= 0) {
                clearInterval(time.value)
            }
        }, 1000)
    }).catch(() => {
        showToast('短信验证码发送失败')
    })
}
//校验发送的验证码或密码
const onSubmit = async () => {
    if (checked.value === false) {
        return showToast('请先同意用户协议及隐私条款')
    } else {
        const res = isPass.value ? await loginByPasswordAPI(mobile.value, password.value) : await loginByMobileAPI(mobile.value, code.value)
        const userStore = useUserStore()
        userStore.setUser(res.data)
        showToast('登录成功')
        router.replace(route.query.returnUrl as string || '/user')
    }
}
onMounted(() => {
    //清除定时器
    clearInterval(time.value)
    // 登录页返回时，清空手机号和密码
    mobile.value = ''
    password.value = ''
})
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
            <a class="icon"
                href="https://graph.qq.com/oauth2.0/show?which=Login&display=pc&client_id=101941968&response_type=token&scope=all&redirect_uri=http%3A%2F%2Ferabbit.itheima.net%2F%23%2Flogin%2Fcallback">
                <img src="@/assets/qq.svg" alt="" />
            </a>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.login {
    &-page {
        padding-top: 46px;
    }

    &-head {
        display: flex;
        padding: 30px 30px 50px;
        justify-content: space-between;
        align-items: flex-end;
        line-height: 1;

        h3 {
            font-weight: normal;
            font-size: 24px;
        }

        a {
            font-size: 15px;
        }
    }

    &-other {
        margin-top: 60px;
        padding: 0 30px;

        .icon {
            display: flex;
            justify-content: center;

            img {
                width: 36px;
                height: 36px;
                padding: 4px;
            }
        }
    }
}

.van-form {
    padding: 0 14px;

    .cp-cell {
        height: 52px;
        line-height: 24px;
        padding: 14px 16px;
        box-sizing: border-box;
        display: flex;
        align-items: center;

        .van-checkbox {
            a {
                color: var(--cp-primary);
                padding: 0 5px;
            }
        }
    }

    .btn-send {
        color: var(--cp-primary);

        &.active {
            color: rgba(22, 194, 163, 0.5);
        }
    }
}
</style>
