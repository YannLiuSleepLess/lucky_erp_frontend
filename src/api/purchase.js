import service from './axios';
import { API_PATHS } from './constants';

// 采购申请API
export const purchaseApplyApi = {
  // 获取采购申请列表
  getList: () => {
    return service.get(`${API_PATHS.PURCHASE}/apply/list`);
  },
  // 根据ID获取采购申请
  getById: (id) => {
    return service.get(`${API_PATHS.PURCHASE}/apply/${id}`);
  },
  // 新增采购申请
  add: (data) => {
    return service.post(`${API_PATHS.PURCHASE}/apply`, data);
  },
  // 修改采购申请
  update: (data) => {
    return service.put(`${API_PATHS.PURCHASE}/apply`, data);
  },
  // 删除采购申请
  delete: (id) => {
    return service.delete(`${API_PATHS.PURCHASE}/apply/${id}`);
  },
  // 审核采购申请
  audit: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/apply/${id}/audit`);
  },
  // 拒绝采购申请
  reject: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/apply/${id}/reject`);
  },
  // 根据申请人ID获取采购申请列表
  getByApplicantId: (applicantId) => {
    return service.get(`${API_PATHS.PURCHASE}/apply/applicant/${applicantId}`);
  },
  // 根据审核状态获取采购申请列表
  getByAuditStatus: (auditStatus) => {
    return service.get(
      `${API_PATHS.PURCHASE}/apply/audit-status/${auditStatus}`
    );
  },
  // 分页查询采购申请
  pageQuery: (params) => {
    return service.post(`${API_PATHS.PURCHASE}/apply/page`, params);
  },
};

// 采购订单API
export const purchaseOrderApi = {
  // 获取采购订单列表
  getList: () => {
    return service.get(`${API_PATHS.PURCHASE}/order/list`);
  },
  // 根据ID获取采购订单
  getById: (id) => {
    return service.get(`${API_PATHS.PURCHASE}/order/${id}`);
  },
  // 新增采购订单
  add: (data) => {
    return service.post(`${API_PATHS.PURCHASE}/order`, data);
  },
  // 修改采购订单
  update: (data) => {
    return service.put(`${API_PATHS.PURCHASE}/order`, data);
  },
  // 删除采购订单
  delete: (id) => {
    return service.delete(`${API_PATHS.PURCHASE}/order/${id}`);
  },
  // 审核采购订单
  audit: (id, warehouseId) => {
    return service.put(`${API_PATHS.PURCHASE}/order/${id}/audit`, null, {
      params: { warehouseId },
    });
  },
  // 拒绝采购订单
  reject: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/order/${id}/reject`);
  },
  // 完成采购订单
  complete: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/order/${id}/complete`);
  },
  // 根据供应商ID获取采购订单列表
  getBySupplierId: (supplierId) => {
    return service.get(`${API_PATHS.PURCHASE}/order/supplier/${supplierId}`);
  },
  // 根据状态获取采购订单列表
  getByStatus: (status) => {
    return service.get(`${API_PATHS.PURCHASE}/order/status/${status}`);
  },
  // 分页查询采购订单
  pageQuery: (params) => {
    return service.post(`${API_PATHS.PURCHASE}/order/page`, params);
  },
};

// 采购入库API
export const purchaseInboundApi = {
  // 获取采购入库单列表
  getList: () => {
    return service.get(`${API_PATHS.PURCHASE}/stock-in/list`);
  },
  // 根据ID获取采购入库单
  getById: (id) => {
    return service.get(`${API_PATHS.PURCHASE}/stock-in/${id}`);
  },
  // 新增采购入库单
  add: (data) => {
    return service.post(`${API_PATHS.PURCHASE}/stock-in`, data);
  },
  // 修改采购入库单
  update: (data) => {
    return service.put(`${API_PATHS.PURCHASE}/stock-in`, data);
  },
  // 删除采购入库单
  delete: (id) => {
    return service.delete(`${API_PATHS.PURCHASE}/stock-in/${id}`);
  },
  // 确认采购入库单
  confirm: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/stock-in/${id}/confirm`);
  },
  // 完成采购入库单
  complete: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/stock-in/${id}/complete`);
  },
  // 取消采购入库单
  cancel: (id) => {
    return service.put(`${API_PATHS.PURCHASE}/stock-in/${id}/cancel`);
  },
  // 根据采购订单ID获取采购入库单列表
  getByPurchaseOrderId: (purchaseOrderId) => {
    return service.get(
      `${API_PATHS.PURCHASE}/stock-in/purchase-order/${purchaseOrderId}`
    );
  },
  // 根据供应商ID获取采购入库单列表
  getBySupplierId: (supplierId) => {
    return service.get(`${API_PATHS.PURCHASE}/stock-in/supplier/${supplierId}`);
  },
  // 根据状态获取采购入库单列表
  getByStatus: (status) => {
    return service.get(`${API_PATHS.PURCHASE}/stock-in/status/${status}`);
  },
  // 根据仓库ID获取采购入库单列表
  getByWarehouseId: (warehouseId) => {
    return service.get(
      `${API_PATHS.PURCHASE}/stock-in/warehouse/${warehouseId}`
    );
  },
  // 分页查询采购入库单
  pageQuery: (params) => {
    return service.post(`${API_PATHS.PURCHASE}/stock-in/page`, params);
  },
};
