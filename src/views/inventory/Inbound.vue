<template>
  <div class="inventory-inbound-container">
    <div class="content">
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">入库单号</label>
              <el-input
                v-model="searchForm.inboundNo"
                placeholder="请输入入库单号"
                style="width: 120px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">采购订单编码</label>
              <el-input
                v-model="searchForm.purchaseOrderNo"
                placeholder="请输入采购订单编码"
                style="width: 120px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">入库仓库</label>
              <el-autocomplete
                v-model="searchForm.warehouseName"
                :fetch-suggestions="queryWarehouses"
                placeholder="请输入仓库名称或编码"
                :trigger-on-focus="true"
                style="width: 160px"
                @select="handleSelectWarehouse"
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
              <label class="search-label">状态</label>
              <el-select
                v-model="searchForm.status"
                placeholder="全部" style="width: 80px"
              >
                <el-option label="全部" value="" />
                <el-option label="待入库" value="1" />
                <el-option label="已完成" value="2" />
                <el-option label="已取消" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">日期范围</label>
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 300px"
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
            <el-button type="primary" @click="handleAdd"
              >+ 新增入库单</el-button
            >
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>
          <BaseTable :data="inboundList" :show-action="true" action-width="180">
            <el-table-column prop="inboundNo" label="入库单号" />
            <el-table-column prop="purchaseOrderNo" label="采购订单编码" />
            <el-table-column prop="warehouseName" label="入库仓库" width="120" />
            <el-table-column prop="totalAmount" label="入库金额" />
            <el-table-column prop="inboundDate" label="入库时间" width="160">
              <template #default="scope">
                {{ formatDate(scope.row.inboundDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="160">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <template #action="{ row }">
              <div class="action-btns">
                <el-button
                  link
                  @click="handleDetail(row)"
                  v-if="row.status === 2 || row.status === 3"
                  >详情</el-button
                >
                <el-button
                  link
                  @click="handlePrint(row)"
                  v-if="row.status === 2"
                  >打印</el-button
                >
                <el-button
                  link
                  @click="handleApprove(row)"
                  v-if="row.status === 1"
                  >确认</el-button
                >
                <el-button
                  link
                  @click="handleEdit(row)"
                  v-if="row.status === 1"
                  >编辑</el-button
                >
                <el-button
                  link
                  @click="handleDelete(row.id)"
                  v-if="row.status === 1"
                  style="color: #f5222d"
                  >删除</el-button
                >
              </div>
            </template>
          </BaseTable>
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

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="入库单号" prop="inboundNo">
          <el-input
            v-model="form.inboundNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="入库类型" prop="inboundType">
          <el-select v-model="form.inboundType" placeholder="请选择入库类型">
            <el-option label="采购入库" value="1" />
            <el-option label="退货入库" value="2" />
            <el-option label="调拨入库" value="3" />
            <el-option label="其他入库" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库仓库" prop="warehouseId">
          <el-select v-model="form.warehouseId" placeholder="请选择仓库">
            <el-option label="总部主仓库" value="1" />
            <el-option label="华东分仓库" value="2" />
            <el-option label="华南分仓库" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库日期" prop="inboundDate">
          <el-date-picker
            v-model="form.inboundDate"
            type="date"
            placeholder="请选择入库日期"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
        <el-form-item label="入库明细" prop="items">
          <el-table :data="form.items" style="width: 100%">
            <el-table-column label="物料名称" width="180">
              <template #default="scope">
                <el-select
                  v-model="scope.row.materialId"
                  placeholder="请选择物料"
                >
                  <el-option
                    v-for="material in materialList"
                    :key="material.id"
                    :label="material.name"
                    :value="material.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="规格" width="120">
              <template #default="scope">
                <el-input v-model="scope.row.spec" placeholder="规格" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="单位" />
              </template>
            </el-table-column>
            <el-table-column label="入库数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.quantity"
                  type="number"
                  placeholder="请输入入库数量"
                />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.price"
                  type="number"
                  placeholder="请输入单价"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="scope">
                <el-button
                  type="danger"
                  size="small"
                  @click="removeItem(scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <el-button type="default" @click="addItem" style="margin-top: 10px"
            >+ 添加明细</el-button
          >
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="入库单详情" width="900px">
      <div class="detail-container">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="入库单号">{{ detailData.inboundNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="入库仓库">{{ detailData.warehouseName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="入库日期">{{ formatDateOnly(detailData.inboundDate) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailData.status)">
              {{ getStatusText(detailData.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="采购订单号">{{ detailData.purchaseOrderNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(detailData.createTime) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-items-title">入库明细</div>
        <el-table :data="detailData.items" border style="width: 100%">
          <el-table-column prop="materialCode" label="物料编码" />
          <el-table-column prop="materialName" label="物料名称" />
          <el-table-column prop="spec" label="规格" />
          <el-table-column prop="unit" label="单位" width="60" />
          <el-table-column prop="inboundQuantity" label="入库数量" width="100" align="right" />
          <el-table-column prop="actualUnitPrice" label="单价" width="100" align="right">
            <template #default="scope">
              {{ scope.row.actualUnitPrice ? '¥' + scope.row.actualUnitPrice.toFixed(2) : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="小计" width="120" align="right">
            <template #default="scope">
              {{ scope.row.inboundQuantity && scope.row.actualUnitPrice ? '¥' + (scope.row.inboundQuantity * scope.row.actualUnitPrice).toFixed(2) : '-' }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { inventoryInboundApi as inboundOrderApi } from '@/api/inventory';
import { warehouseApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatDateOnly } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  inboundNo: '',
  purchaseOrderNo: '',
  warehouseId: '',
  warehouseName: '',
  status: '',
});

// 日期范围
const dateRange = ref([]);

// 表格数据
const inboundList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增入库单');
const formRef = ref(null);
const detailDialogVisible = ref(false);

// 详情数据
const detailData = reactive({
  inboundNo: '',
  warehouseName: '',
  inboundDate: '',
  status: '',
  purchaseOrderNo: '',
  createTime: '',
  remark: '',
  items: [],
});

// 表单数据
const form = reactive({
  id: '',
  inboundNo: '',
  inboundType: '',
  warehouseId: '',
  inboundDate: '',
  remark: '',
  status: '0',
  items: [],
});

// 仓库列表
const warehouseList = ref([
  { id: 1, name: '总部主仓库' },
  { id: 2, name: '华东分仓库' },
  { id: 3, name: '华南分仓库' },
]);

// 物料列表
const materialList = ref([
  { id: 1, name: '华为Mate 60 Pro' },
  { id: 2, name: 'iPhone 15 Pro Max' },
  { id: 3, name: '小米14 Ultra' },
]);

// 表单验证规则
const rules = {
  inboundType: [{ required: true, message: '请选择入库类型', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'blur' }],
  inboundDate: [{ required: true, message: '请选择入库日期', trigger: 'blur' }],
  items: [{ required: true, message: '请添加入库明细', trigger: 'blur' }],
};

// 获取入库类型
const getTypeType = (type) => {
  const typeMap = {
    1: 'processing',
    2: 'warning',
    3: 'success',
    4: 'info',
    1: 'processing',
    2: 'warning',
    3: 'success',
    4: 'info',
  };
  return typeMap[type] || 'info';
};

// 获取入库类型文本
const getTypeText = (type) => {
  const textMap = {
    1: '采购入库',
    2: '退货入库',
    3: '调拨入库',
    4: '其他入库',
    1: '采购入库',
    2: '退货入库',
    3: '调拨入库',
    4: '其他入库',
  };
  return textMap[type] || '';
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    1: 'warning',
    2: 'success',
    3: 'danger',
  };
  return statusMap[status] || 'info';
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 1:
      return '待确认';
    case 2:
      return '已完成';
    case 3:
      return '已取消';
    default:
      return '';
  }
};

// 获取仓库名称
const getWarehouseName = (warehouseId) => {
  const warehouse = warehouseList.value.find(item => item.id === warehouseId);
  return warehouse ? warehouse.name : '';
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

// 搜索
const handleSearch = () => {
  getInbounds();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  dateRange.value = [];
  getInbounds();
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getInbounds,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      // 构建请求参数
      const requestParams = {
        inboundNo: searchForm.inboundNo || '',
        purchaseOrderNo: searchForm.purchaseOrderNo,
        status: searchForm.status,
        startDate: dateRange.value[0] ? formatDate(dateRange.value[0]) : '',
        endDate: dateRange.value[1] ? formatDate(dateRange.value[1]) : '',
        pageNum: params.page,
        pageSize: params.size,
        orderBy: '',
        orderDirection: ''
      };
      
      if (searchForm.warehouseId) {
        requestParams.warehouseId = searchForm.warehouseId;
      }
      
      const response = await inboundOrderApi.getPage(requestParams);
      if (response && response.code === 200) {
        inboundList.value = response.data.list || [];
      } else {
        ElMessage.error(response?.msg || '获取入库列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取入库列表失败:', error);
      ElMessage.error('获取入库列表失败');
    }
  }
);

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增入库单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = '0';
  form.items = [];
  addItem();
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑入库单';
  try {
    const response = await inboundOrderApi.getById(row.id);
    if (response.code === 200) {
      Object.assign(form, response.data);
      dialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取入库单详情失败');
    }
  } catch (error) {
    console.error('获取入库单详情失败:', error);
    ElMessage.error('获取入库单详情失败');
  }
};

// 查看详情
const handleDetail = async (row) => {
  try {
    const response = await inboundOrderApi.getById(row.id);
    if (response.code === 200) {
      Object.assign(detailData, response.data);
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取入库单详情失败');
    }
  } catch (error) {
    console.error('获取入库单详情失败:', error);
    ElMessage.error('获取入库单详情失败');
  }
};

// 打印
const handlePrint = (row) => {
  // 打印逻辑
  console.log('打印入库单:', row);
  ElMessage.success('打印成功');
};

// 审核
const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审核该入库单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await inboundOrderApi.confirm(row.id);
        if (response.code === 200) {
          ElMessage.success('审核成功');
          getInbounds();
        } else {
          ElMessage.error(response.msg || '审核失败');
        }
      } catch (error) {
        console.error('审核入库单失败:', error);
        ElMessage.error('审核失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该入库单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await inboundOrderApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getInbounds();
        } else {
          ElMessage.error(response.msg || '删除失败');
        }
      } catch (error) {
        console.error('删除入库单失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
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

// 添加明细
const addItem = () => {
  form.items.push({
    id: '',
    materialId: '',
    spec: '',
    unit: '',
    quantity: 0,
    price: 0,
  });
};

// 删除明细
const removeItem = (index) => {
  form.items.splice(index, 1);
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let response;
        if (form.id) {
          response = await inboundOrderApi.update(form.id, form);
        } else {
          response = await inboundOrderApi.create(form);
        }
        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getInbounds();
        } else {
          ElMessage.error(response.msg || (form.id ? '修改失败' : '新增失败'));
        }
      } catch (error) {
        console.error(form.id ? '修改入库单失败:' : '新增入库单失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};



onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getInbounds();
  }
});
</script>

<style scoped>
.inventory-inbound-container {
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

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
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

.detail-container {
  padding: 10px 0;
}

.detail-items-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin: 20px 0 10px;
}
</style>
