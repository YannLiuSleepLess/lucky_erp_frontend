// API常量定义

// API基础路径
export const API_BASE_URL = '/';

// API请求超时时间
export const API_TIMEOUT = 10000;

// API路径
export const API_PATH = {
  // 认证相关
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH_TOKEN: '/api/auth/refresh',
    TENANT: '/api/auth/tenant',
  },

  // 用户相关
  USER: {
    LIST: '/api/user/list',
    ADD: '/api/user/add',
    UPDATE: '/api/user/update',
    DELETE: '/api/user/delete',
    GET_BY_ID: '/api/user/getById',
    QUERY: '/api/user/query',
  },

  // 部门相关
  DEPT: {
    LIST: '/api/dept/list',
    ADD: '/api/dept/add',
    UPDATE: '/api/dept/update',
    DELETE: '/api/dept/delete',
    GET_BY_ID: '/api/dept/getById',
  },

  // 角色相关
  ROLE: {
    LIST: '/api/role/list',
    ADD: '/api/role/add',
    UPDATE: '/api/role/update',
    DELETE: '/api/role/delete',
    GET_BY_ID: '/api/role/getById',
  },

  // 菜单相关
  MENU: {
    LIST: '/api/menu/list',
    ADD: '/api/menu/add',
    UPDATE: '/api/menu/update',
    DELETE: '/api/menu/delete',
    GET_BY_ID: '/api/menu/getById',
  },

  // 租户相关
  TENANT: {
    LIST: '/api/tenant/list',
    ADD: '/api/tenant/add',
    UPDATE: '/api/tenant/update',
    DELETE: '/api/tenant/delete',
    GET_BY_ID: '/api/tenant/getById',
  },

  // 产品相关
  PRODUCT: {
    LIST: '/api/product/list',
    ADD: '/api/product/add',
    UPDATE: '/api/product/update',
    DELETE: '/api/product/delete',
    GET_BY_ID: '/api/product/getById',
    SEARCH: '/api/product/search',
  },

  // 客户相关
  CUSTOMER: {
    LIST: '/api/customer/list',
    ADD: '/api/customer/add',
    UPDATE: '/api/customer/update',
    DELETE: '/api/customer/delete',
    GET_BY_ID: '/api/customer/getById',
  },

  // 供应商相关
  SUPPLIER: {
    LIST: '/api/supplier/list',
    ADD: '/api/supplier/add',
    UPDATE: '/api/supplier/update',
    DELETE: '/api/supplier/delete',
    GET_BY_ID: '/api/supplier/getById',
  },

  // 仓库相关
  WAREHOUSE: {
    LIST: '/api/warehouse/list',
    ADD: '/api/warehouse/add',
    UPDATE: '/api/warehouse/update',
    DELETE: '/api/warehouse/delete',
    GET_BY_ID: '/api/warehouse/getById',
  },

  // 采购申请相关
  PURCHASE_APPLY: {
    PAGE_QUERY: '/api/purchase/apply/pageQuery',
    ADD: '/api/purchase/apply/add',
    UPDATE: '/api/purchase/apply/update',
    DELETE: '/api/purchase/apply/delete',
    GET_BY_ID: '/api/purchase/apply/getById',
    AUDIT: '/api/purchase/apply/audit',
    REJECT: '/api/purchase/apply/reject',
  },

  // 采购订单相关
  PURCHASE_ORDER: {
    PAGE_QUERY: '/api/purchase/order/pageQuery',
    ADD: '/api/purchase/order/add',
    UPDATE: '/api/purchase/order/update',
    DELETE: '/api/purchase/order/delete',
    GET_BY_ID: '/api/purchase/order/getById',
  },

  // 采购入库相关
  PURCHASE_INBOUND: {
    PAGE_QUERY: '/api/purchase/inbound/pageQuery',
    ADD: '/api/purchase/inbound/add',
    UPDATE: '/api/purchase/inbound/update',
    DELETE: '/api/purchase/inbound/delete',
    GET_BY_ID: '/api/purchase/inbound/getById',
  },

  // 销售报价相关
  SALE_QUOTE: {
    PAGE_QUERY: '/api/sale/quote/pageQuery',
    ADD: '/api/sale/quote/add',
    UPDATE: '/api/sale/quote/update',
    DELETE: '/api/sale/quote/delete',
    GET_BY_ID: '/api/sale/quote/getById',
  },

  // 销售订单相关
  SALE_ORDER: {
    PAGE_QUERY: '/api/sale/order/pageQuery',
    ADD: '/api/sale/order/add',
    UPDATE: '/api/sale/order/update',
    DELETE: '/api/sale/order/delete',
    GET_BY_ID: '/api/sale/order/getById',
  },

  // 销售出库相关
  SALE_OUTBOUND: {
    PAGE_QUERY: '/api/sale/outbound/pageQuery',
    ADD: '/api/sale/outbound/add',
    UPDATE: '/api/sale/outbound/update',
    DELETE: '/api/sale/outbound/delete',
    GET_BY_ID: '/api/sale/outbound/getById',
  },

  // 库存查询相关
  INVENTORY_QUERY: {
    PAGE_QUERY: '/api/inventory/query/pageQuery',
    STOCK_QUERY: '/api/inventory/stock/query',
  },

  // 库存入库相关
  INVENTORY_INBOUND: {
    PAGE_QUERY: '/api/inventory/inbound/pageQuery',
    ADD: '/api/inventory/inbound/add',
    UPDATE: '/api/inventory/inbound/update',
    DELETE: '/api/inventory/inbound/delete',
    GET_BY_ID: '/api/inventory/inbound/getById',
  },

  // 库存出库相关
  INVENTORY_OUTBOUND: {
    PAGE_QUERY: '/api/inventory/outbound/pageQuery',
    ADD: '/api/inventory/outbound/add',
    UPDATE: '/api/inventory/outbound/update',
    DELETE: '/api/inventory/outbound/delete',
    GET_BY_ID: '/api/inventory/outbound/getById',
  },

  // 库存调拨相关
  INVENTORY_TRANSFER: {
    PAGE_QUERY: '/api/inventory/transfer/pageQuery',
    ADD: '/api/inventory/transfer/add',
    UPDATE: '/api/inventory/transfer/update',
    DELETE: '/api/inventory/transfer/delete',
    GET_BY_ID: '/api/inventory/transfer/getById',
  },

  // 库存盘点相关
  INVENTORY_CHECK: {
    PAGE_QUERY: '/api/inventory/check/pageQuery',
    ADD: '/api/inventory/check/add',
    UPDATE: '/api/inventory/check/update',
    DELETE: '/api/inventory/check/delete',
    GET_BY_ID: '/api/inventory/check/getById',
  },

  // 应付账款相关
  FINANCE_PAYABLE: {
    PAGE_QUERY: '/api/finance/payable/pageQuery',
    ADD: '/api/finance/payable/add',
    UPDATE: '/api/finance/payable/update',
    DELETE: '/api/finance/payable/delete',
    GET_BY_ID: '/api/finance/payable/getById',
  },

  // 应收账款相关
  FINANCE_RECEIVABLE: {
    PAGE_QUERY: '/api/finance/receivable/pageQuery',
    ADD: '/api/finance/receivable/add',
    UPDATE: '/api/finance/receivable/update',
    DELETE: '/api/finance/receivable/delete',
    GET_BY_ID: '/api/finance/receivable/getById',
  },

  // 付款管理相关
  FINANCE_PAYMENT: {
    PAGE_QUERY: '/api/finance/payment/pageQuery',
    ADD: '/api/finance/payment/add',
    UPDATE: '/api/finance/payment/update',
    DELETE: '/api/finance/payment/delete',
    GET_BY_ID: '/api/finance/payment/getById',
  },

  // 收款管理相关
  FINANCE_RECEIPT: {
    PAGE_QUERY: '/api/finance/receipt/pageQuery',
    ADD: '/api/finance/receipt/add',
    UPDATE: '/api/finance/receipt/update',
    DELETE: '/api/finance/receipt/delete',
    GET_BY_ID: '/api/finance/receipt/getById',
  },
};

// HTTP方法
export const HTTP_METHOD = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
};

// 响应状态码
export const RESPONSE_CODE = {
  SUCCESS: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
};
