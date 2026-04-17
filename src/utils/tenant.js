// 租户上下文管理 - 优化版

const TENANT_ID_KEY = 'tenantId';
const TENANT_CUSTOM_ID_KEY = 'tenantCustomId';
const TENANT_INFO_KEY = 'tenantInfo';

/**
 * 获取租户自定义ID (tenantCustomId)
 * 这是租户的唯一业务标识，如 "TENANT001"
 */
export const getTenantCustomId = () => {
  return localStorage.getItem(TENANT_CUSTOM_ID_KEY) || '';
};

/**
 * 设置租户自定义ID
 */
export const setTenantCustomId = (tenantCustomId) => {
  if (tenantCustomId) {
    localStorage.setItem(TENANT_CUSTOM_ID_KEY, tenantCustomId);
  }
};

/**
 * 获取租户数字ID (兼容旧代码)
 * @deprecated 建议使用 getTenantCustomId
 */
export const getTenantId = () => {
  return localStorage.getItem(TENANT_ID_KEY) || '1';
};

/**
 * 设置租户数字ID (兼容旧代码)
 * @deprecated 建议使用 setTenantCustomId
 */
export const setTenantId = (tenantId) => {
  if (tenantId) {
    localStorage.setItem(TENANT_ID_KEY, String(tenantId));
  }
};

/**
 * 获取租户信息
 */
export const getTenantInfo = () => {
  const tenantInfoStr = localStorage.getItem(TENANT_INFO_KEY);
  try {
    return tenantInfoStr ? JSON.parse(tenantInfoStr) : null;
  } catch {
    return null;
  }
};

/**
 * 设置租户信息
 */
export const setTenantInfo = (tenantInfo) => {
  if (tenantInfo) {
    localStorage.setItem(TENANT_INFO_KEY, JSON.stringify(tenantInfo));
    // 同时更新ID
    if (tenantInfo.tenantCustomId) {
      setTenantCustomId(tenantInfo.tenantCustomId);
    }
    if (tenantInfo.id) {
      setTenantId(tenantInfo.id);
    }
  }
};

/**
 * 清除租户信息
 */
export const clearTenantInfo = () => {
  localStorage.removeItem(TENANT_ID_KEY);
  localStorage.removeItem(TENANT_CUSTOM_ID_KEY);
  localStorage.removeItem(TENANT_INFO_KEY);
};

/**
 * 初始化租户信息（登录后调用）
 */
export const initTenant = (userInfo) => {
  if (userInfo) {
    // 优先使用 tenantCustomId，如果没有则使用 tenantId
    const customId = userInfo.tenantCustomId || userInfo.tenantCode;
    const numericId = userInfo.tenantId || userInfo.id;

    if (customId) {
      setTenantCustomId(customId);
    }
    if (numericId) {
      setTenantId(numericId);
    }

    setTenantInfo({
      id: numericId,
      tenantCustomId: customId,
      tenantName: userInfo.tenantName,
      ...userInfo,
    });
  }
};

/**
 * 租户上下文对象
 */
export const tenantContext = {
  get tenantId() {
    return getTenantId();
  },
  get tenantCustomId() {
    return getTenantCustomId();
  },
  get tenantInfo() {
    return getTenantInfo();
  },
  set tenantInfo(info) {
    setTenantInfo(info);
  },
  init(userInfo) {
    initTenant(userInfo);
  },
  clear() {
    clearTenantInfo();
  },
};

export default tenantContext;
