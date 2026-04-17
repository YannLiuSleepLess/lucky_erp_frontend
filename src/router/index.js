import { createRouter, createWebHistory } from 'vue-router';
import {
  getTenantCustomId,
  getTenantId,
  clearTenantInfo,
} from '../utils/tenant';

// 白名单路由（无需登录）
const whiteList = ['/login'];

// 检查用户是否已登录
const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const tenantId = getTenantId() || getTenantCustomId();
  return !!token && !!tenantId;
};

const routes = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../views/dashboard/Index.vue'),
      },
      // 系统管理
      {
        path: '/auth/user',
        name: 'User',
        component: () => import('../views/auth/user.vue'),
      },
      {
        path: '/system/role',
        name: 'Role',
        component: () => import('../views/system/Role.vue'),
      },
      {
        path: '/system/menu',
        name: 'Menu',
        component: () => import('../views/system/Menu.vue'),
      },
      {
        path: '/system/tenant',
        name: 'Tenant',
        component: () => import('../views/system/Tenant.vue'),
      },
      {
        path: '/auth/dept',
        name: 'Dept',
        component: () => import('../views/auth/dept.vue'),
      },
      // 基础数据
      {
        path: '/basic/product',
        name: 'Product',
        component: () => import('../views/basic/Product.vue'),
      },
      {
        path: '/basic/customer',
        name: 'Customer',
        component: () => import('../views/basic/Customer.vue'),
      },
      {
        path: '/basic/supplier',
        name: 'Supplier',
        component: () => import('../views/basic/Supplier.vue'),
      },
      {
        path: '/basic/warehouse',
        name: 'Warehouse',
        component: () => import('../views/basic/Warehouse.vue'),
      },
      // 采购管理
      {
        path: '/purchase/apply',
        name: 'PurchaseApply',
        component: () => import('../views/purchase/Apply.vue'),
      },
      {
        path: '/purchase/order',
        name: 'PurchaseOrder',
        component: () => import('../views/purchase/Order.vue'),
      },
      {
        path: '/purchase/inbound',
        name: 'PurchaseInbound',
        component: () => import('../views/purchase/Inbound.vue'),
      },

      // 销售管理
      {
        path: '/sale/quote',
        name: 'SaleQuote',
        component: () => import('../views/sale/Quote.vue'),
      },
      {
        path: '/sale/order',
        name: 'SaleOrder',
        component: () => import('../views/sale/Order.vue'),
      },
      {
        path: '/sale/outbound',
        name: 'SaleOutbound',
        component: () => import('../views/sale/Outbound.vue'),
      },
      // 库存管理
      {
        path: '/inventory/query',
        name: 'InventoryQuery',
        component: () => import('../views/inventory/Query.vue'),
      },
      {
        path: '/inventory/inbound',
        name: 'InventoryInbound',
        component: () => import('../views/inventory/Inbound.vue'),
      },
      {
        path: '/inventory/outbound',
        name: 'InventoryOutbound',
        component: () => import('../views/inventory/Outbound.vue'),
      },
      {
        path: '/inventory/transfer',
        name: 'InventoryTransfer',
        component: () => import('../views/inventory/Transfer.vue'),
      },
      {
        path: '/inventory/check',
        name: 'InventoryCheck',
        component: () => import('../views/inventory/Check.vue'),
      },
      // 财务管理
      {
        path: '/finance/payable',
        name: 'FinancePayable',
        component: () => import('../views/finance/Payable.vue'),
      },
      {
        path: '/finance/receivable',
        name: 'FinanceReceivable',
        component: () => import('../views/finance/Receivable.vue'),
      },
      {
        path: '/finance/payment',
        name: 'FinancePayment',
        component: () => import('../views/finance/Payment.vue'),
      },
      {
        path: '/finance/receipt',
        name: 'FinanceReceipt',
        component: () => import('../views/finance/Receipt.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || 'ERP系统';

  // 检查是否在白名单中
  if (whiteList.includes(to.path)) {
    // 如果已登录且访问登录页，跳转到首页
    if (isAuthenticated() && to.path === '/login') {
      next('/home');
    } else {
      next();
    }
    return;
  }

  // 检查是否已登录
  if (!isAuthenticated()) {
    // 未登录，清除可能残留的租户信息
    clearTenantInfo();
    next('/login');
    return;
  }

  // 已登录，允许访问
  next();
});

// 全局错误处理
router.onError((error) => {
  console.error('路由错误:', error);
});

export default router;
