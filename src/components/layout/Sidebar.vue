<template>
  <div class="sidebar" :class="{ collapsed: collapsed }">
    <!-- Logo -->
    <div class="logo">
      <img src="../../assets/vite.svg" alt="Logo" class="logo-img" />
      <span v-if="!collapsed" class="logo-text">ERP系统</span>
    </div>

    <!-- 菜单 -->
    <el-menu
      :default-active="activeMenu"
      class="sidebar-menu"
      :collapse="collapsed"
      :collapse-transition="false"
      router
    >
      <!-- 仪表盘 -->
      <el-menu-item index="/home">
        <el-icon><i-ep-home /></el-icon>
        <template #title>仪表盘</template>
      </el-menu-item>

      <!-- 系统管理 -->
      <el-sub-menu index="system">
        <template #title>
          <el-icon><i-ep-setting /></el-icon>
          <span>系统管理</span>
        </template>
        <el-menu-item index="/auth/user">用户管理</el-menu-item>
        <el-menu-item index="/auth/dept">部门管理</el-menu-item>
        <el-menu-item index="/system/role">角色管理</el-menu-item>
        <el-menu-item index="/system/menu">菜单管理</el-menu-item>
        <el-menu-item index="/system/tenant">租户管理</el-menu-item>
      </el-sub-menu>

      <!-- 基础数据 -->
      <el-sub-menu index="basic">
        <template #title>
          <el-icon><i-ep-document /></el-icon>
          <span>基础数据</span>
        </template>
        <el-menu-item index="/basic/product">产品管理</el-menu-item>
        <el-menu-item index="/basic/customer">客户管理</el-menu-item>
        <el-menu-item index="/basic/supplier">供应商管理</el-menu-item>
        <el-menu-item index="/basic/warehouse">仓库管理</el-menu-item>
      </el-sub-menu>

      <!-- 采购管理 -->
      <el-sub-menu index="purchase">
        <template #title>
          <el-icon><i-ep-shopping-cart /></el-icon>
          <span>采购管理</span>
        </template>
        <el-menu-item index="/purchase/apply">采购申请</el-menu-item>
        <el-menu-item index="/purchase/order">采购订单</el-menu-item>
        <el-menu-item index="/purchase/inbound">采购入库</el-menu-item>
      </el-sub-menu>

      <!-- 销售管理 -->
      <el-sub-menu index="sale">
        <template #title>
          <el-icon><i-ep-sold-out /></el-icon>
          <span>销售管理</span>
        </template>
        <el-menu-item index="/sale/quote">销售报价</el-menu-item>
        <el-menu-item index="/sale/order">销售订单</el-menu-item>
        <el-menu-item index="/sale/outbound">销售出库</el-menu-item>
      </el-sub-menu>

      <!-- 库存管理 -->
      <el-sub-menu index="inventory">
        <template #title>
          <el-icon><i-ep-box /></el-icon>
          <span>库存管理</span>
        </template>
        <el-menu-item index="/inventory/query">库存查询</el-menu-item>
        <el-menu-item index="/inventory/inbound">库存入库</el-menu-item>
        <el-menu-item index="/inventory/outbound">库存出库</el-menu-item>
        <el-menu-item index="/inventory/transfer">库存调拨</el-menu-item>
        <el-menu-item index="/inventory/check">库存盘点</el-menu-item>
      </el-sub-menu>

      <!-- 财务管理 -->
      <el-sub-menu index="finance">
        <template #title>
          <el-icon><i-ep-money /></el-icon>
          <span>财务管理</span>
        </template>
        <el-menu-item index="/finance/payable">应付账款</el-menu-item>
        <el-menu-item index="/finance/receivable">应收账款</el-menu-item>
        <el-menu-item index="/finance/payment">付款管理</el-menu-item>
        <el-menu-item index="/finance/receipt">收款管理</el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';

// 定义属性
const props = defineProps({
  // 侧边栏折叠状态
  collapsed: {
    type: Boolean,
    default: false,
  },
});

// 定义事件
const emit = defineEmits(['toggle-collapse']);

// 当前路由
const route = useRoute();

// 当前激活的菜单
const activeMenu = ref('/home');

// 监听路由变化
onMounted(() => {
  updateActiveMenu();
});

// 更新激活的菜单
const updateActiveMenu = () => {
  activeMenu.value = route.path;
};
</script>

<style scoped>
.sidebar {
  width: 240px;
  height: 100vh;
  background-color: #001529;
  color: #fff;
  transition: all 0.3s;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 64px;
}

.logo {
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: 64px;
  border-bottom: 1px solid #1f2d3d;
}

.logo-img {
  width: 32px;
  height: 32px;
  margin-right: 12px;
}

.logo-text {
  font-size: 18px;
  font-weight: 500;
  white-space: nowrap;
}

.sidebar-menu {
  border-right: none;
  height: calc(100vh - 64px);
  overflow-y: auto;
}

.sidebar-menu .el-menu-item {
  height: 56px;
  line-height: 56px;
  margin: 0;
  border-radius: 0;
}

.sidebar-menu .el-sub-menu__title {
  height: 56px;
  line-height: 56px;
  margin: 0;
  border-radius: 0;
}

.sidebar-menu .el-menu-item:hover,
.sidebar-menu .el-sub-menu__title:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.sidebar-menu .el-menu-item.is-active {
  background-color: #1890ff;
}
</style>
