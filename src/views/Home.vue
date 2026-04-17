<template>
  <div class="home-container">
    <!-- 侧边栏 -->
    <el-aside width="200px" class="sidebar">
      <div class="logo">
        <span>📦</span>
        <span>ERP系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical-demo"
        :background-color="'#001529'"
        :text-color="'rgba(255, 255, 255, 0.65)'"
        :active-text-color="'#fff'"
        @select="handleMenuSelect"
      >
        <!-- 首页 -->
        <el-menu-item index="/home">
          <el-icon><DataAnalysis /></el-icon>
          <span>首页</span>
        </el-menu-item>

        <!-- 系统管理 -->
        <el-sub-menu index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>权限中心</span>
          </template>
          <el-menu-item index="/auth/user">用户管理</el-menu-item>
          <el-menu-item index="/auth/dept">部门管理</el-menu-item>
        </el-sub-menu>

        <!-- 基础数据 -->
        <el-sub-menu index="basic">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>基础数据</span>
          </template>
          <el-menu-item index="/basic/product">物料管理</el-menu-item>
          <el-menu-item index="/basic/customer">客户管理</el-menu-item>
          <el-menu-item index="/basic/supplier">供应商管理</el-menu-item>
          <el-menu-item index="/basic/warehouse">仓库管理</el-menu-item>
        </el-sub-menu>

        <!-- 采购管理 -->
        <el-sub-menu index="purchase">
          <template #title>
            <el-icon><ShoppingCart /></el-icon>
            <span>采购管理</span>
          </template>
          <el-menu-item index="/purchase/apply">采购申请</el-menu-item>
          <el-menu-item index="/purchase/order">采购订单</el-menu-item>
          <el-menu-item index="/purchase/inbound">采购入库</el-menu-item>
        </el-sub-menu>

        <!-- 销售管理 -->
        <el-sub-menu index="sale">
          <template #title>
            <el-icon><Tickets /></el-icon>
            <span>销售管理</span>
          </template>
          <el-menu-item index="/sale/quote">销售报价</el-menu-item>
          <el-menu-item index="/sale/order">销售订单</el-menu-item>
          <el-menu-item index="/sale/outbound">销售出库</el-menu-item>
        </el-sub-menu>

        <!-- 库存管理 -->
        <el-sub-menu index="inventory">
          <template #title>
            <el-icon><Goods /></el-icon>
            <span>库存管理</span>
          </template>
          <el-menu-item index="/inventory/query">库存查询</el-menu-item>
          <el-menu-item index="/inventory/inbound">入库单管理</el-menu-item>
          <el-menu-item index="/inventory/outbound">出库单管理</el-menu-item>
          <el-menu-item index="/inventory/transfer">库存调拨</el-menu-item>
          <el-menu-item index="/inventory/check">库存盘点</el-menu-item>
        </el-sub-menu>

        <!-- 财务管理 -->
        <el-sub-menu index="finance">
          <template #title>
            <el-icon><Money /></el-icon>
            <span>财务管理</span>
          </template>
          <el-menu-item index="/finance/receivable">应收账款</el-menu-item>
          <el-menu-item index="/finance/payable">应付账款</el-menu-item>
          <el-menu-item index="/finance/receipt">收款单</el-menu-item>
          <el-menu-item index="/finance/payment">付款单</el-menu-item>
        </el-sub-menu>

        <!-- 系统管理 -->
        <el-sub-menu index="system-admin">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/role">角色管理</el-menu-item>
          <el-menu-item index="/system/menu">菜单管理</el-menu-item>
          <el-menu-item index="/system/tenant">租户管理</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <div class="main">
      <!-- 顶部导航栏 -->
      <div class="header">
        <div class="breadcrumb">
          <span class="breadcrumb-item" v-if="currentRouteName">{{
            currentRouteName
          }}</span>
        </div>
        <div class="user-info">
          <el-dropdown>
            <div
              style="
                display: flex;
                align-items: center;
                gap: 8px;
                cursor: pointer;
              "
            >
              <div class="user-avatar">管</div>
              <span class="user-name">{{ user.username }}</span>
              <span>▼</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人中心</el-dropdown-item>
                <el-dropdown-item @click="handleLogout"
                  >退出登录</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 内容区域 -->
      <div class="content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  Setting,
  DataAnalysis,
  ShoppingCart,
  Tickets,
  Goods,
  Money,
  Menu,
  ArrowDown,
} from '@element-plus/icons-vue';
import { clearTenantInfo } from '../utils/tenant';

