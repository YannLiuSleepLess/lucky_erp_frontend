// 租户相关的自定义钩子
import { computed } from 'vue';
import { useTenantStore } from '../stores/tenantStore';

/**
 * 租户相关的自定义钩子
 * @returns {Object} - 包含租户相关状态和方法的对象
 */
export function useTenant() {
  const tenantStore = useTenantStore();

  // 租户ID
  const tenantId = computed(() => tenantStore.tenantId);

  // 租户自定义ID
  const tenantCustomId = computed(() => tenantStore.tenantCustomId);

  // 租户信息
  const tenantInfo = computed(() => tenantStore.tenantInfo);

  /**
   * 设置租户信息
   * @param {Object} tenantInfo - 租户信息
   */
  const setTenantInfo = (tenantInfo) => {
    tenantStore.setTenantInfo(tenantInfo);
  };

  /**
   * 设置租户ID
   * @param {String} tenantId - 租户ID
   */
  const setTenantId = (tenantId) => {
    tenantStore.setTenantId(tenantId);
  };

  /**
   * 设置租户自定义ID
   * @param {String} tenantCustomId - 租户自定义ID
   */
  const setTenantCustomId = (tenantCustomId) => {
    tenantStore.setTenantCustomId(tenantCustomId);
  };

  /**
   * 初始化租户信息
   * @param {String} tenantId - 租户ID
   * @param {String} tenantCustomId - 租户自定义ID
   */
  const initTenantInfo = (tenantId, tenantCustomId) => {
    tenantStore.initTenantInfo(tenantId, tenantCustomId);
  };

  /**
   * 清除租户信息
   */
  const clearTenantInfo = () => {
    tenantStore.clearTenantInfo();
  };

  return {
    tenantId,
    tenantCustomId,
    tenantInfo,
    setTenantInfo,
    setTenantId,
    setTenantCustomId,
    initTenantInfo,
    clearTenantInfo,
  };
}
