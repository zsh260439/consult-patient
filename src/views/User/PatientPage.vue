<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { getPatientListAPI, submitPatientAPI, editPatientAPI, deletePatientAPI } from '@/services/user';
import { type PatientList, type Patient } from '@/types/user';
import { userNameRules, idCardRules } from '@/utils/rulers';
import { showToast, showConfirmDialog, showSuccessToast, type FormInstance } from 'vant';
import { useRoute, useRouter } from 'vue-router';
import { useConsultStore } from '@/stores';
const consultStore = useConsultStore()
const router = useRouter()
//数组对象
const list = ref<PatientList>([])
const loadList = async () => {
    const res = await getPatientListAPI()
    list.value = res.data || []
    console.log(list.value)
}

const options = [
    {
        label: '男', value: 1
    },
    {
        label: '女', value: 0
    }
]

const initPatient: Patient = {
    name: '',
    idCard: '',
    gender: 1,
    defaultFlag: 0,
}
const show = ref(false)
//添加的单个对象
const patient = ref<Patient>({
    ...initPatient
})
//控制popup
const showPopup = (item?: Patient) => {
    if (item) {
        //此时的item所有属性都赋值给patient.value
        const { id, name, idCard, gender, defaultFlag } = item
        patient.value = { id, name, idCard, gender, defaultFlag }
    } else {
        //添加患者的话 重置表单
        patient.value = { ...initPatient }
    }
    //重置表单校验状态
    form.value?.resetValidation()
    show.value = true
}
const defaultFlag = computed({
    get() {
        return patient.value.defaultFlag === 1 ? true : false
    },
    //设置defaultFlag所依赖的1或0
    set(val) {
        patient.value.defaultFlag = val ? 1 : 0
    }
}
)
const form = ref<FormInstance>()
const submitForm = async (item?: Patient) => {
    //不传任何东西代表对表单整体校验 如果要对某一个输入栏校验则传入field的name即可
    //第一次整体校验 
    try {
        await form.value?.validate()
    } catch {
        return showToast({
            type: 'fail',
            message: '请填写完整信息'
        })
    }

    if (item) {
        //编辑模式
        await editPatientAPI(item)
    } else {
        await submitPatientAPI(patient.value)
    }
    //第二次查看性别是否与身份证倒数第二位一致
    if (patient.value.gender !== Number(patient.value.idCard.slice(-2, -1)) % 2) {
        return showToast('性别与身份证号不一致')
    }
    //否则可以提取表单 同时加入到数据库
    show.value = false
    //加载患者列表
    loadList()
    showToast(patient.value.id ? '编辑成功' : '添加成功')
}
const deletePatient = (id: string) => {
    showConfirmDialog({
        title: '温馨提示',
        message: `确认删除${patient.value.name}患者吗？`
    }).then(async () => {
        await deletePatientAPI(id)
        showSuccessToast('删除成功')
        loadList()
        show.value = false
    })
}
//兼容选择病人的页面
const route = useRoute()
const isChange = computed(() => {
    return route.query.isChange === '1'
})
//选择患者
const patientId = ref<string>()
const selectedPatient = (item: Patient) => {
    patientId.value = item.id
}
onMounted(async () => {
    //必须异步 因为内部有同步代码
    await loadList()
    const patientDefault = list.value.find(item => item.defaultFlag === 1)
    patientId.value = patientDefault?.id
});
//下一步
const next = () => {
    if (!patientId.value) return showToast('请选择患者')
    consultStore.setPatient(patientId.value)
    router.push('/consult/pay')
}
</script>

