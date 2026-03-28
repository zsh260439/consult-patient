<script setup lang="ts">
import { EvaluateDoc } from '@/types/room';
import { showToast } from 'vant';
import { ref, computed } from 'vue';
import { inject } from 'vue'
import type { Ref } from 'vue'
import type { ConsultOrderItem } from '@/types/consult'
import { evaluateConsultOrder } from '@/services/consult';
defineProps<{ evaluateDoc?: EvaluateDoc }>()
//获取问诊数据 consult也要是响应式的
const consult = inject<Ref<ConsultOrderItem>>('consult')
//评价表单的数据收集
const score = ref(0)
//评价
const content = ref('')
//是否命名
const anonymousFlag = ref(false)
//控制按钮的颜色
const disabled = computed(() => !score.value || !content.value)
//完成评价
const completeEva = inject<(score: number) => void>('completeEva')
//提交表单
const onSubmit = async () => {
    if (!score.value) return showToast('请选择评价等级')
    if (!content.value) return showToast('请输入评价内容')
    if (!consult?.value) return showToast('请先获取问诊数据')
    if (!consult?.value?.docInfo?.id) return showToast('请先获取问诊数据')
    await evaluateConsultOrder({
        docId: consult?.value?.docInfo?.id,
        orderId: consult?.value?.id,
        score: score.value,
        content: content.value,
        anonymousFlag: anonymousFlag.value ? 1 : 0
    })
    //当评价成功后,调用completeEva函数,将评价等级传递给父组件
    completeEva?.(score.value)
    showToast('评价成功')
}
</script>

<template>
    <div class="evaluate-card" v-if="evaluateDoc">
        <p class="title">医生服务评价</p>
        <p class="desc">我们会更加努力提升服务质量</p>
        <van-rate :modelValue="evaluateDoc.score" size="7vw" gutter="3vw" color="#FADB14" void-icon="star"
            void-color="rgba(0,0,0,0.04)" />
    </div>
    <div class="evaluate-card" v-else>
        <p class="title">感谢您的评价</p>
        <p class="desc">本次在线问诊服务您还满意吗？</p>
        <van-rate size="7vw" gutter="3vw" color="#FADB14" void-icon="star" void-color="rgba(0,0,0,0.04)"
            v-model="score" />
        <van-field type="textarea" maxlength="150" show-word-limit rows="3" placeholder="请描述您对医生的评价或是在医生看诊过程中遇到的问题"
            v-model="content"></van-field>
        <div class="footer">
            <van-checkbox v-model="anonymousFlag">匿名评价</van-checkbox>
            <van-button type="primary" size="small" round :class="{ disabled }" @click="onSubmit"> 提交评价 </van-button>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.evaluate-card {
    width: 100%;
    background-color: #fff;
    border-radius: 8px;
    overflow: hidden;
    text-align: center;
    padding: 15px;

    .title {
        font-size: 15px;
        margin-bottom: 5px;
    }

    .desc {
        font-size: 12px;
        margin-bottom: 15px;
        color: var(--cp-tip);
    }

    .van-field {
        background-color: var(--cp-bg);
        margin: 15px 0;
        border-radius: 8px;
    }

    .footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        box-sizing: border-box;

        :deep() {
            .van-checkbox {
                .van-icon {
                    font-size: 12px;
                }

                &__label {
                    font-size: 12px;
                    color: var(--cp-tip);
                }

                height: 16px;
            }

            .van-button {
                padding: 0 16px;

                &.disabled {
                    opacity: 1;
                    background: #fafafa;
                    color: #d9dbde;
                    border: #fafafa;
                }
            }
        }
    }
}
</style>
