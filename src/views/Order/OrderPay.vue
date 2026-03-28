<script setup lang="ts">
import type { AddressItem, OrderDetail, OrderPre } from '@/types/order'
import { OrderType } from '@/enums'
import {
  createMedicalOrder,
  getAddressList,
  getLocalMedicalOrderByPrescription,
  getMedicalOrderPre,
} from '@/services/order'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import OrderMedical from './components/OrderMedical.vue'

const route = useRoute()
const router = useRouter()

// 支付页中的 id 固定表示处方 ID，roomId 只负责把支付完成后的“返回诊室”串回来。
const prescriptionId = computed(() => route.query.id as string)
const roomId = computed(() => route.query.roomId as string | undefined)

const orderPre = ref<OrderPre>()
const address = ref<AddressItem>()
const localOrder = ref<OrderDetail | null>(null)
const agree = ref(false)
const orderId = ref('')
const show = ref(false)
const loading = ref(false)

const areaText = computed(() =>
  [address.value?.province, address.value?.city, address.value?.county].filter(Boolean).join(''),
)

const pickAddress = (addressList: AddressItem[], orderDetail?: OrderDetail | null) => {
  if (orderDetail?.addressInfo?.id) {
    const matchedAddress = addressList.find((item) => item.id === orderDetail.addressInfo.id)
    if (matchedAddress) return matchedAddress
    return {
      ...orderDetail.addressInfo,
      isDefault: 0,
    }
  }
  return addressList.find((item) => item.isDefault === 1) || addressList[0]
}

const loadPageData = async () => {
  if (!prescriptionId.value) {
    showToast('处方信息不存在')
    return
  }

  const [orderPreRes, addressRes, localOrderRes] = await Promise.all([
    getMedicalOrderPre({
      prescriptionId: prescriptionId.value,
    }),
    getAddressList(),
    getLocalMedicalOrderByPrescription(prescriptionId.value),
  ])

  orderPre.value = orderPreRes.data
  localOrder.value = localOrderRes.data

  if (localOrder.value && localOrder.value.status !== OrderType.MedicinePay) {
    router.replace(`/order/${localOrder.value.id}`)
    return
  }

  orderId.value = localOrder.value?.id || ''
  if (addressRes.data.length) {
    address.value = pickAddress(addressRes.data, localOrder.value)
  }
}

const onSubmit = async () => {
  if (!agree.value) return showToast('请先同意支付协议')
  if (!address.value) return showToast('请选择收货地址')
  if (!orderPre.value) return showToast('处方商品不存在')

  try {
    loading.value = true

    // 首次提交创建本地订单；重复进入同一处方时直接复用已创建的未支付订单。
    if (!orderId.value) {
      const res = await createMedicalOrder({
        prescriptionId: orderPre.value.id,
        addressId: address.value.id,
        roomId: roomId.value,
        orderPre: orderPre.value,
      })
      orderId.value = res.data.id
    }

    show.value = true
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPageData()
})
</script>

<template>
  <div v-if="orderPre" class="order-pay-page">
    <cp-nav-bar title="药品支付" />
    <div class="order-address">
      <p class="area">
        <van-icon name="location" />
        <span>{{ areaText }}</span>
      </p>
      <p class="detail">{{ address?.addressDetail || '' }}</p>
      <p>
        {{ address?.receiver || '' }}
        {{ address?.mobile?.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') || '' }}
      </p>
    </div>

    <order-medical :medicines="orderPre.medicines" />

    <div class="order-detail">
      <van-cell-group>
        <van-cell title="药品金额" :value="`￥${orderPre.payment.toFixed(2)}`" />
        <van-cell title="运费" :value="`￥${orderPre.expressFee.toFixed(2)}`" />
        <van-cell title="优惠券" :value="`-￥${orderPre.couponDeduction.toFixed(2)}`" />
        <van-cell title="实付款" :value="`￥${orderPre.actualPayment.toFixed(2)}`" class="price" />
      </van-cell-group>
    </div>

    <div class="order-tip">
      <p class="tip">
        由于药品的特殊性，如非错发、漏发药品的情况，药品一经发出，不得退换，请核对药品信息无误后下单。
      </p>
      <van-checkbox v-model="agree">我已同意<a href="javascript:;">支付协议</a></van-checkbox>
    </div>

    <van-submit-bar
      button-text="立即支付"
      button-type="primary"
      text-align="left"
      :price="orderPre.actualPayment * 100"
      :loading="loading"
      @click="onSubmit"
    />

    <cp-pay-sheet
      v-model:show="show"
      biz-type="medicine"
      pay-call-back="/order/pay/result"
      :order-id="orderId"
      :actual-payment="orderPre.actualPayment"
    />
  </div>

  <div v-else class="order-pay-page">
    <cp-nav-bar title="药品支付" />
    <van-skeleton title avatar row="2" style="margin-top: 15px" />
    <van-skeleton title row="4" style="margin-top: 50px" />
    <van-skeleton title row="4" style="margin-top: 50px" />
  </div>
</template>

<style lang="scss" scoped>
:deep(.van-nav-bar) {
  background-color: var(--cp-primary);

  .van-nav-bar__arrow,
  .van-nav-bar__title {
    color: #fff;
  }
}

:deep(.van-cell) {
  .van-cell__title {
    font-size: 16px;
  }

  .van-cell__value {
    font-size: 16px;
  }

  &.price {
    .van-cell__value {
      font-size: 18px;
      color: var(--cp-price);
    }
  }
}

:deep(.van-submit-bar) {
  box-shadow: 0 0 2px rgb(0 0 0 / 10%);

  .van-button {
    width: 200px;
  }
}

.order-pay-page {
  padding: 46px 0 65px;
}

.order-address {
  padding: 15px 15px 0;
  background-color: #fff;
  font-size: 13px;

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

  &::after {
    content: '';
    display: block;
    height: 12px;
    background-color: var(--cp-bg);
    margin: 15px -15px 0;
  }
}

.order-tip {
  padding: 0 15px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 10px;

  .tip {
    width: 100%;
    margin-bottom: 30px;
    font-size: 12px;
    color: var(--cp-tag);

    &::before {
      content: '*';
      color: var(--cp-price);
      font-size: 14px;
    }
  }

  .van-checkbox {
    a {
      color: var(--cp-primary);
    }
  }
}
</style>