<template>
    <div class="patient-page">
        <cp-nav-bar :title="isChange ? '选择患者' : '家庭档案'"></cp-nav-bar>
        <!-- 头部提示 -->
        <div class="patient-change" v-if="isChange">
            <h3>请选择患者信息</h3>
            <p>以便医生给出更准确的治疗，信息仅医生可见</p>
        </div>
        <div class="patient-list">
            <div class="patient-item" :class="{ selected: patientId === item.id }" v-for="item in list" :key="item.id"
                @click="selectedPatient(item)">
                <div class="info">
                    <span class="name">{{ item.name }}</span>
                    <span class="id">{{ item.idCard.replace(/^(.{6}).+(.{4})$/, '$1********$2') }}</span>
                    <span>{{ item.genderValue }}</span>
                    <span>{{ item.age }}岁</span>
                </div>
                <div class="icon">
                    <i class="iconfont icon-bianji" @click.stop="showPopup(item)"></i>
                </div>
                <div class="tag" v-if="item.defaultFlag === 1">默认</div>
            </div>
            <div class="patient-add" v-if="list.length < 6" @click="showPopup()">
                <p>添加患者</p>
            </div>
            <div class="patient-tip">最多可添加 6 人</div>
        </div>
    </div>
    <!-- 底部按钮 -->
    <div class="patient-next" v-if="isChange">
        <van-button type="primary" round block @click="next">下一步</van-button>
    </div>
    <!--使用popup组件-->
    <van-popup position="right" v-model:show="show">
        <cp-nav-bar :title="patient.id ? '编辑患者' : '添加患者'" rightText="保存"
            @click-right="patient.id ? submitForm(patient) : submitForm()" :back="() => show = false"></cp-nav-bar>
        <!--form表单-->
        <van-form autocomplete="off" ref="form">
            <van-field :rules="userNameRules" v-model="patient.name" label="真实姓名" placeholder="请输入真实姓名" />
            <van-field :rules="idCardRules" v-model="patient.idCard" label="身份证号" placeholder="请输入身份证号" />
            <van-field label="性别" class="pb4">
                <!-- 单选按钮组件 -->
                <template #input>
                    <cp-radio-btn :options="options" v-model="patient.gender"></cp-radio-btn>
                </template>
            </van-field>
            <van-field label="默认就诊人">
                <template #input>
                    <!-- 复选框组件 只能true和false之间转换 要转换 因为我的defaultFlag是0和1 -->
                    <van-checkbox v-model="defaultFlag" :icon-size="18" round />
                </template>
            </van-field>
        </van-form>
        <!--删除按钮-->
        <van-action-bar v-if="patient.id">
            <van-action-bar-button @click="deletePatient(patient.id)">删除</van-action-bar-button>
        </van-action-bar>
    </van-popup>
</template>

<style lang="scss" scoped>
// 底部操作栏
.van-action-bar {
    padding: 0 10px;
    margin-bottom: 10px;

    .van-button {
        color: var(--cp-price);
        background-color: var(--cp-bg);
    }
}

.patient-list {
    padding: 15px;
}

.patient-page {
    padding: 46px 0 80px;
}

.van-popup {
    width: 100%;
    height: 100%;
    padding-top: 46px;
    box-sizing: border-box;
}

.patient-change {
    padding: 15px;

    >h3 {
        font-weight: normal;
        margin-bottom: 5px;
    }

    >p {
        color: var(--cp-text3);
    }
}

.patient-next {
    padding: 15px;
    background-color: #fff;
    position: fixed;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 80px;
    box-sizing: border-box;
}

.patient-item {
    display: flex;
    align-items: center;
    padding: 15px;
    background-color: var(--cp-bg);
    border-radius: 8px;
    margin-bottom: 15px;
    position: relative;
    border: 1px solid var(--cp-bg);
    transition: all 0.3s;
    overflow: hidden;

    .info {
        display: flex;
        flex-wrap: wrap;
        flex: 1;

        span {
            color: var(--cp-tip);
            margin-right: 20px;
            line-height: 30px;

            &.name {
                font-size: 16px;
                color: var(--cp-text1);
                width: 80px;
                margin-right: 0;
            }

            &.id {
                color: var(--cp-text2);
                width: 180px;
            }
        }
    }

    .icon {
        color: var(--cp-tag);
        width: 20px;
        text-align: center;
    }

    .tag {
        position: absolute;
        right: 60px;
        top: 21px;
        width: 30px;
        height: 16px;
        font-size: 10px;
        color: #fff;
        background-color: var(--cp-primary);
        border-radius: 2px;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    &.selected {
        border-color: var(--cp-primary);
        background-color: var(--cp-plain);

        .icon {
            color: var(--cp-primary);
        }
    }
}

.patient-add {
    background-color: var(--cp-bg);
    color: var(--cp-primary);
    text-align: center;
    padding: 15px 0;
    border-radius: 8px;

    .cp-icon {
        font-size: 24px;
    }
}

.patient-tip {
    color: var(--cp-tag);
    padding: 12px 0;
}

.pb4 {
    padding-bottom: 4px;
}
</style>
