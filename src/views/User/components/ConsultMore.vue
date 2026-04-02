<template>
    <div class="consult-more">
        <van-popover v-model:show="showPopover" :actions="actions" @select="onSelect" placement="top-start">
            <template #reference>
                更多
            </template>
        </van-popover>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
const props = defineProps<{ disabled?: boolean }>()
const showPopover = ref(false)
const actions = computed(() => [
    { text: '查看处方', disabled: props.disabled },
    { text: '删除订单' }
])
//传到父组件
const emit = defineEmits<{ (e: 'on-delete'): void, (e: 'on-preview'): void }>()
//选中事件处理
const onSelect = (action: { text: string }, i: number) => {
    if (i === 1) {
        emit('on-delete')
    }
    if (action.text === '查看处方') {
        emit('on-preview')
    }
}
</script>

<style lang="scss" scoped>
.consult-more {
    color: var(--cp-tag);
    flex: 1;
    font-size: 13px;
}
</style>
