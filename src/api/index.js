// API管理文件，统一导出所有API
import axios from './axios';

// 导入各个模块的API
import { userApi, roleApi, menuApi, tenantApi, deptApi, authApi } from './system';
import { materialApi, supplierApi, customerApi, warehouseApi } from './basic';
import { purchaseApplyApi, purchaseOrderApi, purchaseInboundApi } from './purchase';
import { saleOrderApi, saleQuoteApi } from './sale';
import { inventoryInboundApi, inventoryOutboundApi, inventoryTransferApi, inventoryCheckApi } from './inventory';
import { receivableApi, payableApi, financialReportApi } from './finance';

// 导出所有API
export {
  axios,
  userApi,
  roleApi,
  menuApi,
  tenantApi,
  deptApi,
  authApi,
  materialApi,
  supplierApi,
  customerApi,
  warehouseApi,
  purchaseApplyApi,
  purchaseOrderApi,
  purchaseInboundApi,
  saleOrderApi,
  saleQuoteApi,
  inventoryInboundApi,
  inventoryOutboundApi,
  inventoryTransferApi,
  inventoryCheckApi,
  receivableApi,
  payableApi,
  financialReportApi,
};
