import { defineStore } from 'pinia';

// 采购状态管理
export const usePurchaseStore = defineStore('purchase', {
  state: () => ({
    // 采购申请列表
    applyList: [],
    // 采购订单列表
    orderList: [],
    // 采购入库列表
    inboundList: [],
    // 当前选中的采购申请
    currentApply: null,
    // 当前选中的采购订单
    currentOrder: null,
    // 当前选中的采购入库
    currentInbound: null,
    // 分页信息
    pagination: {
      currentPage: 1,
      pageSize: 10,
      total: 0,
    },
  }),

  getters: {
    getApplyList: (state) => state.applyList,
    getOrderList: (state) => state.orderList,
    getInboundList: (state) => state.inboundList,
    getCurrentApply: (state) => state.currentApply,
    getCurrentOrder: (state) => state.currentOrder,
    getCurrentInbound: (state) => state.currentInbound,
    getPagination: (state) => state.pagination,
  },

  actions: {
    // 设置采购申请列表
    setApplyList(list, total) {
      this.applyList = list;
      this.pagination.total = total;
    },

    // 设置采购订单列表
    setOrderList(list, total) {
      this.orderList = list;
      this.pagination.total = total;
    },

    // 设置采购入库列表
    setInboundList(list, total) {
      this.inboundList = list;
      this.pagination.total = total;
    },

    // 设置当前采购申请
    setCurrentApply(apply) {
      this.currentApply = apply;
    },

    // 设置当前采购订单
    setCurrentOrder(order) {
      this.currentOrder = order;
    },

    // 设置当前采购入库
    setCurrentInbound(inbound) {
      this.currentInbound = inbound;
    },

    // 设置分页信息
    setPagination(currentPage, pageSize) {
      this.pagination.currentPage = currentPage;
      this.pagination.pageSize = pageSize;
    },

    // 重置状态
    resetState() {
      this.applyList = [];
      this.orderList = [];
      this.inboundList = [];
      this.currentApply = null;
      this.currentOrder = null;
      this.currentInbound = null;
      this.pagination = {
        currentPage: 1,
        pageSize: 10,
        total: 0,
      };
    },
  },
});
