import service from './axios';
import { API_PATHS } from './constants';

// 库存管理API
export const inventoryApi = {
  // 创建库存
  create: (data) => {
    return service.post(API_PATHS.INVENTORY, data);
  },
  // 更新库存
  update: (id, data) => {
    return service.put(`${API_PATHS.INVENTORY}/${id}`, data);
  },
  // 删除库存
  delete: (id) => {
    return service.delete(`${API_PATHS.INVENTORY}/${id}`);
  },
  // 根据ID获取库存
  getById: (id) => {
    return service.get(`${API_PATHS.INVENTORY}/${id}`);
  },
  // 获取库存列表
  getList: () => {
    return service.get(`${API_PATHS.INVENTORY}/list`);
  },
  // 根据物料ID和仓库ID获取库存
  getByMaterialAndWarehouse: (materialId, warehouseId) => {
    return service.get(
      `${API_PATHS.INVENTORY}/material/${materialId}/warehouse/${warehouseId}`
    );
  },
  // 根据仓库ID获取库存列表
  getByWarehouse: (warehouseId) => {
    return service.get(`${API_PATHS.INVENTORY}/warehouse/${warehouseId}`);
  },
  // 根据物料ID获取库存列表
  getByMaterial: (materialId) => {
    return service.get(`${API_PATHS.INVENTORY}/material/${materialId}`);
  },
  // 根据库存状态获取库存列表
  getByStatus: (stockStatus) => {
    return service.get(`${API_PATHS.INVENTORY}/status/${stockStatus}`);
  },
  // 分页查询库存
  getPage: (params) => {
    return service.post(`${API_PATHS.INVENTORY}/stock/page`, params);
  },
};

// 入库单管理API
export const inventoryInboundApi = {
  // 创建入库单
  create: (data) => {
    return service.post(`${API_PATHS.INVENTORY}/inbound-order`, data);
  },
  // 更新入库单
  update: (id, data) => {
    return service.put(`${API_PATHS.INVENTORY}/inbound-order/${id}`, data);
  },
  // 删除入库单
  delete: (id) => {
    return service.delete(`${API_PATHS.INVENTORY}/inbound-order/${id}`);
  },
  // 根据ID获取入库单
  getById: (id) => {
    return service.get(`${API_PATHS.INVENTORY}/inbound-order/${id}`);
  },
  // 获取入库单列表
  getList: () => {
    return service.get(`${API_PATHS.INVENTORY}/inbound-order/list`);
  },
  // 分页查询入库单
  getPage: (params) => {
    return service.post(`${API_PATHS.INVENTORY}/inbound-order/page`, params);
  },
  // 根据状态获取入库单列表
  getByStatus: (status) => {
    return service.get(`${API_PATHS.INVENTORY}/inbound-order/status/${status}`);
  },
  // 根据仓库ID获取入库单列表
  getByWarehouse: (warehouseId) => {
    return service.get(
      `${API_PATHS.INVENTORY}/inbound-order/warehouse/${warehouseId}`
    );
  },
  // 确认入库单
  confirm: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/inbound-order/${id}/confirm`);
  },
  // 取消入库单
  cancel: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/inbound-order/${id}/cancel`);
  },
};

// 出库单管理API
export const inventoryOutboundApi = {
  // 创建出库单
  create: (data) => {
    return service.post(`${API_PATHS.INVENTORY}/outbound-order`, data);
  },
  // 更新出库单
  update: (id, data) => {
    return service.put(`${API_PATHS.INVENTORY}/outbound-order/${id}`, data);
  },
  // 删除出库单
  delete: (id) => {
    return service.delete(`${API_PATHS.INVENTORY}/outbound-order/${id}`);
  },
  // 根据ID获取出库单
  getById: (id) => {
    return service.get(`${API_PATHS.INVENTORY}/outbound-order/${id}`);
  },
  // 获取出库单列表
  getList: () => {
    return service.get(`${API_PATHS.INVENTORY}/outbound-order/list`);
  },
  // 分页查询出库单
  getPage: (params) => {
    return service.post(`${API_PATHS.INVENTORY}/outbound-order/page`, params);
  },
  // 根据状态获取出库单列表
  getByStatus: (status) => {
    return service.get(
      `${API_PATHS.INVENTORY}/outbound-order/status/${status}`
    );
  },
  // 根据仓库ID获取出库单列表
  getByWarehouse: (warehouseId) => {
    return service.get(
      `${API_PATHS.INVENTORY}/outbound-order/warehouse/${warehouseId}`
    );
  },
  // 确认出库单
  confirm: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/outbound-order/${id}/confirm`);
  },
  // 取消出库单
  cancel: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/outbound-order/${id}/cancel`);
  },
};

