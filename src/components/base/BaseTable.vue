<template>
  <div class="base-table">
    <div class="table-scroll-wrapper">
      <el-table
        v-loading="loading"
        element-loading-text="加载中..."
        :data="data"
        :height="height"
        :max-height="maxHeight"
        :stripe="stripe"
        :border="border"
        :size="size"
        :fit="fit"
        :show-header="showHeader"
        :highlight-current-row="highlightCurrentRow"
        :current-row-key="currentRowKey"
        :row-key="rowKey"
        :select-on-indeterminate="selectOnIndeterminate"
        :show-overflow-tooltip="showOverflowTooltip"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        @current-change="handleCurrentChange"
      >
        <!-- 选择列 -->
        <el-table-column
          v-if="showSelection"
          type="selection"
          width="55"
          :reserve-selection="reserveSelection"
        />

        <!-- 索引列 -->
        <el-table-column
          v-if="showIndex"
          type="index"
          width="60"
          :index="indexMethod"
        />

        <!-- 自定义列 -->
        <slot></slot>

        <!-- 操作列 -->
        <el-table-column
          v-if="showAction"
          label="操作"
          :width="actionWidth"
          fixed="right"
        >
          <template #default="scope">
            <slot name="action" :row="scope.row" :index="scope.$index"></slot>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 空数据状态 -->
    <div v-if="!loading && data.length === 0" class="empty-state">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// 定义属性
const props = defineProps({
  // 表格数据
  data: {
    type: Array,
    default: () => [],
  },
  // 加载状态
  loading: {
    type: Boolean,
    default: false,
  },
  // 表格高度
  height: {
    type: [String, Number],
    default: '',
  },
  // 表格最大高度
  maxHeight: {
    type: [String, Number],
    default: '',
  },
  // 是否显示斑马纹
  stripe: {
    type: Boolean,
    default: true,
  },
  // 是否显示边框
  border: {
    type: Boolean,
    default: true,
  },
  // 表格大小
  size: {
    type: String,
    default: 'default',
    validator: (value) => ['large', 'default', 'small'].includes(value),
  },
  // 是否适应容器
  fit: {
    type: Boolean,
    default: true,
  },
  // 是否显示表头
  showHeader: {
    type: Boolean,
    default: true,
  },
  // 是否高亮当前行
  highlightCurrentRow: {
    type: Boolean,
    default: false,
  },
  // 当前行的key
  currentRowKey: {
    type: [String, Number],
    default: '',
  },
  // 行的key
  rowKey: {
    type: [String, Function],
    default: '',
  },
  // 是否显示选择列
  showSelection: {
    type: Boolean,
    default: false,
  },
  // 是否显示索引列
  showIndex: {
    type: Boolean,
    default: false,
  },
  // 索引方法
  indexMethod: {
    type: Function,
    default: (index) => index + 1,
  },
  // 是否显示操作列
  showAction: {
    type: Boolean,
    default: false,
  },
  // 操作列宽度
  actionWidth: {
    type: [String, Number],
    default: '200',
  },
  // 是否在多选模式下，当表格仅有一行时，点击该行也会触发表格的选择或取消选择
  selectOnIndeterminate: {
    type: Boolean,
    default: true,
  },
  // 跨页时是否保留选择
  reserveSelection: {
    type: Boolean,
    default: false,
  },
  // 是否显示内容溢出时的tooltip
  showOverflowTooltip: {
    type: Boolean,
    default: true,
  },
});

// 定义事件
const emit = defineEmits(['selection-change', 'row-click', 'current-change']);

// 处理选择变化
const handleSelectionChange = (val) => {
  emit('selection-change', val);
};

// 处理行点击
const handleRowClick = (row, column, event) => {
  emit('row-click', row, column, event);
};

// 处理当前行变化
const handleCurrentChange = (currentRow, oldCurrentRow) => {
  emit('current-change', currentRow, oldCurrentRow);
};
</script>

<style scoped>
.base-table {
  width: 100%;
  overflow: hidden;
}

.table-scroll-wrapper {
  width: 100%;
  overflow-x: auto;
  overflow-y: auto;
}

.table-scroll-wrapper::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-scroll-wrapper::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-scroll-wrapper::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.table-scroll-wrapper::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}
</style>
