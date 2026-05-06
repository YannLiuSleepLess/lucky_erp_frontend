import service from './axios';
import { API_PATHS } from './constants';

// 用户管理API
export const userApi = {
  // 创建用户
  createAndUpdate: (data) => {
    return service.post(`${API_PATHS.AUTH}/user`, data);
  },
  // 删除用户
  delete: (id) => {
    return service.delete(`${API_PATHS.AUTH}/user/${id}`);
  },
  // 根据ID获取用户
  getById: (id) => {
    return service.get(`${API_PATHS.AUTH}/user/${id}`);
  },
  // 根据用户名获取用户
  getByUsername: (username) => {
    return service.get(`${API_PATHS.AUTH}/user/username/${username}`);
  },
  // 根据角色ID获取用户列表
  getByRoleId: (roleId) => {
    return service.get(`${API_PATHS.AUTH}/user/role/${roleId}`);
  },
  // 根据租户ID获取用户列表
  getByTenantId: (tenantId) => {
    return service.get(`${API_PATHS.AUTH}/user/tenant/${tenantId}`);
  },
  // 分页查询用户
  getPage: (data) => {
    return service.post(`${API_PATHS.AUTH}/user/page`, data);
  },
  // 启用用户
  enable: (id) => {
    return service.put(`${API_PATHS.AUTH}/user/${id}/enable`);
  },
  // 禁用用户
  disable: (id) => {
    return service.put(`${API_PATHS.AUTH}/user/${id}/disable`);
  },
  // 根据关键词查询用户
  query: (data) => {
    return service.get(`${API_PATHS.AUTH}/user/query?keyword=${data.keyword}`);
  },
};

// 角色管理API
export const roleApi = {
  // 创建角色
  createOrUpdate: (data) => {
    return service.post(`${API_PATHS.AUTH}/role`, data);
  },
  // 删除角色
  delete: (id) => {
    return service.delete(`${API_PATHS.AUTH}/role/${id}`);
  },
  // 根据ID获取角色
  getById: (id) => {
    return service.get(`${API_PATHS.AUTH}/role/${id}`);
  },
  // 获取所有角色列表
  getAll: () => {
    return service.get(`${API_PATHS.AUTH}/role`);
  },
  // 根据菜单ID获取角色列表
  getByMenuId: (menuId) => {
    return service.get(`${API_PATHS.AUTH}/role/menu/${menuId}`);
  },
  // 根据租户ID获取角色列表
  getByTenantId: (tenantId) => {
    return service.get(`${API_PATHS.AUTH}/role/tenant/${tenantId}`);
  },
  // 为角色分配菜单权限
  assignMenus: (roleId, menuIds) => {
    return service.post(
      `${API_PATHS.AUTH}/role/assign-menus?roleId=${roleId}`,
      menuIds
    );
  },
  // 为角色分配用户
  assignUsers: (roleId, userIds) => {
    return service.post(
      `${API_PATHS.AUTH}/role/assign-users?roleId=${roleId}`,
      userIds
    );
  },
  // 启用角色
  enable: (id) => {
    return service.put(`${API_PATHS.AUTH}/role/${id}/enable`);
  },
  // 禁用角色
  disable: (id) => {
    return service.put(`${API_PATHS.AUTH}/role/${id}/disable`);
  },
  // 获取角色菜单权限
  getRoleMenus: (roleId) => {
    return service.get(`${API_PATHS.AUTH}/role/${roleId}/menus`);
  },
  // 根据关键词搜索角色
  search: (keyword) => {
    return service.get(`${API_PATHS.AUTH}/role/search`, {
      params: { keyword },
    });
  },
};