// 调拨单管理API
export const inventoryTransferApi = {
  // 创建调拨单
  create: (data) => {
    return service.post(`${API_PATHS.INVENTORY}/transfer-order`, data);
  },
  // 更新调拨单
  update: (id, data) => {
    return service.put(`${API_PATHS.INVENTORY}/transfer-order/${id}`, data);
  },
  // 删除调拨单
  delete: (id) => {
    return service.delete(`${API_PATHS.INVENTORY}/transfer-order/${id}`);
  },
  // 根据ID获取调拨单
  getById: (id) => {
    return service.get(`${API_PATHS.INVENTORY}/transfer-order/${id}`);
  },
  // 获取调拨单列表
  getList: () => {
    return service.get(`${API_PATHS.INVENTORY}/transfer-order/list`);
  },
  // 根据状态获取调拨单列表
  getByStatus: (status) => {
    return service.get(
      `${API_PATHS.INVENTORY}/transfer-order/status/${status}`
    );
  },
  // 根据源仓库ID获取调拨单列表
  getBySourceWarehouse: (sourceWarehouseId) => {
    return service.get(
      `${API_PATHS.INVENTORY}/transfer-order/source/${sourceWarehouseId}`
    );
  },
  // 根据目标仓库ID获取调拨单列表
  getByTargetWarehouse: (targetWarehouseId) => {
    return service.get(
      `${API_PATHS.INVENTORY}/transfer-order/target/${targetWarehouseId}`
    );
  },
  // 确认调拨单
  confirm: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/transfer-order/${id}/confirm`);
  },
  // 取消调拨单
  cancel: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/transfer-order/${id}/cancel`);
  },
  // 分页查询调拨单
  page: (params) => {
    return service.post(`${API_PATHS.INVENTORY}/transfer-order/page`, params);
  },
};

// 库存查询相关API
export const inventoryQueryApi = {
  // 根据仓库和物料关键字查询库存
  queryByWarehouseAndMaterial: (params) => {
    return service.post(`${API_PATHS.INVENTORY}/stock/query`, params);
  },
};

// 库存盘点单管理API
export const inventoryCheckApi = {
  // 创建库存盘点单
  create: (data) => {
    return service.post(`${API_PATHS.INVENTORY}/check`, data);
  },
  // 更新库存盘点单
  update: (id, data) => {
    return service.put(`${API_PATHS.INVENTORY}/check/${id}`, data);
  },
  // 删除库存盘点单
  delete: (id) => {
    return service.delete(`${API_PATHS.INVENTORY}/check/${id}`);
  },
  // 根据ID获取库存盘点单
  getById: (id) => {
    return service.get(`${API_PATHS.INVENTORY}/check/${id}`);
  },
  // 获取库存盘点单列表
  getList: () => {
    return service.get(`${API_PATHS.INVENTORY}/check/list`);
  },
  // 根据状态获取库存盘点单列表
  getByStatus: (status) => {
    return service.get(
      `${API_PATHS.INVENTORY}/check/status/${status}`
    );
  },
  // 根据仓库ID获取库存盘点单列表
  getByWarehouse: (warehouseId) => {
    return service.get(
      `${API_PATHS.INVENTORY}/check/warehouse/${warehouseId}`
    );
  },
  // 确认库存盘点单
  confirm: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/check/${id}/confirm`);
  },
  // 取消库存盘点单
  cancel: (id) => {
    return service.post(`${API_PATHS.INVENTORY}/check/${id}/cancel`);
  },
  // 分页查询库存盘点单
  getPage: (params) => {
    return service.post(`${API_PATHS.INVENTORY}/check/page`, params);
  },
};
