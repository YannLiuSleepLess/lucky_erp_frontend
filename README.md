# lucky-ERP 前端项目

## 项目简介

lucky-ERP 系统的前端部分，基于 Vue 3 + Vite 构建，提供了完整的企业管理功能，包括采购、销售、库存、财务和系统管理等模块。

## 技术栈

- **前端框架**：Vue 3
- **构建工具**：Vite
- **状态管理**：Pinia
- **路由**：Vue Router
- **UI 组件**：Element Plus
- **HTTP 客户端**：Axios
- **代码规范**：ESLint + Prettier

## 项目结构

```
erp_frontend/
├── public/             # 静态资源
├── src/                # 源代码
│   ├── api/            # API 接口定义
│   ├── assets/         # 静态资源
│   ├── components/     # 组件
│   │   ├── base/       # 基础组件
│   │   ├── business/   # 业务组件
│   │   └── layout/     # 布局组件
│   ├── composables/    # 组合式函数
│   ├── constants/      # 常量定义
│   ├── docs/           # 文档
│   ├── hooks/          # 自定义钩子
│   ├── router/         # 路由配置
│   ├── stores/         # 状态管理
│   ├── utils/          # 工具函数
│   ├── views/          # 页面视图
│   │   ├── auth/       # 认证相关
│   │   ├── basic/      # 基础数据
│   │   ├── dashboard/  # 仪表盘
│   │   ├── finance/    # 财务管理
│   │   ├── inventory/  # 库存管理
│   │   ├── purchase/   # 采购管理
│   │   ├── sale/       # 销售管理
│   │   └── system/     # 系统管理
│   ├── App.vue         # 根组件
│   ├── main.js         # 入口文件
│   └── style.css       # 全局样式
├── .eslintrc.cjs       # ESLint 配置
├── .gitignore          # Git 忽略文件
├── .prettierrc.cjs     # Prettier 配置
├── index.html          # HTML 模板
├── package.json        # 项目配置
└── vite.config.js      # Vite 配置
```

## 安装和运行

### 前提条件

- Node.js 14.0 或更高版本
- npm 6.0 或更高版本

### 安装依赖

```bash
npm install
```

### 开发模式运行

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 功能模块

### 认证管理

- 用户登录/登出
- 用户管理
- 部门管理

### 基础数据

- 客户管理
- 产品管理
- 供应商管理
- 仓库管理

### 采购管理

- 采购申请
- 采购订单
- 采购入库

### 销售管理

- 销售报价
- 销售订单
- 销售出库

### 库存管理

- 库存查询
- 入库管理
- 出库管理
- 库存调拨
- 库存盘点

### 财务管理

- 应收账款
- 应付账款
- 收款管理
- 付款管理

### 系统管理

- 菜单管理
- 角色管理
- 租户管理

## 注意事项

1. 本项目需要配合后端 API 服务运行
2. 开发环境下，API 请求默认指向本地后端服务
3. 生产环境需要配置正确的 API 地址
4. 首次运行需要先创建租户和管理员账号

## 开发规范

- 使用 Vue 3 的 Composition API
- 组件命名采用 PascalCase 格式
- 变量和函数命名采用 camelCase 格式
- 常量命名采用 UPPER\_SNAKE\_CASE 格式
- 代码风格遵循 ESLint 和 Prettier 规范

##
