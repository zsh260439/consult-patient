<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getAllDepAPI } from '@/services/consult';
import type { TopDep } from '@/types/consult';
import { useConsultStore } from '@/stores';
const allDep = ref<TopDep[]>([])
const getAllDep = async () => {
    const res = await getAllDepAPI()
    allDep.value = res.data
    console.log(allDep.value);
}
//点击的时候顺便把科室传过去
const consultStore = useConsultStore()
const active = ref(0)
onMounted(() => {
    getAllDep()
})
</script>

<template>
    <div class="consult-dep-page">
        <cp-nav-bar title="选择科室" />
        <div class="wrapper">
            <van-sidebar v-model="active">
                <van-sidebar-item v-for="item in allDep" :key="item.id" :title="item.name" />
            </van-sidebar>
            <div class="sub-dep">
                <router-link to="/consult/illness" v-for="(item) in allDep[active]?.child" :key="item.id"
                    @click="consultStore.setDep(item.id, item.name)">{{ item.name
                    }}</router-link>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.van-sidebar {
    width: 114px;

    &-item {
        padding: 14px;
        color: var(--cp-tag);

        &--select {
            color: var(--cp-main);
            font-weight: normal;

            &::before {
                display: none;
            }
        }
    }
}

.consult-dep-page {
    padding-top: 46px;

    .wrapper {
        height: calc(100vh - 46px);
        overflow: hidden;
        display: flex;

        .sub-dep {
            flex: 1;
            height: 100%;
            overflow-y: auto;

            >a {
                display: block;
                padding: 14px 30px;
                color: var(--cp-dark);
            }
        }
    }
}
</style>
