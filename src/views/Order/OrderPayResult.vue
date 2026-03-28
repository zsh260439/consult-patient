<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useOrderDetail } from '@/composables'
import { OrderType } from '@/enums'

const route = useRoute()

// 支付结果页继续走 query.id，因为本地模拟支付回跳时会把订单 ID 挂到查询参数里。
const { order } = useOrderDetail(route.query.id as string)

const roomPath = computed(() => (order.value?.roomId ? `/room?orderId=${order.value.roomId}` : '/'))
</script>

<template>
  <div class="order-pay-result-page">
    <cp-nav-bar title="药品支付结果" />

    <div v-if="order?.status === OrderType.MedicinePay" class="result">
      <van-icon name="clear" />
      <p class="price">￥{{ order?.actualPayment?.toFixed(2) }}</p>
      <p class="status">支付失败</p>
      <p class="tip">订单支付失败，可返回订单继续支付，如有疑问请联系平台客服。</p>
    </div>

    <div v-else class="result">
      <van-icon name="checked" />
      <p class="price">￥{{ order?.actualPayment?.toFixed(2) }}</p>
      <p class="status">支付成功</p>
      <p class="tip">订单支付成功，药房已经收到支付结果，后续可在订单详情页查看物流进度。</p>
    </div>

    <div class="btn">
      <van-button type="primary" :to="`/order/${order?.id}`">查看订单</van-button>
      <van-button :to="roomPath">返回诊室</van-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.order-pay-result-page {
  padding-top: 46px;

  .result {
    display: flex;
    flex-direction: column;
    align-items: center;

    .van-icon {
      font-size: 75px;
      margin-top: 60px;
    }

    .van-icon-clear {
      color: var(--cp-price);
    }

    .van-icon-checked {
      color: var(--cp-primary);
    }

    .price {
      font-size: 22px;
      margin-top: 10px;
    }

    .status {
      color: var(--cp-text3);
    }

    .tip {
      color: var(--cp-tip);
      width: 240px;
      text-align: center;
      margin-top: 20px;
    }
  }

  .btn {
    margin-top: 60px;
    display: flex;
    justify-content: center;

    .van-button--primary {
      margin-right: 20px;
    }
  }
}
</style>
