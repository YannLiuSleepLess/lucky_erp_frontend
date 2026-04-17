import { defineStore } from 'pinia';
import {
  getTenantId,
  getTenantCustomId,
  setTenantId,
  setTenantCustomId,
  clearTenantInfo,
} from '../utils/tenant';

// 租户状态管理
export const useTenantStore = defineStore('tenant', {
  state: () => ({
    tenantId: getTenantId() || '',
    tenantCustomId: getTenantCustomId() || '',
    tenantInfo: null,
  }),

  getters: {
    getTenantId: (state) => state.tenantId,
    getTenantCustomId: (state) => state.tenantCustomId,
    getTenantInfo: (state) => state.tenantInfo,
  },

  actions: {
    // 设置租户信息
    setTenantInfo(tenantInfo) {
      this.tenantInfo = tenantInfo;
    },

    // 设置租户ID
    setTenantId(tenantId) {
      this.tenantId = tenantId;
      setTenantId(tenantId);
    },

    // 设置租户自定义ID
    setTenantCustomId(tenantCustomId) {
      this.tenantCustomId = tenantCustomId;
      setTenantCustomId(tenantCustomId);
    },

    // 清除租户信息
    clearTenantInfo() {
      this.tenantId = '';
      this.tenantCustomId = '';
      this.tenantInfo = null;
      clearTenantInfo();
    },

    // 初始化租户信息
    initTenantInfo(tenantId, tenantCustomId) {
      this.setTenantId(tenantId);
      this.setTenantCustomId(tenantCustomId);
    },
  },
});
