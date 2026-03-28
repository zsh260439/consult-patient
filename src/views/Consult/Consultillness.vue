<script setup lang="ts">
import { ref, computed, watchEffect, onMounted } from 'vue';
import type { Image } from '@/types/consult';
import type { ConsultIllness } from '@/types/consult';
import { useConsultStore } from '@/stores';
import { useRouter } from 'vue-router';
import { uploadImage } from '@/services/consult';
import { showConfirmDialog, showToast, type UploaderAfterRead, type UploaderFileListItem } from 'vant';
import { optionsTime, optionsVisit } from '@/services/constants';
const router = useRouter()

//病情描述对象 这个是单个对象 单次对话框
const form = ref<ConsultIllness>({
    illnessDesc: '',
    illnessTime: undefined,
    consultFlag: undefined,
    pictures: []
})
const consultStore = useConsultStore()
const pageTitle = computed(() => consultStore.depName || '图文问诊')
//上传图片
const fileList = ref<
    Image[]
>([])
const onAfterRead: UploaderAfterRead = async (item) => {
    if (Array.isArray(item)) return
    if (!item.file) return
    item.status = 'uploading'
    item.message = '上传中...'
    try {
        const res = await uploadImage(item.file)
        item.status = 'done'
        item.message = undefined
        //存入一个url
        item.url = res.data.url
        //把数据放在form内
        form.value.pictures?.push(res.data)
    } catch {
        item.status = 'failed'
        item.message = '上传失败'
    }
}
const onDeleteImg = (item: UploaderFileListItem) => {
    form.value.pictures = form.value.pictures?.filter(i => {
        return i.url != item.url
    });
}
let allSubmit: boolean
watchEffect(() => {
    allSubmit = Boolean(form.value.illnessTime !== undefined && form.value.consultFlag !== undefined && form.value.illnessDesc)
})
const next = () => {
    if (!form.value.illnessDesc) return showToast('请输入病情描述')
    if (form.value.illnessTime === undefined) return showToast('请选择症状的持续时间')
    if (form.value.consultFlag === undefined) return showToast('请选择是否就诊过')
    //存储进来
    consultStore.setIllness(form.value)
    //跳转到家庭档案选择病人 同时携带从哪跳转过去的
    router.push('/user/patient?isChange=1')
}
//数据回显
onMounted(() => {
    if (consultStore.consult.illnessDesc) {
        showConfirmDialog({
            title: '温馨提示',
            message: '你是否恢复填写的病情信息呢?',
            //回退隐藏改为false
            closeOnPopstate: false
        }).then(() => {
            form.value.illnessDesc = consultStore.consult.illnessDesc
            form.value.illnessTime = consultStore.consult.illnessTime
            form.value.consultFlag = consultStore.consult.consultFlag
            fileList.value = consultStore.consult.pictures || []
        })
    }
})
</script>

<template>
    <div class="consult-illness-page">
        <cp-nav-bar :title="pageTitle" />
        <!-- 医生提示 -->
        <div class="illness-tip van-hairline--bottom">
            <i class="iconfont icon-yisheng1"></i>
            <div class="info">
                <p class="tit">在线医生</p>
                <p class="tip">
                    请描述你的疾病或症状、是否用药、就诊经历，需要我听过什么样的帮助
                </p>
                <p class="safe">
                    <i class="iconfont icon-safe"></i><span>内容仅医生可见</span>
                </p>
            </div>
        </div>
        <!-- 收集信息 -->
        <div class="illness-form">
            <van-field type="textarea" rows="3" placeholder="请详细描述您的病情，病情描述不能为空" v-model="form.illnessDesc"></van-field>
            <div class="item">
                <p>本次患病多久了？</p>
                <cp-radio-btn :options="optionsTime" v-model="form.illnessTime"></cp-radio-btn>
            </div>
            <div class="item">
                <p>此次病情是否去医院就诊过？</p>
                <cp-radio-btn :options="optionsVisit" v-model="form.consultFlag"></cp-radio-btn>
            </div>
            <!--上传组件-->
            <div class="illness-img">
                <van-uploader upload-icon="photo-o" upload-text="上传图片" max-count="9" :max-size="5 * 1024 * 1024"
                    v-model="fileList" :after-read="onAfterRead" @delete="onDeleteImg"></van-uploader>
                <p class="tip" v-if="!fileList.length">上传内容仅医生可见,最多9张图,最大5MB</p>
            </div>
            <!--按钮组件-->
            <van-button :class="{ disabled: allSubmit != true }" :disabled="!allSubmit" type="primary" block round
                @click="next">
                下一步
            </van-button>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.consult-illness-page {
    padding-top: 46px;

    .van-button {
        font-size: 16px;
        margin-bottom: 30px;

        &.disabled {
            opacity: 1;
            background: #fafafa;
            color: #d9dbde;
            border: #fafafa;
        }
    }
}

.illness-tip {
    display: flex;
    padding: 15px;

    i {
        font-size: 60px;
        margin-top: 20px;
        color: var(--cp-primary);
    }

    .info {
        flex: 1;
        padding-left: 12px;

        .tit {
            font-size: 16px;
            margin-bottom: 5px;
        }

        .tip {
            padding: 12px;
            background: var(--cp-bg);
            color: var(--cp-text3);
            font-size: 13px;
        }

        .safe {
            font-size: 10px;
            color: var(--cp-text3);
            margin-top: 10px;

            i {
                font-size: 12px;
                margin-right: 2px;

            }
        }
    }
}

.illness-form {
    padding: 15px;

    .van-field {
        padding: 0;

        &::after {
            border-bottom: none;
        }
    }

    .item {
        >p {
            color: var(--cp-text3);
            padding: 15px 0;
        }
    }
}

.illness-img {
    padding-top: 16px;
    margin-bottom: 40px;
    display: flex;
    align-items: center;

    .tip {
        font-size: 12px;
        color: var(--cp-tip);
    }

    ::v-deep() {
        .van-uploader {
            &__preview {
                &-delete {
                    left: -6px;
                    top: -6px;
                    border-radius: 50%;
                    background-color: var(--cp-primary);
                    width: 20px;
                    height: 20px;

                    &-icon {
                        transform: scale(0.9) translate(-22%, 22%);
                    }
                }

                &-image {
                    border-radius: 8px;
                    overflow: hidden;
                }
            }

            &__upload {
                border-radius: 8px;
            }

            &__upload-icon {
                color: var(--cp-text3);
            }
        }
    }
}
</style>
