# 前端多租户架构设计文档

## 1. 概述

本文档描述了分布式进销存ERP系统的前端多租户架构设计方案，包括租户选择、认证流程、请求处理、缓存策略等核心功能的实现。

### 1.1 设计目标

- **租户隔离**：确保不同租户的数据和操作相互隔离
- **用户体验**：提供流畅的租户选择和登录体验
- **性能优化**：合理使用缓存减少网络请求
- **可维护性**：代码结构清晰，易于维护和扩展

## 2. 架构设计

### 2.1 整体架构

```mermaid
sequenceDiagram
    participant Client as 前端
    participant Gateway as APISIX网关
    participant Backend as 后端服务

    Client->>Backend: GET /api/auth/tenant (获取租户列表)
    Backend-->>Client: 租户列表数据
    Client->>Client: 缓存租户列表到localStorage

    Client->>Backend: POST /api/auth/login (tenantCustomId, account, password)
    Backend-->>Client: 返回token和用户信息
    Client->>Client: 缓存tenantCustomId到localStorage

    Client->>Gateway: 请求其他接口 (带X-Tenant-Id)
    Gateway->>Backend: 路由到对应租户的服务
    Backend-->>Client: 返回租户数据
```

### 2.2 核心组件

| 组件         | 职责                 | 文件位置                      |
| ------------ | -------------------- | ----------------------------- |
| 租户管理工具 | 租户信息的存储和获取 | `src/utils/tenant.js`         |
| 登录页面     | 租户选择和登录       | `src/views/Login.vue`         |
| 认证API      | 登录和租户相关接口   | `src/api/system.js`           |
| 请求拦截器   | 自动添加租户标识     | `src/api/axios.js`            |
| 租户管理页面 | 租户CRUD操作         | `src/views/system/Tenant.vue` |

## 3. 关键实现

### 3.1 租户选择流程

1. **获取租户列表**：登录页面加载时调用 `tenantApi.getAll()` 获取所有租户
2. **缓存租户列表**：将租户列表缓存到 `localStorage`，键为 `tenantList_cache`
3. **租户选择**：用户从下拉框选择租户，存储 `tenantCustomId`
4. **登录请求**：将 `tenantCustomId` 作为登录参数传递

### 3.2 登录认证流程

**请求参数**：

```json
{
  "account": "admin",
  "password": "admin123",
  "tenantCustomId": "TENANT001"
}
```

**响应处理**：

- 从响应中获取 `accessToken`、`user` 信息
- 缓存 `tenantCustomId` 到 `localStorage`
- 跳转到首页

### 3.3 请求拦截器

**核心逻辑**：

- 公共接口（获取租户列表、登录）：不传递租户标识
- 其他接口：自动添加 `X-Tenant-Id` 请求头，值为 `tenantCustomId`
- 携带 `Authorization` 头，值为 `Bearer token`

### 3.4 租户信息管理

**存储结构**：

```javascript
// tenantList_cache 结构
{
  "data": [
    {
      "id": "1",
      "tenantCustomId": "TENANT001",
      "tenantName": "默认租户",
      "tenantCode": "DEFAULT",
      "contact": "系统管理员",
      "contactPhone": "13800138000",
      "status": 1,
      "name": "默认租户" // 映射后的字段
    }
  ],
  "timestamp": 1775655936000
}

// 租户标识存储
localStorage.setItem('tenantCustomId', 'TENANT001')
```

### 3.5 缓存策略

| 场景         | 缓存操作         | 实现位置                      |
| ------------ | ---------------- | ----------------------------- |
| 登录页面加载 | 缓存租户列表     | `src/views/Login.vue`         |
| 退出登录     | 清空所有缓存     | `src/views/Home.vue`          |
| 新增租户     | 清空租户列表缓存 | `src/views/system/Tenant.vue` |
| 修改租户     | 清空租户列表缓存 | `src/views/system/Tenant.vue` |
| 删除租户     | 清空租户列表缓存 | `src/views/system/Tenant.vue` |

## 4. 代码实现

### 4.1 租户管理工具 (`src/utils/tenant.js`)

```javascript
// 租户上下文管理 - 优化版

// 设置租户自定义ID
export const setTenantCustomId = (tenantCustomId) => {
  localStorage.setItem('tenantCustomId', tenantCustomId);
};

// 获取租户自定义ID
export const getTenantCustomId = () => {
  return localStorage.getItem('tenantCustomId');
};

// 初始化租户信息
export const initTenant = (userInfo) => {
  if (userInfo && userInfo.tenantCustomId) {
    setTenantCustomId(userInfo.tenantCustomId);
  }
};

// 清除租户信息
export const clearTenantInfo = () => {
  localStorage.removeItem('tenantCustomId');
};
```

### 4.2 登录页面 (`src/views/Login.vue`)

**核心逻辑**：

- 加载租户列表并缓存
- 处理租户选择
- 发送登录请求
- 初始化租户信息

### 4.3 请求拦截器 (`src/api/axios.js`)

**核心逻辑**：

```javascript
// 公共接口列表
const publicUrls = [
  '/api/auth/tenant', // 获取租户列表
  '/api/auth/login', // 登录
];

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const isPublicUrl = publicUrls.some((url) => config.url.includes(url));

    // 公共接口：不传递租户ID和token
    if (isPublicUrl) {
      return config;
    }

    // 其他接口：添加 X-Tenant-Id 请求头
    const tenantCustomId = getTenantCustomId();
    if (tenantCustomId) {
      config.headers['X-Tenant-Id'] = tenantCustomId;
    }

    // 添加 token
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### 4.4 租户管理页面 (`src/views/system/Tenant.vue`)

**核心逻辑**：

- 新增/修改/删除租户后清空缓存
- 重新获取租户列表

## 5. 部署与维护

### 5.1 部署注意事项

- **环境配置**：确保前端代理配置正确指向 APISIX 网关
- **跨域设置**：APISIX 网关需要配置允许跨域请求
- **缓存清理**：确保退出登录时清理所有缓存

### 5.2 维护建议

- **日志监控**：监控租户相关的API调用和错误
- **性能优化**：根据租户数量调整缓存策略
- **安全审计**：定期检查租户隔离措施的有效性

## 6. 未来扩展

### 6.1 潜在优化方向

- **租户切换功能**：登录后支持切换租户，无需重新登录
- **租户主题**：不同租户显示不同的品牌标识和主题
- **租户权限**：基于租户的细粒度权限控制
- **缓存优化**：使用 Pinia 管理租户状态，提供更灵活的缓存策略

### 6.2 技术升级

- **状态管理**：集成 Pinia 管理全局状态
- **缓存策略**：实现更复杂的缓存过期机制
- **微前端**：支持多租户的微前端架构

## 7. 总结

本设计方案通过合理的租户隔离机制、缓存策略和请求处理，实现了一个高效、安全的前端多租户架构。系统能够：

- 提供流畅的租户选择和登录体验
- 确保不同租户的数据隔离
- 优化网络请求，提升性能
- 易于维护和扩展

该方案已在实际项目中实现，并经过验证能够满足企业级应用的需求。
