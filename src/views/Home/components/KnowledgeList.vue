<script setup lang="ts">
import { ref } from 'vue'
import KnowledgeCard from './KnowledgeCard.vue'
import { getKnowledgeListAPI } from '@/services/consult'
import { type KnowledgeParams, type KnowledgePage, type KnowledgeType } from '@/types/consult'
//接受其他组件传来的参数
const props = defineProps<{
    type: KnowledgeType,
}>()
//传递给api的参数
const params = ref<KnowledgeParams>({
    type: props.type,
    current: 1,
    pageSize: 5
})
const list = ref<KnowledgePage>()
const loading = ref(false)
const finished = ref(false)
const onLoad = async () => {
    const res = await getKnowledgeListAPI(params.value)
    list.value = list.value
        ? { ...list.value, rows: [...list.value.rows, ...res.data.rows] }
        : res.data
    if (params.value.current >= list.value.pageTotal) {
        finished.value = true
    } else {
        params.value.current++
    }
    loading.value = false
}
</script>

<template>
    <div class="knowledge-list">
        <van-list v-model:loading="loading" finished-text="没有更多了" @load="onLoad" :finished="finished">
            <knowledge-card v-for="i in list?.rows" :key="i.id" :item="i"></knowledge-card>
        </van-list>
    </div>
</template>