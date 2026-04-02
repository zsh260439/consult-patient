<script setup lang="ts">
import CpNavBar from '@/components/CpNavBar.vue';
import RoomStatus from './components/RoomStatus.vue';
import RoomAction from './components/RoomAction.vue';
import RoomMessage from './components/RoomMessage.vue';
import io, { Socket } from 'socket.io-client'
import { onMounted, onUnmounted } from 'vue';
import { baseURL } from '@/utils/request';
import { useUserStore } from '@/stores';
import { useRoute } from 'vue-router';
import type { TimeMessages } from '@/types/room';
import type { Message } from '@/types/room';
import { MsgType, OrderType } from '@/enums';
import { ref, nextTick } from 'vue';
import type { ConsultOrderItem } from '@/types/consult';
import { getConsultOrderDetail } from '@/services/consult';
import type { Image } from '@/types/consult'
import dayjs from 'dayjs';
import { showToast } from 'vant';
import { provide } from 'vue'
const userStore = useUserStore()
const route = useRoute()
const list = ref<Message[]>([])
const consult = ref<ConsultOrderItem>()
const initialMsg = ref(true)
const loadConsult = async () => {
    try {
        const orderId = route.query.orderId as string
        if (!orderId) {
            showToast('订单信息不存在')
            return
        }
        const res = await getConsultOrderDetail(orderId)
        consult.value = res.data
    } catch (error) {
        console.error('加载订单详情失败:', error)
        showToast('加载订单详情失败')
    }
}
const loading = ref(false)
//每段对话最早的消息时间
const time = ref(dayjs().format('YYYY-MM-DD HH:mm:ss'))
const onRefresh = () => {
    socket.emit('getChatMsgList', 20, time.value, consult.value?.id)
}
//提供问诊数据给后代
provide('consult', consult)
const completeEva = (score: number) => {
    const item = list.value.find((item) => item.msgType === MsgType.CardEvaForm)
    if (item) {
        item.msg.evaluateDoc = {
            score
        }
        item.msgType = MsgType.CardEva
    }
}
provide('completeEva', completeEva)
//建立连接
let socket: Socket
onMounted(() => {
    loadConsult()
    //要传入baseUrl,token和订单Id
    socket = io(baseURL, {
        auth: {
            token: `Bearer ${userStore.user?.token}`
        },
        query: {
            orderId: route.query.orderId
        }
    })
    socket.on('connect', () => {
        console.log('连接成功');
    })
    socket.on('disconnect', () => {
        console.log('连接关闭');
    })
    socket.on('error', () => {
        console.log('发生错误');

    })
    //当创建socket连接直接建立联系 如果是第一次（默认的聊天消息
    //data是TimeMessage的数组类型
    socket.on('chatMsgList', ({ data }: { data: TimeMessages[] }) => {
        //data包含：[{createTime},...items]
        const arr: Message[] = []
        data.forEach((item, i) => {
            //记录每一段消息中最早的消息时间,获取聊天记录需要使用
            if (i === 0) time.value = item.createTime
            arr.push({
                msgType: MsgType.Notify,
                msg: {
                    content: item.createTime
                },
                createTime: item.createTime,
                id: item.createTime
            })
            arr.push(...item.items)
        })
        list.value.unshift(...arr)
        loading.value = false
        if (!arr.length) return showToast('暂无更多聊天记录')
        //如果是第一次加载 滚到最新消息 要等待list的数据全部渲染好再滚动
        if (initialMsg.value) {
            //加载完毕进入后把最新的消息id发送给服务器 表示已读
            socket.emit('updateMsgStatus', arr[arr.length - 1]?.id)
            //滚动到最下方
            nextTick(() => {
                window.scrollTo(
                    0, document.body.scrollHeight
                )
            })
            //滚动完成后 把initialMsg设置为false 表示不是第一次加载了
            initialMsg.value = false
        }
    })
    //监听如果问诊状态发生变化 就调用这个函数
    socket.on('statusChange', () => {
        loadConsult()
    })
    //接受聊天消息
    socket.on('receiveChatMsg', async (event: Message) => {
        socket.emit('updateMsgStatus', event?.id)
        list.value.push(event)
        //等待页面渲染完再滚动到最底部
        await nextTick()
        window.scrollTo(
            0, document.body.scrollHeight
        )
    })
})
//发送文字信息
const onsendText = (text: string) => {
    socket.emit('sendChatMsg', {
        //发消息人的id
        from: userStore.user?.id,
        to: consult.value?.docInfo?.id,
        msgType: MsgType.MsgText,
        msg: {
            content: text
        },
    })
}
//发送图片信息
const onsendImage = (img: Image) => {
    socket.emit('sendChatMsg', {
        from: userStore.user?.id,
        to: consult.value?.docInfo?.id,
        msgType: MsgType.MsgImage,
        msg: {
            picture: img
        }
    })
}
onUnmounted(() => {
    socket.close()
})
</script>

<template>
    <div class="room-page">
        <CpNavBar title="问诊室"></CpNavBar>
        <!--状态栏-->
        <RoomStatus :status="consult?.status" :countdown="consult?.countdown"></RoomStatus>
        <van-pull-refresh v-model="loading" @refresh="onRefresh">
            <!--消息栏-->
            <RoomMessage v-for="item in list" :key="item.id" :item="item"></RoomMessage>
        </van-pull-refresh>
        <!--操作栏-->
        <room-action @send-image="onsendImage" :disabled="consult?.status !== OrderType.ConsultChat"
            @send-text="onsendText"></room-action>
    </div>
</template>

<style lang="scss" scoped>
.room-page {
    padding-top: 90px;
    padding-bottom: 60px;
    min-height: 100vh;
    box-sizing: border-box;
    background-color: var(--cp-bg);

    .van-pull-refresh {
        width: 100%;
        min-height: calc(100vh - 150px);
    }
}
</style>
