// 状态常量定义

// 采购申请状态
export const PURCHASE_APPLY_STATUS = {
  PENDING: '1', // 待审核
  APPROVED: '2', // 已审核
  REJECTED: '3', // 已拒绝
};

// 采购申请状态文本
export const PURCHASE_APPLY_STATUS_TEXT = {
  1: '待审核',
  2: '已审核',
  3: '已拒绝',
};

// 采购申请执行状态
export const PURCHASE_APPLY_EXECUTION_STATUS = {
  NOT_STARTED: 1,    // 未开始
  IN_PROGRESS: 2,     // 处理中
  ALL_COMPLETED: 3,   // 全部完成
  PARTIAL_REJECTED: 4, // 部分拒绝
  ALL_REJECTED: 5,    // 全部拒绝
};

// 采购申请执行状态文本
export const PURCHASE_APPLY_EXECUTION_STATUS_TEXT = {
  1: '未开始',
  2: '处理中',
  3: '全部完成',
  4: '部分拒绝',
  5: '全部拒绝',
};

// 采购申请执行状态类型
export const PURCHASE_APPLY_EXECUTION_STATUS_TYPE = {
  1: 'info',
  2: 'warning',
  3: 'success',
  4: 'danger',
  5: 'danger',
};

// 采购申请状态类型
export const PURCHASE_APPLY_STATUS_TYPE = {
  1: 'warning',
  2: 'success',
  3: 'danger',
};

// 采购订单状态
export const PURCHASE_ORDER_STATUS = {
  PENDING: '1', // 待确认
  CONFIRMED: '2', // 已确认
  COMPLETED: '3', // 已完成
  CANCELLED: '4', // 已取消
};

// 采购订单状态文本
export const PURCHASE_ORDER_STATUS_TEXT = {
  1: '待确认',
  2: '已确认',
  3: '已完成',
  4: '已取消',
};

// 采购订单状态类型
export const PURCHASE_ORDER_STATUS_TYPE = {
  1: 'warning',
  2: 'success',
  3: 'success',
  4: 'danger',
};

// 入库状态
export const INBOUND_STATUS = {
  PENDING: '1', // 待入库
  COMPLETED: '2', // 已入库
};

// 入库状态文本
export const INBOUND_STATUS_TEXT = {
  1: '待入库',
  2: '已入库',
};

// 入库状态类型
export const INBOUND_STATUS_TYPE = {
  1: 'warning',
  2: 'success',
};

// 出库状态
export const OUTBOUND_STATUS = {
  PENDING: '1', // 待出库
  COMPLETED: '2', // 已出库
};

// 出库状态文本
export const OUTBOUND_STATUS_TEXT = {
  1: '待出库',
  2: '已出库',
};

// 出库状态类型
export const OUTBOUND_STATUS_TYPE = {
  1: 'warning',
  2: 'success',
};

// 库存状态
export const INVENTORY_STATUS = {
  NORMAL: '1', // 正常
  LOW: '2', // 低于安全库存
  OUT_OF_STOCK: '3', // 缺货
};

// 库存状态文本
export const INVENTORY_STATUS_TEXT = {
  1: '正常',
  2: '低于安全库存',
  3: '缺货',
};

// 库存状态类型
export const INVENTORY_STATUS_TYPE = {
  1: 'success',
  2: 'warning',
  3: 'danger',
};

// 销售订单状态
export const SALE_ORDER_STATUS = {
  PENDING: '1', // 待确认
  CONFIRMED: '2', // 已确认
  COMPLETED: '3', // 已完成
  CANCELLED: '4', // 已取消
};

// 销售订单状态文本
export const SALE_ORDER_STATUS_TEXT = {
  1: '待确认',
  2: '已确认',
  3: '已完成',
  4: '已取消',
};

// 销售订单状态类型
export const SALE_ORDER_STATUS_TYPE = {
  1: 'warning',
  2: 'success',
  3: 'success',
  4: 'danger',
};

// 财务状态
export const FINANCE_STATUS = {
  PENDING: '1', // 待处理
  PROCESSING: '2', // 处理中
  COMPLETED: '3', // 已完成
  CANCELLED: '4', // 已取消
};

// 财务状态文本
export const FINANCE_STATUS_TEXT = {
  1: '待处理',
  2: '处理中',
  3: '已完成',
  4: '已取消',
};

// 财务状态类型
export const FINANCE_STATUS_TYPE = {
  1: 'warning',
  2: 'info',
  3: 'success',
  4: 'danger',
};