const router = useRouter();
const route = useRoute();

const activeMenu = computed(() => {
  return route.path;
});

// 路由名称映射表
const routeNameMap = {
  '/home': '首页',
  '/auth/user': '系统管理 / 用户管理',
  '/system/role': '系统管理 / 角色管理',
  '/system/menu': '系统管理 / 菜单管理',
  '/system/tenant': '系统管理 / 租户管理',
  '/auth/dept': '系统管理 / 部门管理',
  '/basic/product': '基础数据 / 物料管理',
  '/basic/customer': '基础数据 / 客户管理',
  '/basic/supplier': '基础数据 / 供应商管理',
  '/basic/warehouse': '基础数据 / 仓库管理',
  '/purchase/apply': '采购管理 / 采购申请',
  '/purchase/order': '采购管理 / 采购订单',
  '/purchase/inbound': '采购管理 / 采购入库',
  '/sale/quote': '销售管理 / 销售报价',
  '/sale/order': '销售管理 / 销售订单',
  '/sale/outbound': '销售管理 / 销售出库',
  '/inventory/query': '库存管理 / 库存查询',
  '/inventory/inbound': '库存管理 / 入库单管理',
  '/inventory/outbound': '库存管理 / 出库单管理',
  '/inventory/transfer': '库存管理 / 库存调拨',
  '/inventory/check': '库存管理 / 库存盘点',
  '/finance/receivable': '财务管理 / 应收账款',
  '/finance/payable': '财务管理 / 应付账款',
  '/finance/receipt': '财务管理 / 收款单',
  '/finance/payment': '财务管理 / 付款单',
};

// 当前路由名称
const currentRouteName = computed(() => {
  return routeNameMap[route.path] || '';
});

const user = ref({
  username: 'admin',
});

const toggleSidebar = () => {
  // 侧边栏折叠功能
};

const handleMenuSelect = (key) => {
  try {
    router.push(key);
  } catch (error) {
    console.error('路由导航错误:', error);
    // 可以在这里添加错误处理逻辑，例如显示错误提示
  }
};

const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  clearTenantInfo(); // 清除租户信息
  localStorage.removeItem('tenantList_cache'); // 清除租户列表缓存
  router.push('/login');
};

const navigateTo = (path) => {
  router.push(path);
};

onMounted(() => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    user.value = JSON.parse(userStr);
  }
});
</script>

<style scoped>
.home-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: var(--sidebar-width);
  background-color: #001529;
  color: #fff;
  height: 100%;
  flex-shrink: 0;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  overflow-y: auto;
  transition: var(--transition);
}

.logo {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #002140;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  gap: var(--spacing-sm);
}

.el-menu-vertical-demo {
  height: calc(100% - var(--header-height));
  background-color: #001529;
  padding: 8px 0;
}

.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: var(--sidebar-width);
}

.el-menu {
  border-right: none;
  background-color: #001529;
}

.el-menu-item {
  color: rgba(255, 255, 255, 0.65);
  height: 48px;
  line-height: 48px;
  padding: 0 24px;
  margin: 0;
  border-radius: 0;
}

.el-menu-item:hover,
.el-menu-item.is-active {
  background-color: var(--primary-color);
  color: #fff;
}

.el-sub-menu__title {
  color: rgba(255, 255, 255, 0.65);
  height: 48px;
  line-height: 48px;
  padding: 0 24px;
  margin: 0;
  border-radius: 0;
}

.el-sub-menu__title:hover {
  background-color: var(--primary-color);
  color: #fff;
}

.el-sub-menu .el-menu {
  background-color: #001529 !important;
}

.el-sub-menu .el-menu-item {
  padding: 0 24px 0 44px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.65) !important;
}

