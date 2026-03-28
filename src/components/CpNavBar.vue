<template>
    <div class="cp-nav-bar">
        <van-nav-bar fixed left-arrow :title="title" :right-text="rightText" @click-right="onClickRight"
            @click-left="onClickLeft"></van-nav-bar>
    </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
//通过props来实现标题和右侧文字的设置
const props = defineProps<{ title?: string, rightText?: string, back?: () => void }>()
const emit = defineEmits<{ (e: 'click-right'): void }>()
const router = useRouter()
const onClickRight = () => {
    emit('click-right')
}
const onClickLeft = () => {
    if (props.back) {
        //调用传入的back函数
        return props.back()
    }
    if (history.state?.back) {
        router.back()
    } else {
        router.push('/login')
    }
}
</script>
<style scoped lang="scss">
:deep() {
    .van-nav-bar {
        &__arrow {
            color: var(--cp-text1);
            font-size: 18px;
        }

        &__title {
            font-size: 15px;
        }
    }
}
</style>
