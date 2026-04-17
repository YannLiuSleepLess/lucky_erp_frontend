<template>
  <div class="base-pagination">
    <div class="pagination-info" v-if="showInfo">共 {{ total }} 条记录</div>
    <el-pagination
      :current-page="currentPage"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :layout="layout"
      :total="total"
      :disabled="disabled"
      :background="background"
      :pager-count="pagerCount"
      :hide-on-single-page="hideOnSinglePage"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

// 定义属性
const props = defineProps({
  // 当前页码
  currentPage: {
    type: Number,
    default: 1,
  },
  // 每页条数
  pageSize: {
    type: Number,
    default: 10,
  },
  // 总条数
  total: {
    type: Number,
    default: 0,
  },
  // 每页显示条数选择器选项
  pageSizes: {
    type: Array,
    default: () => [10, 20, 50, 100],
  },
  // 布局
  layout: {
    type: String,
    default: 'prev, pager, next, jumper, ->, sizes, total',
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false,
  },
  // 是否显示背景
  background: {
    type: Boolean,
    default: false,
  },
  // 页码按钮数量
  pagerCount: {
    type: Number,
    default: 7,
    validator: (value) => value >= 5 && value <= 21 && value % 2 === 1,
  },
  // 只有一页时是否隐藏
  hideOnSinglePage: {
    type: Boolean,
    default: false,
  },
  // 是否显示信息
  showInfo: {
    type: Boolean,
    default: true,
  },
});

// 定义事件
const emit = defineEmits(['size-change', 'current-change']);

// 处理每页条数变化
const handleSizeChange = (size) => {
  emit('size-change', size);
};

// 处理当前页码变化
const handleCurrentChange = (current) => {
  emit('current-change', current);
};
</script>

<style scoped>
.base-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding: 10px 0;
}

.pagination-info {
  font-size: 14px;
  color: #606266;
}
</style>
