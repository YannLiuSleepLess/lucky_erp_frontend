// API路径常量管理
export const API_BASE = '/api';

// 微服务content-path
export const MICROSERVICES = {
  // 认证微服务
  AUTH: '/auth',
  // 财务微服务
  FINANCE: '/finance',
  // 库存微服务
  INVENTORY: '/inventory',
  // 采购微服务
  PURCHASE: '/purchase',
  // 销售微服务
  SALE: '/sale',
  // 基础数据微服务
  BASIC: '/basic',
};

// 完整API路径
export const API_PATHS = {
  // 认证相关路径
  AUTH: `${API_BASE}${MICROSERVICES.AUTH}`,
  // 财务相关路径
  FINANCE: `${API_BASE}${MICROSERVICES.FINANCE}`,
  // 库存相关路径
  INVENTORY: `${API_BASE}${MICROSERVICES.INVENTORY}`,
  // 采购相关路径
  PURCHASE: `${API_BASE}${MICROSERVICES.PURCHASE}`,
  // 销售相关路径
  SALE: `${API_BASE}${MICROSERVICES.SALE}`,
  // 基础数据相关路径
  BASIC: `${API_BASE}${MICROSERVICES.BASIC}`,
};
