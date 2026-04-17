<template>
  <div class="breadcrumb">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="index">
        <router-link v-if="item.path" :to="item.path">{{
          item.title
        }}</router-link>
        <span v-else>{{ item.title }}</span>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';

// 当前路由
const route = useRoute();

// 路由映射表
const routeMap = {
  '/home': { title: '仪表盘' },
  '/auth/user': { title: '用户管理', parent: '/system' },
  '/auth/dept': { title: '部门管理', parent: '/system' },
  '/system/role': { title: '角色管理', parent: '/system' },
  '/system/menu': { title: '菜单管理', parent: '/system' },
  '/system/tenant': { title: '租户管理', parent: '/system' },
  '/basic/product': { title: '产品管理', parent: '/basic' },
  '/basic/customer': { title: '客户管理', parent: '/basic' },
  '/basic/supplier': { title: '供应商管理', parent: '/basic' },
  '/basic/warehouse': { title: '仓库管理', parent: '/basic' },
  '/purchase/apply': { title: '采购申请', parent: '/purchase' },
  '/purchase/order': { title: '采购订单', parent: '/purchase' },
  '/purchase/inbound': { title: '采购入库', parent: '/purchase' },
  '/sale/quote': { title: '销售报价', parent: '/sale' },
  '/sale/order': { title: '销售订单', parent: '/sale' },
  '/sale/outbound': { title: '销售出库', parent: '/sale' },
  '/inventory/query': { title: '库存查询', parent: '/inventory' },
  '/inventory/inbound': { title: '库存入库', parent: '/inventory' },
  '/inventory/outbound': { title: '库存出库', parent: '/inventory' },
  '/inventory/transfer': { title: '库存调拨', parent: '/inventory' },
  '/inventory/check': { title: '库存盘点', parent: '/inventory' },
  '/finance/payable': { title: '应付账款', parent: '/finance' },
  '/finance/receivable': { title: '应收账款', parent: '/finance' },
  '/finance/payment': { title: '付款管理', parent: '/finance' },
  '/finance/receipt': { title: '收款管理', parent: '/finance' },
};

// 父级路由映射
const parentRouteMap = {
  '/system': { title: '系统管理' },
  '/basic': { title: '基础数据' },
  '/purchase': { title: '采购管理' },
  '/sale': { title: '销售管理' },
  '/inventory': { title: '库存管理' },
  '/finance': { title: '财务管理' },
};

// 面包屑列表
const breadcrumbList = ref([]);

// 生成面包屑
const generateBreadcrumb = () => {
  const path = route.path;
  const list = [];

  // 获取当前路由信息
  const currentRoute = routeMap[path];
  if (currentRoute) {
    // 添加父级路由
    if (currentRoute.parent) {
      const parentRoute = parentRouteMap[currentRoute.parent];
      if (parentRoute) {
        list.push({
          title: parentRoute.title,
          path: currentRoute.parent,
        });
      }
    }

    // 添加当前路由
    list.push({
      title: currentRoute.title,
      path: path,
    });
  }

  breadcrumbList.value = list;
};

// 监听路由变化
watch(
  () => route.path,
  () => {
    generateBreadcrumb();
  }
);

// 初始化
onMounted(() => {
  generateBreadcrumb();
});
</script>

<style scoped>
.breadcrumb {
  padding: 12px 20px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
}
</style>
