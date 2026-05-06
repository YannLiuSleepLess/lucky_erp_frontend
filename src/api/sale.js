import service from './axios';
import { API_PATHS } from './constants';

// 销售报价管理API
export const saleQuoteApi = {
  // 创建销售报价
  create: (data) => {
    return service.post(`${API_PATHS.SALE}/quote`, data);
  },
  // 更新销售报价
  update: (data) => {
    return service.put(`${API_PATHS.SALE}/quote`, data);
  },
  // 删除销售报价
  delete: (id) => {
    return service.delete(`${API_PATHS.SALE}/quote/${id}`);
  },
  // 根据ID获取销售报价
  getById: (id) => {
    return service.get(`${API_PATHS.SALE}/quote/${id}`);
  },
  // 根据客户ID获取销售报价列表
  getByCustomerId: (customerId) => {
    return service.get(`${API_PATHS.SALE}/quote/customer/${customerId}`);
  },
  // 根据状态获取销售报价列表
  getByStatus: (status) => {
    return service.get(`${API_PATHS.SALE}/quote/status/${status}`);
  },
  // 分页查询销售报价
  getPage: (params) => {
    return service.post(`${API_PATHS.SALE}/quote/page`, params);
  },
  // 将报价单转换为订单
  convertToOrder: (id) => {
    return service.post(`${API_PATHS.SALE}/quote/convert/${id}`);
  },
  // 取消销售报价
  cancel: (id) => {
    return service.put(`${API_PATHS.SALE}/quote/${id}/cancel`);
  },
};

// 销售订单管理API
export const saleOrderApi = {
  // 创建销售订单
  create: (data) => {
    return service.post(`${API_PATHS.SALE}/order`, data);
  },
  // 更新销售订单
  update: (data) => {
    return service.put(`${API_PATHS.SALE}/order`, data);
  },
  // 删除销售订单
  delete: (id) => {
    return service.delete(`${API_PATHS.SALE}/order/${id}`);
  },
  // 根据ID获取销售订单
  getById: (id) => {
    return service.get(`${API_PATHS.SALE}/order/${id}`);
  },
  // 根据客户ID获取销售订单列表
  getByCustomerId: (customerId) => {
    return service.get(`${API_PATHS.SALE}/order/customer/${customerId}`);
  },
  // 根据状态获取销售订单列表
  getByStatus: (status) => {
    return service.get(`${API_PATHS.SALE}/order/status/${status}`);
  },
  // 分页查询销售订单
  getPage: (params) => {
    return service.post(`${API_PATHS.SALE}/order/page`, params);
  },
  // 审核通过销售订单
  approve: (id, warehouseId) => {
    return service.put(`${API_PATHS.SALE}/order/${id}/approve`, null, {
      params: { warehouseId },
    });
  },
  // 拒绝销售订单
  reject: (id) => {
    return service.put(`${API_PATHS.SALE}/order/${id}/reject`, null);
  },
};

// 销售出库单管理API
export const saleStockOutApi = {
  // 分页查询销售出库单
  getPage: (params) => {
    return service.post(`${API_PATHS.SALE}/stock-out/page`, params);
  },
  // 创建销售出库单
  create: (data) => {
    return service.post(`${API_PATHS.SALE}/stock-out`, data);
  },
  // 更新销售出库单
  update: (data) => {
    return service.put(`${API_PATHS.SALE}/stock-out`, data);
  },
  // 删除销售出库单
  delete: (id) => {
    return service.delete(`${API_PATHS.SALE}/stock-out/${id}`);
  },
  // 根据ID获取销售出库单
  getById: (id) => {
    return service.get(`${API_PATHS.SALE}/stock-out/${id}`);
  },
  // 审核通过销售出库单
  approve: (id) => {
    return service.put(`${API_PATHS.SALE}/stock-out/${id}/approve`);
  },
  // 拒绝销售出库单
  reject: (id) => {
    return service.put(`${API_PATHS.SALE}/stock-out/${id}/reject`);
  },
};