.el-sub-menu .el-menu-item:hover,
.el-sub-menu .el-menu-item.is-active {
  background-color: var(--primary-color) !important;
  color: #fff !important;
}

.el-menu--popup {
  background-color: #001529 !important;
  border: none !important;
}

.el-menu--popup .el-menu-item {
  color: rgba(255, 255, 255, 0.65) !important;
}

.el-menu--popup .el-menu-item:hover,
.el-menu--popup .el-menu-item.is-active {
  background-color: var(--primary-color) !important;
  color: #fff !important;
}

.el-sub-menu__title span {
  color: rgba(255, 255, 255, 0.65);
}

.el-menu-item-group__title {
  padding: 12px 24px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
  line-height: 1;
  margin: 0;
}

.main {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  transition: var(--transition);
  min-width: 0;
  overflow: hidden;
}

.header {
  height: var(--header-height);
  background-color: var(--bg-white);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--content-padding);
  box-shadow: var(--shadow);
  position: sticky;
  top: 0;
  z-index: 100;
}

.breadcrumb {
  display: flex;
  align-items: center;
  font-size: var(--font-size-base);
}

.breadcrumb-item {
  color: var(--text-secondary);
}

.breadcrumb-item:not(:last-child)::after {
  content: '/';
  margin: 0 var(--spacing-sm);
  color: var(--text-light);
}

.breadcrumb-item:last-child {
  color: var(--text-color);
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-base);
}

.user-name {
  margin-right: var(--spacing-sm);
  color: var(--text-color);
}

.content {
  padding: var(--content-padding);
  flex: 1;
  background-color: var(--bg-color);
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
}

/* 统计卡片 */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.stat-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-sm);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow);
  transition: var(--transition);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.stat-card-title {
  font-size: var(--font-size-base);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-sm);
}

.stat-card-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: var(--spacing-xs);
}

.stat-card-footer {
  font-size: var(--font-size-sm);
  color: var(--text-light);
}

.stat-card-footer .up {
  color: var(--success-color);
}

.stat-card-footer .down {
  color: var(--danger-color);
}

/* 快捷操作 */
.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.quick-action {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-sm);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: var(--transition);
}

.quick-action:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.quick-action-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--border-radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: var(--spacing-md);
  font-size: 24px;
}

.quick-action-icon.blue {
  background-color: #e6f7ff;
  color: var(--primary-color);
}

.quick-action-icon.green {
  background-color: #f6ffed;
  color: var(--success-color);
}

.quick-action-icon.orange {
  background-color: #fff7e6;
  color: var(--warning-color);
}

.quick-action-icon.purple {
  background-color: #f9f0ff;
  color: var(--purple-color);
}

.quick-action-content h4 {
  font-size: var(--font-size-base);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xs);
  margin-top: 0;
}

.quick-action-content p {
  font-size: var(--font-size-sm);
  color: var(--text-light);
  margin: 0;
}

/* 仪表板行 */
.dashboard-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

/* 图表占位符 */
.chart-placeholder {
  height: 250px;
  background: linear-gradient(180deg, #e6f7ff 0%, var(--bg-color) 100%);
  border-radius: var(--border-radius-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-light);
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  height: 150px;
  margin-bottom: var(--spacing-md);
}

.bar {
  width: 30px;
  background: linear-gradient(
    180deg,
    var(--primary-color) 0%,
    var(--primary-hover) 100%
  );
  border-radius: var(--border-radius-sm) var(--border-radius-sm) 0 0;
}

.chart-labels {
  display: flex;
  gap: 40px;
  font-size: var(--font-size-sm);
}

/* 标签页 */
.tabs {
  display: flex;
  gap: var(--spacing-md);
}

.tab-item {
  font-size: var(--font-size-base);
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
  transition: var(--transition);
}

.tab-item.active {
  color: var(--primary-color);
  border-bottom-color: var(--primary-color);
}

/* 待办事项 */
.todo-list {
  padding: 0 var(--spacing-lg);
}

.todo-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--border-color);
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-icon {
  width: 24px;
  height: 24px;
  border-radius: var(--border-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  margin-right: var(--spacing-md);
  flex-shrink: 0;
}

.todo-icon.red {
  background-color: #fff1f0;
  color: var(--danger-color);
}

.todo-icon.orange {
  background-color: #fff7e6;
  color: var(--warning-color);
}

.todo-icon.blue {
  background-color: #e6f7ff;
  color: var(--primary-color);
}

.todo-icon.green {
  background-color: #f6ffed;
  color: var(--success-color);
}

.todo-content {
  flex: 1;
}

.todo-title {
  font-size: var(--font-size-base);
  color: var(--text-color);
  margin-bottom: var(--spacing-xs);
}

.todo-desc {
  font-size: var(--font-size-sm);
  color: var(--text-light);
}

.todo-time {
  font-size: var(--font-size-sm);
  color: var(--text-light);
  flex-shrink: 0;
}

/* 销售排行 */
.rank-list {
  padding: 0 var(--spacing-lg);
}

.rank-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--border-color);
}

