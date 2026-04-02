<script setup lang="ts">
import type { ConsultOrderPreData, ConsultOrderPreParams } from '@/types/consult';
import { onMounted, ref } from 'vue';
import type { Patient } from '@/types/user';
import { createConsultOrderAPI, getConsultOrderPreAPI } from '@/services/consult';
import { getPatientDetailAPI } from '@/services/user';
import { useConsultStore } from '@/stores';
import { showConfirmDialog, showDialog, showToast } from 'vant';
import CpNavBar from '@/components/CpNavBar.vue';
import { onBeforeRouteLeave } from 'vue-router';
import { useRouter } from 'vue-router';
import type { PartialConsult } from '@/types/consult';
const router = useRouter()
const consultStore = useConsultStore()
const params: ConsultOrderPreParams = {
    type: consultStore.consult.type,
    illnessType: consultStore.consult.illnessType
}
const payList = ref<ConsultOrderPreData>()
const patientList = ref<Patient>()
const agree = ref(false)
//生成订单
const show = ref(false)
const loading = ref(false)
const orderId = ref('')
const submit = async () => {
    if (agree.value === false) {
        showToast('请勾选用户协议')
        return
    }
    loading.value = true
    // 过滤掉不需要的字段，只传递API需要的字段
    const orderParams = {
        ...consultStore.consult
    }
    // 删除不需要的字段
    delete orderParams.depName
    //生成订单的请求
    const res = await createConsultOrderAPI(orderParams)
    loading.value = false
    consultStore.clear()
    orderId.value = res.data.id
    show.value = true
}
//取出对象所有key
type Key = keyof PartialConsult
onMounted(async () => {
    //首先全局检查一下是否存在患者的信息
    const validKeys: Key[] = ['type', 'consultFlag', 'depId', 'illnessDesc', 'illnessTime', 'patientId', 'illnessType']
    if (!consultStore.consult.patientId) {
        showToast('请选择患者!')
        return
    }
    const valid = validKeys.every((key) => consultStore.consult[key] != undefined)
    if (!valid) {
        return showDialog({
            title: '温馨提示',
            message: '问诊信息不完整请重新填写, 如有未支付的问诊订单可在问诊记录中重新支付',
            closeOnPopstate: false
        }).then(() => {
            router.push('/')
        })
    }
    //获取病人信息
    const res1 = await getPatientDetailAPI(consultStore.consult.patientId)
    //获取订单的信息
    const res2 = await getConsultOrderPreAPI(params)
    payList.value = res2.data
    patientList.value = res1.data
    //记录优惠券id
    consultStore.setCoupon(res2.data.couponId)
})
//用户引导
onBeforeRouteLeave(() => {
    if (orderId.value) {
        return false
    }
})

const onClose = () => {
    return showConfirmDialog({
        title: '温馨提示',
        message: '取消支付将无法获得医生回复,医生接诊名额有限,是否确认关闭?',
        cancelButtonText: '狠心离开',
        confirmButtonText: '继续支付'
    }).then(() => {
        return false
    }).catch(() => {
        orderId.value = ''
        router.push('/user/consult')
        return true
    })
}

</script>

<template>
    <div class="consult-pay-page" v-if="payList && patientList">
        <cp-nav-bar title="支付" />
        <div class="pay-info">
            <p class="tit">图文问诊{{ payList.payment }}元</p>
            <i class="img iconfont icon-yisheng1" />
            <p class="desc">
                <span>极速问诊</span>
                <span>自动分配医生</span>
            </p>
        </div>
        <van-cell-group>
            <van-cell title="优惠券" :value="`-¥ ${payList.couponDeduction}`" />
            <van-cell title="积分抵扣" :value="`-¥${payList.pointDeduction}`" />
            <van-cell title="实付款" :value="`¥${payList.actualPayment}`" class="pay-price" />
        </van-cell-group>
        <div class="pay-space"></div>
        <van-cell-group>
            <van-cell title="患者信息"
                :value="`${patientList.name} | ${patientList.gender}|${patientList.age}岁`"></van-cell>
            <van-cell title="病情描述" :label="consultStore.consult.illnessDesc"></van-cell>
        </van-cell-group>
        <div class="pay-schema">
            <van-checkbox v-model="agree">我已同意 <span class="text">支付协议</span></van-checkbox>
        </div>
        <van-submit-bar button-type="primary" :price="payList.actualPayment * 100" button-text="立即支付" text-align="left"
            @click="submit" :loading="loading" />
    </div>
    <div class="consult-pay-page" v-else>
        <cp-nav-bar title="支付"></cp-nav-bar>
        <van-skeleton title :row="10" style="margin-top: 18px;"></van-skeleton>
    </div>
    <!--支付抽屉-->
    <cp-pay-sheet v-model:show="show" :order-id="orderId" :actual-payment="payList?.actualPayment" @on-close="onClose"
        pay-call-back="/room" />
</template>

<style lang="scss" scoped>
.consult-pay-page {
    padding: 46px 0 50px 0;
}

.pay-info {
    display: flex;
    padding: 15px;
    flex-wrap: wrap;
    align-items: center;

    .tit {
        width: 100%;
        font-size: 16px;
        margin-bottom: 10px;
    }

    .img {
        font-size: 50px;
        color: var(--cp-primary);
    }

    .desc {
        flex: 1;

        >span {
            display: block;
            color: var(--cp-tag);

            &:first-child {
                font-size: 16px;
                color: var(--cp-text2);
            }
        }
    }
}

.pay-price {
    ::v-deep() {
        .vam-cell__title {
            font-size: 16px;
        }

        .van-cell__value {
            font-size: 16px;
            color: var(--cp-price);
        }
    }
}

.pay-space {
    height: 12px;
    background-color: var(--cp-bg);
}

.pay-schema {
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;

    .text {
        color: var(--cp-primary);
    }
}

::v-deep() {
    .van-submit-bar__button {
        font-weight: normal;
        width: 160px;
    }
}
</style>
