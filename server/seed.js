import dayjs from 'dayjs'

// 本地地址数据：字段和前端 AddressItem 定义保持一致，直接用于支付页地址渲染。
export const defaultAddresses = [
  {
    id: 'address-001',
    mobile: '13800138000',
    receiver: '张三',
    province: '上海市',
    city: '上海市',
    county: '徐汇区',
    addressDetail: '漕溪北路 398 号汇智大厦 18 楼',
    isDefault: 1,
  },
  {
    id: 'address-002',
    mobile: '13900139000',
    receiver: '李四',
    province: '上海市',
    city: '上海市',
    county: '浦东新区',
    addressDetail: '张江高科路 88 号 2 栋 603',
    isDefault: 0,
  },
]

// 本地轨迹数据：先用静态经纬度占位，后续接地图 SDK 时直接复用这一组坐标。
const logisticsTrack = [
  { longitude: '121.436520', latitude: '31.188410' },
  { longitude: '121.441260', latitude: '31.193550' },
  { longitude: '121.447980', latitude: '31.199360' },
  { longitude: '121.453650', latitude: '31.204780' },
]

const createExpressItem = (id, content, createTime, status, statusValue) => ({
  id,
  content,
  createTime,
  status,
  statusValue,
})

// 未支付订单先给一个"药房审核中"的占位物流文案，保证详情页结构完整。
export const buildPendingExpressInfo = (createTime) => ({
  content: '药房正在审核处方，请完成支付后继续发货',
  time: createTime,
})

// 支付成功后生成"待发货"态的物流数据，药房正在准备发货。
export const buildPaidLogistics = ({ orderId, payTime }) => {
  return {
    expressInfo: {
      content: '药房正在准备发货，请稍候',
      time: payTime,
    },
    logistics: {
      estimatedTime: '',
      name: '',
      awbNo: '',
      status: 1,
      statusValue: '已发货',
      list: [
        createExpressItem(`${orderId}-paid`, '支付成功，药房正在处理订单', payTime, 0, '待发货'),
      ],
      logisticsInfo: [],
      currentLocationInfo: {
        longitude: '',
        latitude: '',
      },
    },
  }
}

// 发货后生成"待收货"态的物流数据，药品已发出。
export const buildShippedLogistics = ({ orderId, shipTime }) => {
  const latestTime = dayjs(shipTime).format('YYYY-MM-DD HH:mm:ss')
  const transitTime = dayjs(shipTime).subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss')
  const shippedTime = dayjs(shipTime).subtract(5, 'hour').format('YYYY-MM-DD HH:mm:ss')

  return {
    expressInfo: {
      content: '快件到达【上海徐汇网点】',
      time: latestTime,
    },
    logistics: {
      estimatedTime: dayjs(shipTime).add(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      name: '顺丰速运',
      awbNo: `SF${dayjs(shipTime).format('YYYYMMDDHHmmss')}`,
      status: 4,
      statusValue: '派送中',
      list: [
        createExpressItem(
          `${orderId}-delivery`,
          '快件到达【上海徐汇网点】',
          latestTime,
          4,
          '派送中',
        ),
        createExpressItem(
          `${orderId}-transit`,
          '快件已离开【上海分拨中心】',
          transitTime,
          3,
          '运输中',
        ),
        createExpressItem(
          `${orderId}-shipped`,
          '您的订单药品已由药房发出',
          shippedTime,
          1,
          '已发货',
        ),
      ],
      logisticsInfo: logisticsTrack,
      currentLocationInfo: logisticsTrack[logisticsTrack.length - 1],
    },
  }
}

// 确认收货后把最新节点压到顶部，订单详情也同步成"已完成"。
export const buildCompletedLogistics = ({ order, completeTime }) => ({
  expressInfo: {
    content: '您的药品订单已签收，感谢使用',
    time: completeTime,
  },
  logistics: {
    ...order.logistics,
    status: 5,
    statusValue: '已签收',
    list: [
      createExpressItem(
        `${order.id}-signed`,
        '您的订单已签收，感谢使用',
        completeTime,
        5,
        '已签收',
      ),
      ...order.logistics.list,
    ],
  },
})