.rank-item:last-child {
  border-bottom: none;
}

.rank-num {
  width: 24px;
  height: 24px;
  border-radius: var(--border-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  font-weight: 600;
  margin-right: var(--spacing-md);
  background-color: var(--bg-color);
  color: var(--text-secondary);
  flex-shrink: 0;
}

.rank-num.top1 {
  background-color: #fff1f0;
  color: var(--danger-color);
}

.rank-num.top2 {
  background-color: #fff7e6;
  color: var(--warning-color);
}

.rank-num.top3 {
  background-color: #fffbe6;
  color: #faad14;
}

.rank-name {
  flex: 1;
  font-size: var(--font-size-base);
  color: var(--text-color);
}

.rank-value {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--primary-color);
  flex-shrink: 0;
}

/* 系统公告 */
.notice-list {
  padding: 0 var(--spacing-lg);
}

.notice-item {
  display: flex;
  align-items: flex-start;
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--border-color);
}

.notice-item:last-child {
  border-bottom: none;
}

.notice-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--primary-color);
  margin-top: 6px;
  margin-right: var(--spacing-md);
  flex-shrink: 0;
}

.notice-content {
  flex: 1;
}

.notice-title {
  font-size: var(--font-size-base);
  color: var(--text-color);
  margin-bottom: var(--spacing-xs);
  cursor: pointer;
  transition: var(--transition);
}

.notice-title:hover {
  color: var(--primary-color);
}

.notice-time {
  font-size: var(--font-size-sm);
  color: var(--text-light);
}

/* 快捷入口 */
.shortcuts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-sm);
  padding: 0 var(--spacing-lg);
}

.shortcut-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--bg-color);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: var(--transition);
}

.shortcut-item:hover {
  background-color: #e6f7ff;
  transform: translateY(-2px);
}

.shortcut-icon {
  font-size: 24px;
  margin-bottom: var(--spacing-sm);
  color: var(--text-secondary);
}

.shortcut-name {
  font-size: 13px;
  color: var(--text-secondary);
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .quick-actions {
    grid-template-columns: repeat(2, 1fr);
  }

  .shortcuts {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 1200px) {
  .dashboard-row {
    grid-template-columns: 1fr;
  }

  .stat-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .main {
    margin-left: 0;
  }

  .stat-cards {
    grid-template-columns: 1fr;
  }

  .quick-actions {
    grid-template-columns: 1fr;
  }

  .shortcuts {
    grid-template-columns: repeat(2, 1fr);
  }

  .header {
    padding: 0 var(--spacing-md);
  }

  .breadcrumb {
    font-size: var(--font-size-sm);
  }

  .user-name {
    display: none;
  }
}

@media (max-width: 576px) {
  .content {
    padding: var(--spacing-md);
  }

  .stat-card {
    padding: var(--spacing-md);
  }

  .quick-action {
    padding: var(--spacing-md);
  }

  .quick-action-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }

  .shortcuts {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-xs);
  }

  .shortcut-item {
    padding: var(--spacing-sm);
  }

  .shortcut-icon {
    font-size: 20px;
  }

  .shortcut-name {
    font-size: 12px;
  }
}
</style>
