<template>
  <div class="inventory-query-container">
    <div class="content">
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">物料</label>
              <el-autocomplete
                v-model="searchForm.materialName"
                :fetch-suggestions="queryMaterials"
                placeholder="请输入物料名称或编码"
                :trigger-on-focus="true"
                @select="handleSelectMaterial"
                @input="handleMaterialInput"
              >
                <template #default="{ item }">
                  <div class="material-item">
                    <div class="material-name">{{ item.materialName }}</div>
                    <div class="material-code">编码: {{ item.materialCode }}</div>
                  </div>
                </template>
              </el-autocomplete>
            </div>
            <div class="search-item">
              <label class="search-label">仓库</label>
              <el-autocomplete
                v-model="searchForm.warehouseName"
                :fetch-suggestions="queryWarehouses"
                placeholder="请输入仓库名称或编码"
                :trigger-on-focus="true"
                @select="handleSelectWarehouse"
                @input="handleWarehouseInput"
              >
                <template #default="{ item }">
                  <div class="warehouse-item">
                    <div class="warehouse-name">{{ item.warehouseName }}</div>
                    <div class="warehouse-code">编码: {{ item.warehouseCode }}</div>
                  </div>
                </template>
              </el-autocomplete>
            </div>
            <div class="search-item">
              <label class="search-label">库存状态</label>
              <el-select
                v-model="searchForm.stockStatus"
                placeholder="请选择库存状态" style="width: 120px"
              >
                <el-option label="全部" value="" />
                <el-option label="正常" value="1" />
                <el-option label="低于安全库存" value="2" />
                <el-option label="高于预警库存" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">批次号</label>
              <el-input
                v-model="searchForm.batchNo"
                placeholder="请输入批次号"
              />
            </div>
            <div class="search-btns">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="resetForm">重置</el-button>
            </div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <div class="toolbar">
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>
          <div class="table-container">
            <BaseTable
              :data="inventoryList"
              :show-action="true"
              action-width="100"
            >
              <el-table-column prop="id" label="ID" width="100" />
              <el-table-column prop="materialCode" label="物料编码" />
              <el-table-column prop="materialName" label="物料名称" />
              <el-table-column prop="spec" label="规格型号" />
              <el-table-column prop="unit" label="单位" />
              <el-table-column prop="warehouseName" label="仓库" />
              <el-table-column prop="currentQuantity" label="当前库存" />
              <el-table-column prop="safetyStock" label="安全库存" />
              <el-table-column prop="stockStatus" label="库存状态" width="120">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.stockStatus)">
                    {{ getStatusText(scope.row.stockStatus) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="batchNo" label="批次号" />
              <template #action="{ row }">
                <div class="action-btns">
                  <el-button link @click="handleDetail(row)">明细</el-button>
                </div>
              </template>
            </BaseTable>
          </div>
          <BasePagination
            :current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { inventoryApi } from '@/api/inventory';
import { materialApi, warehouseApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  materialId: '',
  materialName: '',
  warehouseId: '',
  warehouseName: '',
  stockStatus: '',
  batchNo: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const inventoryList = ref([]);

// 获取状态类型
const getStatusType = (stockStatus) => {
  const statusMap = {
    1: 'success',
    2: 'warning',
    3: 'info',
  };
  return statusMap[stockStatus] || 'info';
};

// 获取状态文本
const getStatusText = (stockStatus) => {
  switch (stockStatus) {
    case 1:
      return '正常';
    case 2:
      return '低于安全库存';
    case 3:
      return '高于预警库存';
    default:
      return '';
  }
};

// 分页API调用
const { loading: listLoading, execute: getInventoryList } = usePaginationApi(
  async () => {
    try {
      const requestParams = {};
      
      if (searchForm.materialId) {
        requestParams.materialId = searchForm.materialId;
      }
      if (searchForm.warehouseId) {
        requestParams.warehouseId = searchForm.warehouseId;
      }
      if (searchForm.stockStatus) {
        requestParams.stockStatus = Number(searchForm.stockStatus);
      }
      if (searchForm.batchNo) {
        requestParams.batchNo = searchForm.batchNo;
      }
      requestParams.pageNum = currentPage.value;
      requestParams.pageSize = pageSize.value;
      
      const response = await inventoryApi.getPage(requestParams);
      if (response && response.code === 200) {
        inventoryList.value = response.data.list || [];
        total.value = parseInt(response.data.total) || 0;
      } else {
        ElMessage.error(response?.msg || '获取库存列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取库存列表失败:', error);
      ElMessage.error('获取库存列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  getInventoryList();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getInventoryList();
};

// 导出
const handleExport = () => {
  try {
    // 实际项目中这里会调用导出API
    ElMessage.success('导出成功');
  } catch (error) {
    console.error('导出失败:', error);
    ElMessage.error('导出失败');
  }
};

// 查看明细
const handleDetail = (row) => {
  // 查看明细逻辑
  console.log('查看库存明细:', row);
};

// 查询物料
const queryMaterials = async (queryString, callback) => {
  try {
    const res = await materialApi.search(queryString);
    if (res.code === 200) {
      const suggestions = res.data.map((item) => ({
        value: item.materialName,
        label: `${item.materialName} (${item.materialCode})`,
        id: item.id,
        materialName: item.materialName,
        materialCode: item.materialCode,
      }));
      callback(suggestions);
    } else {
      callback([]);
    }
  } catch (error) {
    console.error('查询物料失败:', error);
    callback([]);
  }
};

// 选择物料
const handleSelectMaterial = (item) => {
  searchForm.materialId = item.id;
  searchForm.materialName = item.materialName;
};

// 物料输入变化时清空ID
const handleMaterialInput = (val) => {
  if (!val) {
    searchForm.materialId = '';
  }
};

// 查询仓库
const queryWarehouses = async (queryString, callback) => {
  try {
    const res = await warehouseApi.search(queryString);
    if (res.code === 200) {
      const suggestions = res.data.map((item) => ({
        value: item.warehouseName,
        label: `${item.warehouseName} (${item.warehouseCode})`,
        id: item.id,
        warehouseName: item.warehouseName,
        warehouseCode: item.warehouseCode,
      }));
      callback(suggestions);
    } else {
      callback([]);
    }
  } catch (error) {
    console.error('查询仓库失败:', error);
    callback([]);
  }
};

// 选择仓库
const handleSelectWarehouse = (item) => {
  searchForm.warehouseId = item.id;
  searchForm.warehouseName = item.warehouseName;
};

// 仓库输入变化时清空ID
const handleWarehouseInput = (val) => {
  if (!val) {
    searchForm.warehouseId = '';
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getInventoryList();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getInventoryList();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getInventoryList();
  }
});
</script>

<style scoped>
.inventory-query-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.content {
  width: 100%;
}

.card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  overflow: hidden;
}

.card-body {
  padding: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-label {
  font-size: 14px;
  color: #666;
  white-space: nowrap;
}

.search-btns {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.toolbar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  gap: 10px;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}

.pagination-info {
  font-size: 14px;
  color: #666;
}

.pagination-btns {
  display: flex;
  align-items: center;
}

.action-btns {
  display: flex;
  gap: 10px;
}

/* 物料选择下拉项样式 */
.material-item {
  padding: 8px 0;
}

.material-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.material-code {
  font-size: 12px;
  color: #999;
}

/* 仓库选择下拉项样式 */
.warehouse-item {
  padding: 8px 0;
}

.warehouse-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.warehouse-code {
  font-size: 12px;
  color: #999;
}
</style>
