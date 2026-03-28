# 药品订单链路重构 - 实现计划

## [x] Task 1: 本地 API 服务骨架搭建
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 搭建 Express + Node.js 本地 API 服务
  - 实现地址列表、创建订单、订单详情、物流、按处方查订单等接口
  - 支持 JSON 文件存储（可选 MongoDB）
  - 实现本地模拟支付流程
- **Acceptance Criteria Addressed**: [AC-1, FR-1, FR-2, FR-3, FR-4, FR-5, FR-6]
- **Test Requirements**:
  - `programmatic` TR-1.1: 本地 API 服务在端口 3001 正常启动
  - `programmatic` TR-1.2: 健康检查接口 `/local-api/health` 返回 200 状态码
  - `programmatic` TR-1.3: 所有 API 接口返回符合规范的数据结构
- **Notes**: 已完成，文件位置：`server/` 目录

## [x] Task 2: 前端请求层改造
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 创建双请求实例：线上接口 + 本地接口
  - 线上接口继续负责问诊和药品预支付快照
  - 本地接口负责地址、药品订单、支付结果和物流
  - 本地接口不附加 token
- **Acceptance Criteria Addressed**: [FR-8, FR-9, FR-10]
- **Test Requirements**:
  - `programmatic` TR-2.1: `request.ts` 导出 `localRequest` 和 `request` 两个实例
  - `programmatic` TR-2.2: 本地请求 baseURL 正确配置为 `http://127.0.0.1:3001/local-api`
  - `programmatic` TR-2.3: 本地请求不附加 Authorization header
- **Notes**: 已完成，文件位置：`src/utils/request.ts`

## [x] Task 3: 药品订单服务层改造
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - `getMedicalOrderPre` 继续走线上接口
  - `getAddressList` 改走本地接口
  - `createMedicalOrder` 改走本地接口，携带商品快照
  - `getMedicalOrderDetail` 改走本地接口
  - `getMedicalOrderLogistics` 改走本地接口
  - `getLocalMedicalOrderByPrescription` 新增，通过处方 ID 查本地订单
- **Acceptance Criteria Addressed**: [FR-1, FR-2, FR-3, FR-4, FR-6, FR-8, FR-9, FR-10]
- **Test Requirements**:
  - `programmatic` TR-3.1: `order.ts` 服务文件包含所有必需的接口函数
  - `programmatic` TR-3.2: 每个函数正确调用对应的请求实例
  - `programmatic` TR-3.3: 函数类型定义与现有类型文件一致
- **Notes**: 已完成，文件位置：`src/services/order.ts`

## [x] Task 4: 药品支付页改造
- **Priority**: P0
- **Depends On**: Task 3
- **Description**: 
  - URL 参数 `id` 表示 `prescriptionId`
  - 页面加载时先查询本地是否已存在该处方的订单
  - 如果已存在且非待支付状态，直接跳详情页
  - 地址请求改走本地接口
  - 创建订单改走本地接口
  - 商品数据继续走线上接口
  - 复用现有 CpPaySheet 组件，但支付接口改走本地
- **Acceptance Criteria Addressed**: [AC-3, AC-4, FR-7, FR-8]
- **Test Requirements**:
  - `human-judgement` TR-4.1: 页面正常加载，商品数据正确显示
  - `human-judgement` TR-4.2: 地址列表正确显示，默认地址自动选中
  - `human-judgement` TR-4.3: 点击立即支付后，本地订单创建成功
  - `human-judgement` TR-4.4: 支付抽屉正常打开
- **Notes**: 已完成，文件位置：`src/views/Order/OrderPay.vue`

## [x] Task 5: 问诊室处方卡片改造
- **Priority**: P0
- **Depends On**: Task 3
- **Description**: 
  - 点击"购买药品"按钮时，先查询本地是否已存在该处方的订单
  - 如果本地已存在订单：
    - 待支付状态 → 跳支付页
    - 其他状态 → 跳详情页
  - 如果本地不存在订单：跳支付页
- **Acceptance Criteria Addressed**: [AC-2, AC-8, FR-7]
- **Test Requirements**:
  - `human-judgement` TR-5.1: 新处方点击购买 → 跳支付页
  - `human-judgement` TR-5.2: 已有未支付订单 → 跳支付页
  - `human-judgement` TR-5.3: 已有已支付订单 → 跳详情页
- **Notes**: 已完成，文件位置：`src/views/Room/components/RoomMessage.vue`

## [x] Task 6: 订单详情页改造
- **Priority**: P0
- **Depends On**: Task 3
- **Description**: 
  - 从 `route.params.id` 获取订单 ID（不是 query）
  - 订单详情数据改走本地接口
  - 复用现有组件和样式
  - 底部按钮根据订单状态正确显示
- **Acceptance Criteria Addressed**: [AC-6, FR-9]
- **Test Requirements**:
  - `human-judgement` TR-6.1: 订单信息正确显示（状态、商品、金额、地址）
  - `human-judgement` TR-6.2: 底部按钮根据状态正确显示
  - `human-judgement` TR-6.3: 点击物流按钮正确跳转到物流页
- **Notes**: 已完成，文件位置：`src/views/Order/OrderDetail.vue`

## [x] Task 7: 物流页改造
- **Priority**: P1
- **Depends On**: Task 3
- **Description**: 
  - 从 `route.params.id` 获取订单 ID
  - 物流数据改走本地接口
  - 复用现有组件和样式
  - 物流时间线和地图轨迹正常显示
- **Acceptance Criteria Addressed**: [AC-7, FR-10]
- **Test Requirements**:
  - `human-judgement` TR-7.1: 物流时间线正确显示
  - `human-judgement` TR-7.2: 地图轨迹点正确显示（如果有）
- **Notes**: 已完成，文件位置：`src/views/Order/OrderLogistics.vue`

## [x] Task 8: 支付结果页适配
- **Priority**: P1
- **Depends On**: Task 5, Task 6
- **Description**: 
  - 确保支付成功回跳参数正确
  - 确保从支付结果页能正确跳转到订单详情页
- **Acceptance Criteria Addressed**: [AC-5]
- **Test Requirements**:
  - `human-judgement` TR-8.1: 支付成功后正确跳转到订单详情页
- **Notes**: 已完成，复用现有组件

## [ ] Task 9: 完整链路端到端测试
- **Priority**: P0
- **Depends On**: Task 4, Task 5, Task 6, Task 7
- **Description**: 
  - 从问诊室处方卡片开始，走完整流程
  - 验证每个环节的数据正确性
  - 验证同一张处方不重复下单
- **Acceptance Criteria Addressed**: [AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8]
- **Test Requirements**:
  - `human-judgement` TR-9.1: 完整流程走通无报错
  - `human-judgement` TR-9.2: 所有页面数据正确显示
  - `human-judgement` TR-9.3: 同一张处方不重复创建订单

## [ ] Task 10: 构建验证和代码检查
- **Priority**: P0
- **Depends On**: All previous tasks
- **Description**: 
  - 执行 `npm run build` 确保无类型错误
  - 检查所有修改的代码都有清晰注释
  - 检查代码风格一致性
- **Acceptance Criteria Addressed**: [AC-9, AC-10, NFR-3, NFR-4]
- **Test Requirements**:
  - `programmatic` TR-10.1: `npm run build` 执行成功
  - `programmatic` TR-10.2: 无 TypeScript 类型错误
  - `human-judgement` TR-10.3: 所有修改位置都有中文注释
