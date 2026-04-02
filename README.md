# 优医问诊前端项目

基于 `Vue 3 + Vite + TypeScript + Vant` 开发的移动端问诊项目，覆盖登录、问诊下单、支付、问诊室、药品订单、物流跟踪与个人中心等完整业务流程。

项目在保留线上问诊主链路接口的基础上，补充了本地药品订单服务，用于解决地址、药品订单、支付回跳、物流状态流转等本地开发与演示场景。

## 项目特性

- 移动端问诊业务闭环：登录、首页、健康百科、消息通知、个人中心。
- 问诊流程完整：极速问诊、选择科室、病情描述、问诊支付、问诊记录、问诊详情。
- 问诊室能力可用：支持问诊房间、消息展示与评价流程。
- 药品订单链路可本地跑通：地址查询、创建订单、模拟支付、订单详情、物流跟踪、发货、确认收货。
- 单元测试已接入：使用 `Vitest` 和 `@testing-library/vue` 编写组件与工具函数测试。
- 开发/生产环境已区分：通过 `.env.development` 和 `.env.production` 管理标题与回调地址。

## 技术栈

- 前端：`Vue 3`、`Vue Router`、`Pinia`、`Vant`
- 构建：`Vite`、`TypeScript`、`Sass`
- 请求：`Axios`
- 测试：`Vitest`、`@testing-library/vue`、`happy-dom`
- Mock：`vite-plugin-mock`、`mockjs`
- 本地服务：`Express`、`MongoDB`、`Mongoose`

## 主要页面

- 登录：`/login`
- 首页：`/home`
- 健康百科：`/article`
- 消息通知：`/notify`
- 个人中心：`/user`
- 极速问诊：`/consult/fast`
- 选择科室：`/consult/dep`
- 病情描述：`/consult/illness`
- 问诊支付：`/consult/pay`
- 问诊室：`/room`
- 药品支付结果：`/order/pay/result`
- 药品订单详情：`/order/:id`
- 物流详情：`/order/logistics/:id`

## 目录结构

```text
.
├─ src
│  ├─ assets          静态资源
│  ├─ components      通用组件
│  ├─ composables     组合式函数
│  ├─ enums           枚举定义
│  ├─ mock            本地 mock 数据
│  ├─ router          路由配置与鉴权
│  ├─ services        接口服务层
│  ├─ stores          Pinia 状态管理
│  ├─ styles          全局样式
│  ├─ types           TypeScript 类型声明
│  ├─ utils           工具函数与请求封装
│  └─ views           业务页面
├─ server             本地药品订单服务
└─ dist               构建产物
```

## 接口说明

项目采用“线上接口 + 本地接口”混合模式：

- 线上接口：`https://consult-api.itheima.net/`
  - 负责登录、首页、问诊、医生、健康百科、问诊订单等主业务数据。
- 本地接口：默认 `http://127.0.0.1:3001/local-api`
  - 负责收货地址、药品订单、模拟支付、物流详情、发货、确认收货。

本地健康检查接口：

```bash
GET /local-api/health
```

## 本地运行

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动 MongoDB

默认连接地址：

```bash
mongodb://127.0.0.1:27017/consult-patient-db
```

### 3. 启动本地药品订单服务

```bash
pnpm server
```

服务默认运行在 `3001` 端口。

### 4. 启动前端项目

```bash
pnpm dev
```

前端开发服务默认运行在 `80` 端口。

## 可用脚本

```bash
pnpm dev       # 启动前端开发环境
pnpm server    # 启动本地药品订单服务
pnpm build     # 类型检查并打包
pnpm preview   # 预览生产构建
pnpm lint      # 代码检查
pnpm test      # 运行单元测试
```

## 环境变量

### `.env.development`

```env
VITE_APP_CALLBACK=http://consult-patients.itheima.net
VITE_APP_TITLE=本地-优医问诊
```

### `.env.production`

```env
VITE_APP_CALLBACK=https://cp.itheima.net
VITE_APP_TITLE=优医问诊
```

### 本地服务可选环境变量

```env
LOCAL_MEDICINE_API_PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/consult-patient-db
VITE_LOCAL_API_BASE_URL=http://127.0.0.1:3001/local-api
```

## 本地药品订单服务说明

- 服务入口：`server/index.js`
- 服务配置：`server/config.js`
- 路由与业务：`server/app.js`
- 数据仓储：`server/store.js`
- 默认地址与物流种子：`server/seed.js`

当前本地服务能力包括：

- 默认收货地址初始化
- 根据处方 ID 复用或创建药品订单
- 模拟支付并回跳前端结果页
- 药房发货状态流转
- 用户确认收货后更新订单与物流状态

## 测试说明

当前仓库已包含以下测试文件：

- `src/components/test/components.test.ts`
- `src/utils/test/filter.test.ts`

执行测试：

```bash
pnpm test
```

## 部署与使用说明

- 开发环境下，项目标题为“本地-优医问诊”。
- 生产环境下，项目标题为“优医问诊”。
- 问诊主链路依赖线上服务，本地药品订单链路依赖本地 `Express + MongoDB` 服务。
- 如果本地药品接口地址变化，可通过 `VITE_LOCAL_API_BASE_URL` 覆盖默认值。

## 当前状态

该项目已完成本地开发版本的主要业务闭环，适合用于：

- 本地联调与功能演示
- Vue 3 移动端项目学习
- 问诊业务流程练习
- 本地订单与物流状态流转演示
