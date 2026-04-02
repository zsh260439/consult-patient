<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getMedicalOrderLogistics } from '@/services/order'
import type { Logistics } from '@/types/order'

const route = useRoute()
const logistics = ref<Logistics>()

const loadLogistics = async () => {
  const res = await getMedicalOrderLogistics(route.params.id as string)
  logistics.value = res.data
}

// 先用轨迹点做一个轻量级自定义轨迹占位，后续接地图 SDK 时直接复用这份 coordinates 数据。
const trackPoints = computed(() => logistics.value?.logisticsInfo || [])

onMounted(() => {
  loadLogistics()
})
</script>

<template>
  <div class="order-logistics-page">
    <div id="map">
      <div class="title">
        <van-icon name="arrow-left" @click="$router.back()" />
        <span>{{ logistics?.statusValue || '物流详情' }}</span>
        <van-icon name="service" />
      </div>

      <div v-if="trackPoints.length" class="track">
        <span
          v-for="(point, index) in trackPoints"
          :key="`${point.longitude}-${point.latitude}`"
          :class="{ active: index === trackPoints.length - 1 }"
        ></span>
      </div>

      <div v-if="logistics" class="current">
        <p class="status">订单{{ logistics.statusValue }}，预计 {{ logistics.estimatedTime }} 送达</p>
        <p class="predict">
          <span>{{ logistics.name }}</span>
          <span>{{ logistics.awbNo }}</span>
        </p>
      </div>
    </div>

    <div v-if="logistics" class="logistics">
      <p class="title">物流详情</p>
      <van-steps direction="vertical" :active="0">
        <van-step v-for="item in logistics.list" :key="item.id">
          <p class="status">{{ item.statusValue }}</p>
          <p class="content">{{ item.content }}</p>
          <p class="time">{{ item.createTime }}</p>
        </van-step>
      </van-steps>
    </div>

    <div v-else class="skeleton">
      <van-skeleton title :row="5" style="margin: 16px" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.order-logistics-page {
  --van-step-icon-size: 18px;
  --van-step-circle-size: 10px;
}

#map {
  height: 450px;
  background: linear-gradient(180deg, #f5fbfa 0%, #ecf7f5 100%);
  overflow: hidden;
  position: relative;

  .title {
    background-color: #fff;
    height: 46px;
    width: 355px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    padding: 0 15px;
    font-size: 16px;
    position: absolute;
    left: 10px;
    top: 10px;
    box-sizing: border-box;
    box-shadow: 0 0 22px 0 rgb(229 229 229 / 50%);
    z-index: 2;

    > span {
      flex: 1;
      text-align: center;
    }

    .van-icon {
      font-size: 18px;
      color: #666;

      &:last-child {
        color: var(--cp-primary);
      }
    }
  }

  .track {
    position: absolute;
    left: 36px;
    right: 36px;
    top: 120px;
    height: 120px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    &::before {
      content: '';
      position: absolute;
      left: 10px;
      right: 10px;
      height: 4px;
      background: linear-gradient(90deg, #bfece4 0%, var(--cp-primary) 100%);
      border-radius: 999px;
    }

    span {
      position: relative;
      z-index: 1;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background-color: #9fded3;
      box-shadow: 0 0 0 6px rgb(44 181 165 / 12%);

      &.active {
        background-color: var(--cp-primary);
        transform: scale(1.1);
      }
    }
  }

  .current {
    width: 355px;
    min-height: 80px;
    box-sizing: border-box;
    padding: 15px;
    position: absolute;
    left: 10px;
    bottom: 10px;
    background-color: #fff;
    border-radius: 4px;
    box-shadow: 0 0 22px 0 rgb(229 229 229 / 50%);
    z-index: 2;

    .status {
      font-size: 15px;
      line-height: 26px;
    }

    .predict {
      color: var(--cp-tip);
      font-size: 13px;
      margin-top: 5px;

      > span {
        padding-right: 10px;
      }
    }
  }
}

.logistics {
  padding: 0 10px 20px;

  .title {
    font-size: 16px;
    padding: 15px 5px 5px;
  }

  .van-steps {
    :deep(.van-step) {
      &::after {
        display: none;
      }
    }

    .status {
      font-size: 15px;
      color: var(--cp-text3);
      margin-bottom: 4px;
    }

    .content {
      font-size: 13px;
      color: var(--cp-tip);
      margin-bottom: 4px;
    }

    .time {
      font-size: 13px;
      color: var(--cp-tag);
    }
  }
}
</style>
