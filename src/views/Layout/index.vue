<script setup lang="ts">
import { useRoute } from 'vue-router'
import { getUnreadMessageCountAPI } from '@/services/user'
import { ref, onMounted } from 'vue'

const count = ref<number>()
const route = useRoute()
onMounted(async () => {
    const res = await getUnreadMessageCountAPI()
    count.value = res.data
})
</script>

<template>
    <div>
        <!-- 二级路由出口 -->
        <router-view></router-view>
        <!-- 导航栏 -->
        <van-tabbar route v-if="!route.meta.hiddenTabBar">
            <van-tabbar-item class="iconfont icon-shouye1" to="/home">首页</van-tabbar-item>
            <van-tabbar-item class="iconfont icon-jiankangbaike" to="/article">健康百科</van-tabbar-item>
            <van-tabbar-item class="iconfont icon-xiaoxitongzhi" to="/notify"
                :badge="count || ''">消息通知</van-tabbar-item>
            <van-tabbar-item class="iconfont icon-wode" to="/user">我的</van-tabbar-item>
        </van-tabbar>
    </div>
</template>

<style lang="scss">
/* 找到你的 van-tabbar-item 里的 badge 元素 */
.van-tabbar-item .van-badge {
    top: -10px !important;
    /* 垂直位置 */
}
</style>
