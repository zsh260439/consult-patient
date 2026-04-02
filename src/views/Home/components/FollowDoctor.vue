<script setup lang="ts">
import DoctorCard from './DoctorCard.vue';
import { useWindowSize } from '@vueuse/core';
import { getDoctorPageListAPI } from '@/services/consult'
import { ref, onMounted } from 'vue'
import type { DoctorPage } from '@/types/consult'
import type { PageParams } from '@/types/consult';
//实时宽度
const { width } = useWindowSize();
const params = ref<PageParams>({
    current: 1,
    pageSize: 5
})
const doctorPageList = ref<DoctorPage>()
//获取医生列表
const getDoctorList = async () => {
    const res = await getDoctorPageListAPI(params.value)
    doctorPageList.value = res.data
}
onMounted(() => {
    getDoctorList()
})
</script>

<template>
    <div class="follow-doctor">
        <div class="head">
            <p>推荐关注</p>
            <a href="javascript:;"> 查看更多<i class="van-icon van-icon-arrow" /></a>
        </div>
        <div class="body">
            <!-- swipe 组件 -->
            <van-swipe :width="(150 / 375) * width" :showIndicators="false" :loop="false">
                <van-swipe-item v-for="item in doctorPageList?.rows" :key="item.id">
                    <doctor-card type="doc" :item="item"></doctor-card>
                </van-swipe-item>
            </van-swipe>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.follow-doctor {
    background-color: var(--cp-bg);
    height: 250px;

    .head {
        display: flex;
        justify-content: space-between;
        height: 45px;
        align-items: center;
        padding: 0 15px;
        font-size: 13px;

        >a {
            color: var(--cp-tip);
        }
    }

    .body {
        width: 100%;
        overflow: hidden;
    }
}
</style>
