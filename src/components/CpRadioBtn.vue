<script setup lang="ts">
//接收父组件传递过来的options，是作为配置组件，用于渲染选项卡，不用在这里处理这个信息了，直接渲染即可，modelValue是当前选中的值，因为v-model默认是modelValue，所以这里直接使用modelValue即可
defineProps<{ options: { label: string, value: number | string }[], modelValue?: number | string }>()
//子组件 点击事件写在子组件 写完之后通知父组件更新，defineEmit是定义点击事件的类型，然后后面写的是传入到父组件的参数，这里传的是点击的值，我的操作是在子组件内部，点击事件触发后，通知父组件更新modelValue
defineEmits<{ (e: 'update:modelValue', value: number | string): void }>() 
</script>

<template>
    <div class="cp-radio-btn">
        <a class="item" href="javascript:;" v-for="item in options" :key="item.value"
            :class="{ active: item.value === modelValue }" @click="$emit('update:modelValue', item.value)">{{ item.label
            }}</a>
    </div>
</template>

<style lang="scss" scoped>
.cp-radio-btn {
    display: flex;
    flex-wrap: wrap;

    .item {
        height: 32px;
        min-width: 60px;
        line-height: 30px;
        padding: 0 14px;
        text-align: center;
        border: 1px solid var(--cp-bg);
        background-color: var(--cp-bg);
        margin-right: 10px;
        box-sizing: border-box;
        color: var(--cp-text2);
        margin-bottom: 10px;
        border-radius: 4px;
        transition: all 0.3s;

        &.active {
            border-color: var(--cp-primary);
            background-color: var(--cp-plain);
        }
    }
}
</style>
