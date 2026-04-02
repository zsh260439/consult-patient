<script setup lang="ts">
import { computed } from 'vue'
import { showConfirmDialog, showSuccessToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import { useOrderDetail } from '@/composables'
import { OrderType } from '@/enums'
import { completeMedicalOrder, shipMedicalOrder } from '@/services/order'
import OrderMedical from './components/OrderMedical.vue'

const route = useRoute()
const router = useRouter()

const orderId = route.params.id as string
const { order, loading } = useOrderDetail(orderId)
const canOpenLogistics = computed(() => order.value?.status === OrderType.MedicineSend)

const title = computed(() => `药品订单详情-${order.value?.statusValue || ''}`)

const continuePay = () => {
  if (!order.value?.prescriptionId) return

  router.push({
    path: '/order/pay',
    query: {
      id: order.value.prescriptionId,
      roomId: order.value.roomId,
    },
  })
}

const goToLogistics = () => {
  if (!order.value?.id || !canOpenLogistics.value) return
  router.push(`/order/logistics/${order.value.id}`)
}

// 发货按钮：从待发货状态变为待收货状态。
const shipOrder = async () => {
  if (!order.value?.id) return

  try {
    await showConfirmDialog({
      title: '确认发货',
      message: '确认发货后，订单会更新为待收货状态。',
    })

    await shipMedicalOrder(order.value.id)
    showSuccessToast('发货成功')
    loading.value = true
  } catch {
    return
  }
}

// 待收货按钮直接打通本地闭环，点击后刷新当前详情页状态。
const confirmReceive = async () => {
  if (!order.value?.id) return

  try {
    await showConfirmDialog({
      title: '确认收货',
      message: '确认已收到药品后，订单会更新为已完成。',
    })

    await completeMedicalOrder(order.value.id)
    showSuccessToast('确认收货成功')
    loading.value = true
  } catch {
    return
  }
}
</script>

<template>
  <div class="order-detail-page">
    <cp-nav-bar :title="title" />

    <div class="order-head">
      <div v-if="
        order?.status === OrderType.MedicineCancel ||
        order?.status === OrderType.MedicinePay ||
        order?.status === OrderType.MedicineSend
      " class="address" :class="{ clickable: canOpenLogistics }" @click="goToLogistics">
        <p class="area">
          <van-icon name="location" />
          <span>{{ [order?.addressInfo?.province, order?.addressInfo?.city, order?.addressInfo?.county].join('')
            }}</span>
        </p>
        <p class="detail">{{ order?.addressInfo?.addressDetail }}</p>
        <p>
          {{ order?.addressInfo?.receiver }}
          {{ order?.addressInfo?.mobile?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') }}
        </p>
        <van-icon v-if="canOpenLogistics" name="arrow" class="arrow" />
      </div>

      <div v-else class="card" @click="$router.push(`/order/logistics/${order?.id}`)">
        <div class="logistics">
          <p>{{ order?.expressInfo?.content }}</p>
          <p>{{ order?.expressInfo?.time }}</p>
        </div>
        <van-icon name="arrow" />
      </div>
    </div>

    <order-medical :medicines="order?.medicines || []" />

    <div class="order-detail">
      <van-cell-group>
        <van-cell title="药品金额" :value="`￥${order?.payment?.toFixed(2) || '0.00'}`" />
        <van-cell title="运费" :value="`￥${order?.expressFee?.toFixed(2) || '0.00'}`" />
        <van-cell title="优惠券" :value="`-￥${order?.couponDeduction?.toFixed(2) || '0.00'}`" />
        <van-cell title="实付款" :value="`￥${order?.actualPayment?.toFixed(2) || '0.00'}`" class="price" />
        <van-cell title="订单编号" :value="order?.orderNo" />
        <van-cell title="创建时间" :value="order?.createTime" />

        <template v-if="
          order?.status === OrderType.MedicineSend ||
          order?.status === OrderType.MedicineTake ||
          order?.status === OrderType.MedicineComplete
        ">
          <van-cell title="支付时间" :value="order?.payTime" />
          <van-cell title="支付方式" :value="order?.paymentMethod === 1 ? '支付宝' : '微信支付'" />
        </template>
      </van-cell-group>
    </div>

    <van-action-bar v-if="order?.status === OrderType.MedicineCancel">
      <van-action-bar-button type="primary" text="返回首页" to="/" />
    </van-action-bar>

    <van-action-bar v-if="order?.status === OrderType.MedicineTake">
      <van-action-bar-button type="primary" text="确认收货" @click="confirmReceive" />
    </van-action-bar>

    <van-action-bar v-if="order?.status === OrderType.MedicineSend">
      <van-action-bar-button type="primary" text="发货" @click="shipOrder" />
    </van-action-bar>

    <van-action-bar v-if="order?.status === OrderType.MedicinePay">
      <p class="price">
        需要支付：
        <span>￥{{ order?.actualPayment?.toFixed(2) }}</span>
      </p>
      <van-action-bar-button type="primary" text="继续支付" @click="continuePay" />
    </van-action-bar>

    <van-action-bar v-if="order?.status === OrderType.MedicineComplete">
      <van-action-bar-button type="primary" text="查看物流" :to="`/order/logistics/${order?.id}`" />
    </van-action-bar>
  </div>
</template>

<style lang="scss" scoped>
.order-detail-page {
  padding-top: 46px;
  padding-bottom: 65px;
}

.address {
  padding: 15px;
  background-color: #fff;
  font-size: 13px;
  position: relative;
  box-shadow: 0 0 22px 0 rgb(229 229 229 / 50%);
  border-radius: 8px;

  &.clickable {
    cursor: pointer;
    padding-right: 36px;
  }

  .area {
    color: var(--cp-tag);
    margin-bottom: 5px;

    .van-icon-location {
      color: #ff7702;
      font-size: 14px;
    }
  }

  .detail {
    font-size: 17px;
    margin-bottom: 5px;
  }

  .arrow {
    position: absolute;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--cp-tip);
  }
}

.order-head {
  position: relative;
  padding: 15px;

  &::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    width: 100%;
    height: 80px;
    background: linear-gradient(180deg, rgb(44 181 165 / 0%), rgb(44 181 165 / 20%));
    border-bottom-left-radius: 150px 20px;
    border-bottom-right-radius: 150px 20px;
  }

  .card {
    height: 74px;
    background-color: #fff;
    border-radius: 8px;
    position: relative;
    display: flex;
    align-items: center;
    padding: 0 15px;
    box-shadow: 0 0 22px 0 rgb(229 229 229 / 50%);

    .logistics {
      flex: 1;

      p {
        &:first-child {
          color: var(--cp-primary);
        }

        &:last-child {
          color: var(--cp-tag);
          font-size: 13px;
          margin-top: 5px;
        }
      }
    }

    .van-icon {
      color: var(--cp-tip);
    }
  }
}

:deep(.van-cell) {
  .van-cell__title {
    font-size: 14px;
    flex: none;
    width: 100px;
  }

  .van-cell__value {
    font-size: 14px;
  }

  &.price {
    .van-cell__value {
      font-size: 18px;
      color: var(--cp-price);
    }
  }
}

.van-action-bar {
  padding: 0 10px;
  box-shadow: 0 0 2px rgb(0 0 0 / 10%);

  .price {
    padding: 0 10px;

    >span {
      font-size: 18px;
      color: var(--cp-price);
    }
  }
}
</style>
