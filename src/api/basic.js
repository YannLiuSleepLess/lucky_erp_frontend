import service from './axios';
import { API_PATHS } from './constants';

// 物料管理API
export const materialApi = {
  // 获取物料列表
  getList: () => {
    return service.get(`${API_PATHS.BASIC}/material/list`);
  },
  // 分页查询物料
  getPage: (data) => {
    return service.post(`${API_PATHS.BASIC}/material/page`, data);
  },
  // 新增物料
  save: (data) => {
    return service.post(`${API_PATHS.BASIC}/material`, data);
  },
  // 修改物料
  update: (data) => {
    return service.put(`${API_PATHS.BASIC}/material`, data);
  },
  // 删除物料
  delete: (id) => {
    return service.delete(`${API_PATHS.BASIC}/material/${id}`);
  },
  // 根据ID获取物料
  getById: (id) => {
    return service.get(`${API_PATHS.BASIC}/material/${id}`);
  },
  // 根据分类ID获取物料
  getByCategory: (categoryId) => {
    return service.get(`${API_PATHS.BASIC}/material/category/${categoryId}`);
  },
  // 根据状态获取物料
  getByStatus: (status) => {
    return service.get(`${API_PATHS.BASIC}/material/status/${status}`);
  },
  // 启用物料
  enable: (id) => {
    return service.put(`${API_PATHS.BASIC}/material/${id}/enable`);
  },
  // 禁用物料
  disable: (id) => {
    return service.put(`${API_PATHS.BASIC}/material/${id}/disable`);
  },
  // 绑定物料供应商关系
  bindSupplier: (data) => {
    return service.post(`${API_PATHS.BASIC}/material/bind-supplier`, data);
  },
  // 解除物料供应商关系
  unbindSupplier: (data) => {
    return service.post(`${API_PATHS.BASIC}/material/unbind-supplier`, data);
  },
  // 条件查询供应商
  querySuppliers: (keyword) => {
    return service.get(`${API_PATHS.BASIC}/supplier/query?keyword=${keyword}`);
  },
  // 关键词搜索物料
  search: (keyword) => {
    return service.get(`${API_PATHS.BASIC}/material/search`, {
      params: { keyword },
    });
  },
};

// 客户管理API
export const customerApi = {
  // 获取客户列表
  getList: () => {
    return service.get(`${API_PATHS.BASIC}/customer/list`);
  },
  // 分页查询客户
  getPage: (data) => {
    return service.post(`${API_PATHS.BASIC}/customer/page`, data);
  },
  // 新增客户
  add: (data) => {
    return service.post(`${API_PATHS.BASIC}/customer`, data);
  },
  // 修改客户
  update: (data) => {
    return service.put(`${API_PATHS.BASIC}/customer`, data);
  },
  // 删除客户
  delete: (id) => {
    return service.delete(`${API_PATHS.BASIC}/customer/${id}`);
  },
  // 根据ID获取客户
  getById: (id) => {
    return service.get(`${API_PATHS.BASIC}/customer/${id}`);
  },
  // 根据状态获取客户
  getByStatus: (status) => {
    return service.get(`${API_PATHS.BASIC}/customer/status/${status}`);
  },
  // 启用客户
  enable: (id) => {
    return service.put(`${API_PATHS.BASIC}/customer/${id}/enable`);
  },
  // 禁用客户
  disable: (id) => {
    return service.put(`${API_PATHS.BASIC}/customer/${id}/disable`);
  },
  // 关键词模糊查询客户
  query: (keyword) => {
    return service.get(`${API_PATHS.BASIC}/customer/query`, {
      params: { keyword },
    });
  },
};

// 供应商管理API
export const supplierApi = {
  // 获取供应商列表
  getList: () => {
    return service.get(`${API_PATHS.BASIC}/supplier/list`);
  },
  // 分页查询供应商
  getPage: (data) => {
    return service.post(`${API_PATHS.BASIC}/supplier/page`, data);
  },
  // 新增供应商
  add: (data) => {
    return service.post(`${API_PATHS.BASIC}/supplier`, data);
  },
  // 修改供应商
  update: (data) => {
    return service.put(`${API_PATHS.BASIC}/supplier`, data);
  },
  // 删除供应商
  delete: (id) => {
    return service.delete(`${API_PATHS.BASIC}/supplier/${id}`);
  },
  // 根据ID获取供应商
  getById: (id) => {
    return service.get(`${API_PATHS.BASIC}/supplier/${id}`);
  },
  // 根据状态获取供应商
  getByStatus: (status) => {
    return service.get(`${API_PATHS.BASIC}/supplier/status/${status}`);
  },
  // 根据合作状态获取供应商
  getByCooperationStatus: (cooperationStatus) => {
    return service.get(
      `${API_PATHS.BASIC}/supplier/cooperation/${cooperationStatus}`
    );
  },
  // 启用供应商
  enable: (id) => {
    return service.put(`${API_PATHS.BASIC}/supplier/${id}/enable`);
  },
  // 禁用供应商
  disable: (id) => {
    return service.put(`${API_PATHS.BASIC}/supplier/${id}/disable`);
  },
};

// 仓库管理API
export const warehouseApi = {
  // 获取仓库列表
  getList: () => {
    return service.get(`${API_PATHS.BASIC}/warehouse/list`);
  },
  // 分页查询仓库
  getPage: (data) => {
    return service.post(`${API_PATHS.BASIC}/warehouse/page`, data);
  },
  // 新增仓库
  add: (data) => {
    return service.post(`${API_PATHS.BASIC}/warehouse`, data);
  },
  // 修改仓库
  update: (data) => {
    return service.put(`${API_PATHS.BASIC}/warehouse`, data);
  },
  // 删除仓库
  delete: (id) => {
    return service.delete(`${API_PATHS.BASIC}/warehouse/${id}`);
  },
  // 根据ID获取仓库
  getById: (id) => {
    return service.get(`${API_PATHS.BASIC}/warehouse/${id}`);
  },
  // 根据状态获取仓库
  getByStatus: (status) => {
    return service.get(`${API_PATHS.BASIC}/warehouse/status/${status}`);
  },
  // 根据管理员ID获取仓库
  getByManager: (managerId) => {
    return service.get(`${API_PATHS.BASIC}/warehouse/manager/${managerId}`);
  },
  // 启用仓库
  enable: (id) => {
    return service.put(`${API_PATHS.BASIC}/warehouse/${id}/enable`);
  },
  // 禁用仓库
  disable: (id) => {
    return service.put(`${API_PATHS.BASIC}/warehouse/${id}/disable`);
  },
  // 关键词搜索仓库
  search: (keyword) => {
    return service.get(`${API_PATHS.BASIC}/warehouse/search`, {
      params: { keyword },
    });
  },
};
