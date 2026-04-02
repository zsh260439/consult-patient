<script setup lang="ts">
import dayjs from 'dayjs'
import { showImagePreview, showToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import { MsgType, OrderType, PrescriptionStatus } from '@/enums'
import { useShowPrescription } from '@/composables'
import { getLocalMedicalOrderByPrescription } from '@/services/order'
import { useUserStore } from '@/stores'
import type { Image } from '@/types/consult'
import type { Message, Prescription } from '@/types/room'
import { getConsultFlagText, getIllnessTimeText } from '@/utils/filter'
import EvaluateCard from '@/views/Room/components/EvaluateCard.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formatTime = (time: string) => dayjs(time).format('HH:mm')

defineProps<{
  item: Message
}>()

const onPreviewImage = (images?: Image[]) => {
  if (images?.length) {
    showImagePreview(images.map((item) => item.url))
    return
  }
  showToast('暂无图片')
}

const { onShowPrescription } = useShowPrescription()

// 处方购买优先回查本地订单，避免同一张处方重复创建药品订单。
const buy = async (pre?: Prescription) => {
  if (!pre) return
  if (pre.status === PrescriptionStatus.Invalid) return showToast('处方已失效')

  const roomOrderId = route.query.orderId as string | undefined
  const localOrderRes = await getLocalMedicalOrderByPrescription(pre.id)
  const localOrder = localOrderRes.data

  if (localOrder) {
    if (localOrder.status === OrderType.MedicinePay) {
      return router.push({
        path: '/order/pay',
        query: {
          id: pre.id,
          roomId: roomOrderId,
        },
      })
    }
    return router.push(`/order/${localOrder.id}`)
  }

  router.push({
    path: '/order/pay',
    query: {
      id: pre.id,
      roomId: roomOrderId,
    },
  })
}
</script>

<template>
  <div v-if="item.msgType === MsgType.CardPat" class="msg msg-illness">
    <div class="patient van-hairline--bottom">
      <p>
        {{ item.msg.consultRecord?.patientInfo.name }}
        {{ item.msg.consultRecord?.patientInfo.genderValue }}
        {{ item.msg.consultRecord?.patientInfo.age }}
      </p>
      <p v-if="item.msg.consultRecord">
        {{ getIllnessTimeText(item.msg.consultRecord.illnessTime) }} |
        {{ getConsultFlagText(item.msg.consultRecord.consultFlag) }}
      </p>
    </div>
    <van-row>
      <van-col span="6">病情描述</van-col>
      <van-col span="18">{{ item.msg.consultRecord?.illnessDesc }}</van-col>
      <van-col span="6"></van-col>
      <van-col span="18" @click="onPreviewImage(item.msg.consultRecord?.pictures)">点击查看</van-col>
    </van-row>
  </div>

  <div v-if="item.msgType === MsgType.Notify" class="msg msg-tip">
    <div class="content">
      <span>{{ item.msg.content }}</span>
    </div>
  </div>

  <div v-if="item.msgType === MsgType.NotifyTip" class="msg msg-tip">
    <div class="content">
      <span class="green">温馨提示：</span>
      <span>{{ item.msg.content }}</span>
    </div>
  </div>

  <div v-if="item.msgType === MsgType.NotifyCancel" class="msg msg-tip msg-tip-cancel">
    <div class="content">
      <span>{{ item.msg.content }}</span>
    </div>
  </div>

  <div v-if="item.msgType === MsgType.MsgText && item.from === userStore.user?.id" class="msg msg-to">
    <div class="content">
      <div class="time">{{ formatTime(item.createTime) }}</div>
      <div class="pao">{{ item.msg.content }}</div>
    </div>
    <van-image :src="item.fromAvatar" />
  </div>

  <div v-if="item.msgType === MsgType.MsgImage && item.from === userStore.user?.id" class="msg msg-to">
    <div class="content">
      <div class="time">{{ formatTime(item.createTime) }}</div>
      <van-image fit="contain" :src="item.msg.picture?.url" />
    </div>
    <van-image fit="contain" :src="item.fromAvatar" />
  </div>

  <div v-if="item.msgType === MsgType.MsgText && item.from !== userStore.user?.id" class="msg msg-from">
    <van-image :src="item.fromAvatar" />
    <div class="content">
      <div class="time">{{ formatTime(item.createTime) }}</div>
      <div class="pao">{{ item.msg.content }}</div>
    </div>
  </div>

  <div v-if="item.msgType === MsgType.MsgImage && item.from !== userStore.user?.id" class="msg msg-from">
    <van-image :src="item.fromAvatar" />
    <div class="content">
      <div class="time">{{ formatTime(item.createTime) }}</div>
      <van-image fit="contain" :src="item.msg.picture?.url" />
    </div>
  </div>

  <div v-if="item.msgType === MsgType.CardPre" class="msg msg-recipe">
    <div class="content">
      <div class="head van-hairline--bottom">
        <div class="head-tit">
          <h3>电子处方</h3>
          <p @click="onShowPrescription(item.msg.prescription?.id)">
            原始处方
            <van-icon name="arrow" />
          </p>
        </div>
        <p>
          {{ item.msg.prescription?.name }}
          {{ item.msg.prescription?.gender }}
          {{ item.msg.prescription?.age }}岁
          {{ item.msg.prescription?.diagnosis }}
        </p>
        <p>开方时间：{{ formatTime(item.createTime) }}</p>
      </div>

      <div class="body">
        <div v-for="medicine in item.msg.prescription?.medicines" :key="medicine.id" class="body-item">
          <div class="durg">
            <p>{{ medicine.name }} {{ medicine.specs }}</p>
            <p>{{ medicine.usageDosag }}</p>
          </div>
          <div class="num">x{{ medicine.quantity }}</div>
        </div>
      </div>

      <div class="foot">
        <span @click="buy(item.msg.prescription)">购买药品</span>
      </div>
    </div>
  </div>

  <div
    v-if="item.msgType === MsgType.CardEva || item.msgType === MsgType.CardEvaForm"
    class="msg msg-comment"
  >
    <EvaluateCard :evaluate-doc="item.msg.evaluateDoc" />
  </div>
</template>

<style lang="scss" scoped>
@import '../../../styles/room.scss';
</style>
