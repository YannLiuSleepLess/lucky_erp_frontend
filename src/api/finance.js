import axios from './axios';
import { API_PATHS } from './constants';

// 应付账款相关API
export const payableApi = {
  // 生成应付账款
  generate: (purchaseOrderId) => {
    return axios.post(`${API_PATHS.FINANCE}/accounts-payable/generate`, null, {
      params: { purchaseOrderId },
    });
  },
  // 确认付款
  confirmPayment: (accountsPayableId, paymentRecordDTO) => {
    return axios.post(
      `${API_PATHS.FINANCE}/accounts-payable/confirm-payment`,
      paymentRecordDTO,
      {
        params: { accountsPayableId },
      }
    );
  },
  // 查询应付账款详情
  getById: (id) => {
    return axios.get(`${API_PATHS.FINANCE}/accounts-payable/${id}`);
  },
  // 根据采购订单ID查询应付账款
  getByPurchaseOrder: (purchaseOrderId) => {
    return axios.get(
      `${API_PATHS.FINANCE}/accounts-payable/by-purchase-order/${purchaseOrderId}`
    );
  },
  // 根据供应商ID查询应付账款
  getBySupplier: (supplierId) => {
    return axios.get(
      `${API_PATHS.FINANCE}/accounts-payable/by-supplier/${supplierId}`
    );
  },
  // 查询所有应付账款
  getAll: () => {
    return axios.get(`${API_PATHS.FINANCE}/accounts-payable/all`);
  },
  // 分页查询付款记录
  getPaymentRecordPage: (queryParams) => {
    return axios.post(`${API_PATHS.FINANCE}/accounts-payable/payment-record/page`, queryParams);
  },
  // 分页查询应付账款
  getPage: (queryParams) => {
    return axios.post(`${API_PATHS.FINANCE}/accounts-payable/page`, queryParams);
  },
  // 获取应付账款统计数据
  getStatistics: () => {
    return axios.get(`${API_PATHS.FINANCE}/accounts-payable/statistics`);
  },
};

// 应收账款相关API
export const receivableApi = {
  // 生成应收账款
  generate: (saleOrderId) => {
    return axios.post(
      `${API_PATHS.FINANCE}/accounts-receivable/generate`,
      null,
      {
        params: { saleOrderId },
      }
    );
  },
  // 确认收款
  confirmCollection: (accountsReceivableId, collectionRecordDTO) => {
    return axios.post(
      `${API_PATHS.FINANCE}/accounts-receivable/confirm-collection`,
      collectionRecordDTO,
      {
        params: { accountsReceivableId },
      }
    );
  },
  // 查询应收账款详情
  getById: (id) => {
    return axios.get(`${API_PATHS.FINANCE}/accounts-receivable/${id}`);
  },
  // 根据销售订单ID查询应收账款
  getBySaleOrder: (saleOrderId) => {
    return axios.get(
      `${API_PATHS.FINANCE}/accounts-receivable/by-sale-order/${saleOrderId}`
    );
  },
  // 根据客户ID查询应收账款
  getByCustomer: (customerId) => {
    return axios.get(
      `${API_PATHS.FINANCE}/accounts-receivable/by-customer/${customerId}`
    );
  },
  // 查询所有应收账款
  getAll: () => {
    return axios.get(`${API_PATHS.FINANCE}/accounts-receivable/all`);
  },
  // 分页查询应收账款
  getPage: (queryParams) => {
    return axios.post(
      `${API_PATHS.FINANCE}/accounts-receivable/page`,
      queryParams
    );
  },
  // 分页查询收款记录
  getCollectionRecordPage: (queryParams) => {
    return axios.post(
      `${API_PATHS.FINANCE}/accounts-receivable/collection-record/page`,
      queryParams
    );
  },
  // 获取应收账款统计数据
  getStatistics: () => {
    return axios.get(`${API_PATHS.FINANCE}/accounts-receivable/statistics`);
  },
};

// 财务报表相关API
export const financialReportApi = {
  // 生成资产负债表
  generateBalanceSheet: (startDate, endDate) => {
    return axios.get(`${API_PATHS.FINANCE}/report/balance-sheet`, {
      params: { startDate, endDate },
    });
  },
  // 生成利润表
  generateProfitStatement: (startDate, endDate) => {
    return axios.get(`${API_PATHS.FINANCE}/report/profit-statement`, {
      params: { startDate, endDate },
    });
  },
  // 生成现金流量表
  generateCashFlowStatement: (startDate, endDate) => {
    return axios.get(`${API_PATHS.FINANCE}/report/cash-flow-statement`, {
      params: { startDate, endDate },
    });
  },
};
