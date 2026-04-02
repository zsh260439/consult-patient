<script setup lang="ts">
import { OrderType } from '@/enums';
import type { ConsultOrderItem } from '@/types/consult'
import { useDeleteOrder } from '@/composables'
import { useCancelOrder } from '@/composables'
import { useShowPrescription } from '@/composables'
import ConsultMore from './ConsultMore.vue';
//取消订单
const { loading, cancelConsultOrder } = useCancelOrder()
const props = defineProps<{ item: ConsultOrderItem }>()
//查看处方
const { onShowPrescription } = useShowPrescription()
//删除订单
//这里的emit是用来向父组件传递事件的
const emit = defineEmits<{ (e: 'on-delete', id: string): void }>()
const { loading: deleteLoading, deleteConsultOrder } = useDeleteOrder(() => {
    emit('on-delete', props?.item?.id)
})
</script>

<template>
    <div class="consult-item">
        <div class="head van-hairline--bottom">
            <i class="iconfont icon-yisheng1" style="font-size: 20px;color: var(--cp-primary);"></i>
            <p>{{ item.docInfo?.name || '暂无医生接诊' }}</p>
            <span
                :class="{ 'orange': item.status === OrderType.ConsultPay, 'green': item.status === OrderType.ConsultChat }">{{
                    item.statusValue }}</span>
        </div>
        <div class="body" @click="$router.push(`/user/consult/${item.id}`)">
            <div class="body-row">
                <div class="body-label">病情描述</div>
                <div class="body-value">{{ item.illnessDesc }}</div>
            </div>
            <div class="body-row">
                <div class="body-label">价格</div>
                <div class="body-value">¥ {{ item.payment.toFixed(2) }}</div>
            </div>
            <div class="body-row">
                <div class="body-label">创建时间</div>
                <div class="body-value tip">{{ item.createTime }}</div>
            </div>
        </div>
        <div class="foot" v-if="item.status === OrderType.ConsultPay">
            <van-button class="gray" plain size="small" round :loading="loading"
                @click="cancelConsultOrder(item)">取消问诊</van-button>
            <van-button type="primary" plain size="small" round :to="`/user/consult/${item.id}`">去支付</van-button>
        </div>
        <div class="foot" v-if="item.status === OrderType.ConsultWait">
            <van-button :loading="loading" @click="cancelConsultOrder(item)" class="gray" plain size="small"
                round>取消问诊</van-button>
            <van-button type="primary" plain size="small" round :to="`/room?orderId=${item.id}`">继续沟通</van-button>
        </div>
        <div class="foot" v-if="item.status === OrderType.ConsultChat">
            <van-button v-if="item.prescriptionId" class="gray" plain size="small" round
                @click="onShowPrescription(item.id)">查看处方</van-button>
            <van-button type="primary" plain size="small" round :to="`/room?orderId=${item.id}`">继续沟通</van-button>
        </div>
        <div class="foot" v-if="item.status === OrderType.ConsultComplete">
            <ConsultMore :disabled="!item.prescriptionId" @on-preview="onShowPrescription(item.id)"
                @on-delete="deleteConsultOrder(item)"></ConsultMore>
            <van-button :to="`/room?orderId=${item.id}`" class="gray" plain size="small" round>问诊记录</van-button>
            <van-button v-if="item.evaluateId" class="gray" plain size="small" round>查看评价</van-button>
            <van-button type="primary" plain size="small" round v-else>写评价</van-button>
        </div>
        <div class="foot" v-if="item.status === OrderType.ConsultCancel">
            <van-button :loading="deleteLoading" class="gray" plain size="small" round
                @click="deleteConsultOrder(item)">删除订单</van-button>
            <van-button type="primary" plain size="small" round :to="`/`">咨询其他医生</van-button>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.consult-item {
    border-radius: 4px;
    box-shadow: 0px 0px 22px 0px rgba(245, 245, 245, 0.1);
    background-color: #fff;
    margin-bottom: 10px;

    .head {
        display: flex;
        align-items: center;
        height: 50px;
        padding: 0 15px;

        .img {
            width: 20px;
            height: 20px;
        }

        >p {
            flex: 1;
            font-size: 15px;
            padding-left: 10px;
        }

        >span {
            color: var(--cp-tag);

            &.orange {
                color: #f2994a;
            }

            &.green {
                color: var(--cp-primary);
            }
        }
    }

    .body {
        padding: 15px 15px 8px 15px;

        .body-row {
            display: flex;
            margin-bottom: 7px;
        }

        .body-label {
            width: 62px;
            font-size: 13px;
            color: var(--cp-tip);
        }

        .body-value {
            width: 250px;

            &.tip {
                color: var(--cp-tip);
            }
        }
    }

    .foot {
        padding: 0 15px 15px 15px;
        display: flex;
        justify-content: flex-end;
        align-items: center;

        .van-button {
            margin-left: 10px;
            padding: 0 16px;

            &.gray {
                color: var(--cp-text3);
                background-color: var(--cp-bg);
            }
        }

        .more {
            color: var(--cp-tag);
            flex: 1;
            font-size: 13px;
        }
    }
}
</style>
