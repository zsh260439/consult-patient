<script setup lang="ts">
import ConsultItem from '@/views/User/components/Consultitem.vue'
import { ConsultType } from '@/enums';
import { ConsultOrderListParams } from '@/types/consult';
import { ref } from 'vue'
import { getConsultOrderList } from '@/services/consult'
import type { ConsultOrderItem } from '@/types/consult'
const props = defineProps<{
    type: ConsultType
}>()
const params = ref<ConsultOrderListParams>({
    type: props.type,
    current: 1,
    pageSize: 5
})
//加载更多
const loading = ref(false)
const finished = ref(false)
const list = ref<ConsultOrderItem[]>([])
const onLoad = async () => {
    const res = await getConsultOrderList(params.value)
    list.value.push(...res.data.rows)
    if (params.value.current < res.data.pageTotal) {
        params.value.current++
    } else {
        finished.value = true
    }
    loading.value = false
}
//删除订单
const onDelete = (id: string) => {
    list.value = list.value.filter((item) => item.id !== id)
    //如果删除订单后没有数据了
    if (list.value.length === 0) {
        onLoad()
    }
}
</script>

<template>
    <div class="consult-list">
        <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
            <consult-item v-for="i in list" :key="i.id" :item="i" @on-delete="onDelete" />
        </van-list>

    </div>
</template>

<style lang="scss" scoped>
.consult-list {
    padding: 10px 15px;
}
</style>
