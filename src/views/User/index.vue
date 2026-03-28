<script setup lang="ts">
import { getUserInfoAPI } from '@/services/user'
import type { UserInfo } from '@/types/user'
import { showConfirmDialog } from 'vant'
import { onMounted, ref } from 'vue'
import { useUserStore } from '@/stores'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
const userInfo = ref<UserInfo>()
const userStore = useUserStore()
const router = useRouter()
const tools = [
    {
        label: '我的问诊', path: '/user/consult', icon: 'wodewenzhen'
    }, {
        label: '我的处方', path: '/user/prescription', icon: 'wodechufang'
    }, {
        label: '家庭档案', path: '/user/patient', icon: 'jiatingdangan'
    },
    {
        label: '地址管理', path: '/', icon: 'dizhiguanli'
    },
    {
        label: '我的评价', path: '/', icon: 'wodepingjia'
    },
    {
        label: '官方客服', path: '/', icon: 'guanfangkefu'
    },
    {
        label: '设置', path: '/', icon: 'shezhi'
    }
]
const getUserInfo = async () => {
    const res = await getUserInfoAPI()
    userInfo.value = res.data
    console.log(res.data);
}
const onLogout = async () => {
    await showConfirmDialog({
        title: '温馨提示',
        message: '确认退出登录吗？',
    })
    //点击确认会执行到这步代码 取消什么也不执行
    userStore.delUser()
    router.push('/login')
    showToast('退出登录成功！')
}
onMounted(() => {
    getUserInfo()
})
</script>

<template>
    <div class="user-page">
        <div class="user-page-head">
            <div class="top">
                <van-image round fit="cover" :src="`${userInfo?.avatar}`" />
                <div class="name">
                    <p> {{ userInfo?.account }}</p>
                    <p><van-icon name="edit" /></p>
                </div>
            </div>
            <van-row>
                <van-col span="6">
                    <p> {{ userInfo?.collectionNumber }}</p>
                    <p>收藏</p>
                </van-col>
                <van-col span="6">
                    <p>{{ userInfo?.likeNumber }}</p>
                    <p>关注</p>
                </van-col>
                <van-col span="6">
                    <p>{{ userInfo?.score }}</p>
                    <p>积分</p>
                </van-col>
                <van-col span="6">
                    <p>{{ userInfo?.couponNumber }}</p>
                    <p>优惠券</p>
                </van-col>
            </van-row>
        </div>
        <div class="user-page-order">
            <div class="head">
                <h3>药品订单</h3>
                <router-link to="/order">全部订单 <van-icon name="arrow" style="font-size: 15px;" /></router-link>
            </div>
            <van-row>
                <van-col span="6">
                    <i class="iconfont icon-daifukuan"></i>
                    <p>待付款</p>
                    <van-badge></van-badge>
                </van-col>
                <van-col span="6">
                    <i class="iconfont icon-daifahuo"></i>
                    <p>待发货</p>
                    <span class="icon-show-right" v-show="Number(userInfo?.orderInfo?.shippedNumber) > 0">{{
                        Number(userInfo?.orderInfo?.shippedNumber) > 99 ? '99+' : userInfo?.orderInfo?.shippedNumber
                    }}</span>
                </van-col>
                <van-col span="6">
                    <i class="iconfont icon-daishouhuo"></i>
                    <p>待收货</p>
                    <span class="icon-show-right" v-show="Number(userInfo?.orderInfo?.receivedNumber) > 0">{{
                        Number(userInfo?.orderInfo?.receivedNumber) > 99 ? '99+' : userInfo?.orderInfo?.receivedNumber
                    }}</span>
                </van-col>
                <van-col span="6">
                    <i class="iconfont icon-yiwancheng"></i>
                    <p>已完成</p>
                    <span class="icon-show-right" v-show="Number(userInfo?.orderInfo?.finishedNumber) > 0">{{
                        Number(userInfo?.orderInfo?.finishedNumber) > 99 ? '99+' : userInfo?.orderInfo?.finishedNumber
                    }}</span>
                </van-col>
            </van-row>
        </div>
        <!--快捷工具-->
        <div class="user-page-group">
            <h3>快捷工具</h3>
            <van-cell v-for="item in tools" :key="item.label" :to="item.path" is-link :border="false">
                {{ item.label }}
                <template #icon>
                    <i :class="`iconfont icon-${item.icon}`"></i>
                </template>
            </van-cell>
        </div>
        <!--退出登录-->
        <a href="javascript:void(0)" class="logout" @click="onLogout">退出登录</a>
    </div>
</template>

<style lang="scss" scoped>
.user-page-group {
    i {
        font-size: 17px;
        //图标中部渲染颜色 只渲染一点颜色
        color: var(--cp-primary);
    }
}

:deep(.van-cell__value) {
    padding-left: 5px;
    font-size: 14px;
    text-align: left;
}

.user-page {
    background-color: var(--cp-bg);
    min-height: calc(100vh - 50px);
    padding: 0 15px 65px;

    // 头部
    &-head {
        height: 200px;
        background: linear-gradient(180deg, rgba(44, 181, 165, 0.46), rgba(44, 181, 165, 0));
        margin: 0 -15px;
        padding: 0 15px;

        .top {
            display: flex;
            padding-top: 50px;
            align-items: center;

            .van-image {
                width: 70px;
                height: 70px;
            }

            .name {
                padding-left: 10px;

                p {
                    &:first-child {
                        font-size: 18px;
                        font-weight: 500;
                    }

                    &:last-child {
                        margin-top: 10px;
                        color: var(--cp-primary);
                        font-size: 16px;
                    }
                }
            }
        }

        .van-row {
            margin: 0 -15px;
            padding-top: 15px;

            p {
                text-align: center;

                &:first-child {
                    font-size: 18px;
                    font-weight: 500;
                }

                &:last-child {
                    color: var(--cp-dark);
                    font-size: 12px;
                    padding-top: 4px;
                }
            }
        }
    }

    // 订单
    &-order {
        background-color: #fff;
        border-radius: 8px;
        margin-bottom: 15px;
        padding-bottom: 15px;

        .head {
            display: flex;
            justify-content: space-between;
            line-height: 50px;
            padding: 0 15px;

            a {
                color: var(--cp-tip);
            }
        }

        .van-col {
            text-align: center;
            position: relative;

            .cp-icon {
                font-size: 28px;
            }

            p {
                font-size: 12px;
                padding-top: 4px;
            }
        }
    }

    // 分组
    &-group {
        background-color: #fff;
        border-radius: 8px;
        overflow: hidden;

        h3 {
            padding-left: 16px;
            line-height: 44px;
        }

        .van-cell {
            align-items: center;
        }

        .cp-icon {
            font-size: 17px;
            margin-right: 10px;
        }
    }

    .logout {
        display: block;
        margin: 20px auto;
        width: 100px;
        text-align: center;
        color: var(--cp-price);
    }
}

.van-col {
    i {
        font-size: 28px;
    }
}

.icon-show-right {
    position: absolute;
    top: -5px;
    right: 10px;
    background: var(--cp-price);
    color: white;
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 10px;
    line-height: 1;
}
</style>