// 菜单管理API
export const menuApi = {
  // 创建菜单
  createOrUpdate: (data) => {
    return service.post(`${API_PATHS.AUTH}/menu`, data);
  },
  // 删除菜单
  delete: (id) => {
    return service.delete(`${API_PATHS.AUTH}/menu/${id}`);
  },
  // 根据ID获取菜单
  getById: (id) => {
    return service.get(`${API_PATHS.AUTH}/menu/${id}`);
  },
  // 根据父菜单ID获取子菜单列表
  getByParentId: (parentId) => {
    return service.get(`${API_PATHS.AUTH}/menu/parent/${parentId}`);
  },
  // 获取所有菜单列表
  getAll: () => {
    return service.get(`${API_PATHS.AUTH}/menu`);
  },
  // 根据租户ID获取菜单列表
  getByTenantId: (tenantId) => {
    return service.get(`${API_PATHS.AUTH}/menu/tenant/${tenantId}`);
  },
  // 启用菜单
  enable: (id) => {
    return service.put(`${API_PATHS.AUTH}/menu/${id}/enable`);
  },
  // 禁用菜单
  disable: (id) => {
    return service.put(`${API_PATHS.AUTH}/menu/${id}/disable`);
  },
};

// 租户管理API
export const tenantApi = {
  // 创建租户
  createOrUpdate: (data) => {
    return service.post(`${API_PATHS.AUTH}/tenant`, data);
  },
  // 删除租户
  delete: (id) => {
    return service.delete(`${API_PATHS.AUTH}/tenant/${id}`);
  },
  // 根据ID获取租户
  getById: (id) => {
    return service.get(`${API_PATHS.AUTH}/tenant/${id}`);
  },
  // 根据代码获取租户
  getByCode: (code) => {
    return service.get(`${API_PATHS.AUTH}/tenant/code/${code}`);
  },
  // 根据状态获取租户列表
  getByStatus: (status) => {
    return service.get(`${API_PATHS.AUTH}/tenant/status/${status}`);
  },
  // 获取所有租户列表
  getAll: () => {
    return service.get(`${API_PATHS.AUTH}/tenant`);
  },
  // 设置当前租户
  setCurrent: (tenantId) => {
    return service.post(`${API_PATHS.AUTH}/tenant/current/${tenantId}`);
  },
  // 获取当前租户
  getCurrent: () => {
    return service.get(`${API_PATHS.AUTH}/tenant/current`);
  },
  // 清除当前租户
  clearCurrent: () => {
    return service.post(`${API_PATHS.AUTH}/tenant/clear`);
  },
  // 启用租户
  enable: (id) => {
    return service.put(`${API_PATHS.AUTH}/tenant/${id}/enable`);
  },
  // 禁用租户
  disable: (id) => {
    return service.put(`${API_PATHS.AUTH}/tenant/${id}/disable`);
  },
};

// 部门管理API
export const deptApi = {
  // 创建部门
  createOrUpdate: (data) => {
    return service.post(`${API_PATHS.AUTH}/dept`, data);
  },
  // 删除部门
  delete: (id) => {
    return service.delete(`${API_PATHS.AUTH}/dept/${id}`);
  },
  // 根据ID获取部门
  getById: (id) => {
    return service.get(`${API_PATHS.AUTH}/dept/${id}`);
  },
  // 获取所有部门列表
  getAll: () => {
    return service.get(`${API_PATHS.AUTH}/dept`);
  },
  // 根据租户ID获取部门列表
  getByTenantId: (tenantId) => {
    return service.get(`${API_PATHS.AUTH}/dept/tenant/${tenantId}`);
  },
  // 分页查询部门
  getPage: (data) => {
    return service.post(`${API_PATHS.AUTH}/dept/page`, data);
  },
  // 启用部门
  enable: (id) => {
    return service.put(`${API_PATHS.AUTH}/dept/${id}/enable`);
  },
  // 禁用部门
  disable: (id) => {
    return service.put(`${API_PATHS.AUTH}/dept/${id}/disable`);
  },
};

// 登录认证API
export const authApi = {
  // 用户登录
  login: (data) => {
    return service.post(`${API_PATHS.AUTH}/login`, data);
  },
  // 刷新令牌
  refresh: () => {
    return service.post(`${API_PATHS.AUTH}/refresh`);
  },
  // 获取图形验证码
  getCaptcha: () => {
    return service.get(`${API_PATHS.AUTH}/captcha`);
  },
};
