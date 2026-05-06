<template>
  <div class="outbound-container">
    <div class="content">
      <!-- 搜索卡片 -->
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">出库单号</label>
              <el-input
                v-model="searchForm.stockOutNo"
                placeholder="请输入出库单号"
                style="width: 180px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">客户</label>
              <el-select
                v-model="searchForm.customerId"
                placeholder="请选择客户"
                style="width: 180px"
                clearable
                filterable
                :remote="true"
                :loading="customerLoading"
                :filter-method="handleCustomerSearch"
                :remote-method="handleCustomerSearch"
                @visible-change="handleCustomerSearch"
              >
                <el-option
                  v-for="customer in searchCustomerList"
                  :key="customer.id"
                  :label="customer.customerName"
                  :value="customer.id"
                />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">仓库</label>
              <el-select
                v-model="searchForm.warehouseId"
                placeholder="请选择仓库"
                style="width: 180px"
                clearable
                filterable
                :remote="true"
                :loading="warehouseLoading"
                :filter-method="handleWarehouseSearch"
                :remote-method="handleWarehouseSearch"
                @visible-change="handleWarehouseSearch"
              >
                <el-option
                  v-for="warehouse in searchWarehouseList"
                  :key="warehouse.id"
                  :label="warehouse.warehouseName"
                  :value="warehouse.id"
                />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">出库状态</label>
              <el-select
                v-model="searchForm.status"
                placeholder="全部"
                style="width: 120px"
                clearable
              >
                <el-option label="待出库" :value="1" />
                <el-option label="已完成" :value="2" />
                <el-option label="已取消" :value="3" />
              </el-select>
            </div>
            <div class="search-btns">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="resetForm">重置</el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 数据卡片 -->
      <div class="card">
        <div class="card-body">
          <!-- 工具栏 -->
          <div class="toolbar">
            <el-button type="primary" @click="handleAdd"
              >+ 新增出库单</el-button
            >
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>

          <!-- 数据表格 -->
          <BaseTable
            :data="outboundList"
            :show-action="true"
            action-width="120"
          >
            <el-table-column prop="stockOutNo" label="出库单号" min-width="160" />
            <el-table-column prop="orderNo" label="订单号" width="140" />
            <el-table-column prop="customerName" label="客户" width="150" />
            <el-table-column prop="warehouseName" label="出库仓库" width="140" />
            <el-table-column prop="totalAmount" label="出库金额" width="120">
              <template #default="scope">
                ¥{{
                  scope.row.totalAmount?.toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }) || '0.00'
                }}
              </template>
            </el-table-column>
            <el-table-column prop="stockOutDate" label="出库时间" width="160">
              <template #default="scope">
                {{ formatDate(scope.row.stockOutDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="160">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="180" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <span
                  class="status-tag"
                  :class="getStatusClass(scope.row.status)"
                >
                  {{ getStatusText(scope.row.status) }}
                </span>
              </template>
            </el-table-column>
            <template #action="{ row }">
              <div class="action-btns">
                <span class="action-link" @click="handleView(row)">详情</span>
                <span class="action-link" @click="handlePrint(row)">打印</span>
                <template v-if="row.status === 0">
                  <span class="action-link danger" @click="handleDelete(row.id)">删除</span>
                </template>
              </div>
            </template>
          </BaseTable>

          <!-- 分页 -->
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
        <el-form-item label="出库单号" prop="stockOutNo">
          <el-input
            v-model="form.stockOutNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="订单编号" prop="saleOrderId">
          <el-select v-model="form.saleOrderId" placeholder="请选择订单">
            <el-option
              v-for="order in orderList"
              :key="order.id"
              :label="order.orderNo"
              :value="order.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="出库日期" prop="stockOutDate">
          <el-date-picker
            v-model="form.stockOutDate"
            type="date"
            placeholder="请选择出库日期"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="仓库" prop="warehouseId">
          <el-select v-model="form.warehouseId" placeholder="请选择仓库">
            <el-option
              v-for="warehouse in warehouseList"
              :key="warehouse.id"
              :label="warehouse.name"
              :value="warehouse.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
        <el-form-item label="出库明细" prop="items">
          <el-table :data="form.items" style="width: 100%">
            <el-table-column label="物料名称" width="180">
              <template #default="scope">
                <el-input
                  v-model="scope.row.materialName"
                  placeholder="物料名称"
                  :disabled="true"
                />
              </template>
            </el-table-column>
            <el-table-column label="规格" width="120">
              <template #default="scope">
                <el-input
                  v-model="scope.row.spec"
                  placeholder="规格"
                  :disabled="true"
                />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                <el-input
                  v-model="scope.row.unit"
                  placeholder="单位"
                  :disabled="true"
                />
              </template>
            </el-table-column>
            <el-table-column label="订单数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.orderQuantity"
                  type="number"
                  :disabled="true"
                />
              </template>
            </el-table-column>
            <el-table-column label="出库数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.quantity"
                  type="number"
                  placeholder="请输入出库数量"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="scope">
                <el-button
                  type="danger"
                  size="small"
                  @click="removeItem(scope.$index)"
                  v-if="form.status === 0"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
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
    <el-dialog v-model="detailDialogVisible" title="销售出库单详情" width="900px">
      <div class="detail-container">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="出库单号">{{ detailData.stockOutNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="订单号">{{ detailData.orderNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ detailData.customerName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="出库仓库">{{ detailData.warehouseName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="出库金额">
            ¥{{ detailData.totalAmount?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00' }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <span
              class="status-tag"
              :class="getStatusClass(detailData.status)"
            >
              {{ getStatusText(detailData.status) }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="出库时间">{{ formatDate(detailData.stockOutDate) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(detailData.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-items-title">出库明细</div>
        <el-table :data="detailData.items || []" border style="width: 100%">
          <el-table-column prop="materialName" label="物料名称" min-width="150" />
          <el-table-column prop="spec" label="规格" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="stockOutQuantity" label="出库数量" width="100" align="right" />
          <el-table-column prop="unitPrice" label="单价" width="120" align="right">
            <template #default="scope">
              ¥{{ scope.row.unitPrice?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00' }}
            </template>
          </el-table-column>
          <el-table-column prop="subtotal" label="小计" width="120" align="right">
            <template #default="scope">
              ¥{{ scope.row.subtotal?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00' }}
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
import { saleOrderApi as orderApi, saleStockOutApi } from '@/api/sale';
import { warehouseApi, customerApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  stockOutNo: '',
  customerId: undefined,
  saleOrderId: undefined,
  warehouseId: undefined,
  status: undefined,
});

// 搜索客户关键词
const customerKeyword = ref('');

// 搜索结果客户列表
const searchCustomerList = ref([]);

// 客户搜索加载状态
const customerLoading = ref(false);

// 客户搜索方法
const handleCustomerSearch = async (keyword) => {
  if (typeof keyword === 'boolean') {
    if (!keyword) return;
    keyword = '';
  }
  customerLoading.value = true;
  try {
    const response = await customerApi.query(keyword || '');
    if (response.code === 200) {
      searchCustomerList.value = response.data;
    }
  } catch (error) {
    console.error('搜索客户失败:', error);
  } finally {
    customerLoading.value = false;
  }
};

// 搜索结果仓库列表
const searchWarehouseList = ref([]);

// 仓库搜索加载状态
const warehouseLoading = ref(false);

// 仓库搜索方法
const handleWarehouseSearch = async (keyword) => {
  if (typeof keyword === 'boolean') {
    if (!keyword) return;
    keyword = '';
  }
  warehouseLoading.value = true;
  try {
    const response = await warehouseApi.search(keyword || '');
    if (response.code === 200) {
      searchWarehouseList.value = response.data;
    }
  } catch (error) {
    console.error('搜索仓库失败:', error);
  } finally {
    warehouseLoading.value = false;
  }
};

// 表格数据
const outboundList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增销售出库');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = reactive({
  id: '',
  stockOutNo: '',
  stockOutDate: '',
  customerId: '',
  customerName: '',
  saleOrderId: '',
  orderNo: '',
  warehouseId: '',
  warehouseName: '',
  status: 0,
  totalAmount: 0,
  remark: '',
  createTime: '',
  items: [],
});

// 表单数据
const form = reactive({
  id: '',
  stockOutNo: '',
  saleOrderId: '',
  stockOutDate: '',
  warehouseId: '',
  remark: '',
  status: 0,
  items: [],
});

// 仓库列表
const warehouseList = ref([]);

// 订单列表
const orderList = ref([]);

// 获取订单列表
const { execute: getOrders } = useApi(async () => {
  try {
    const response = await orderApi.getByStatus(1);
    if (response.code === 200) {
      orderList.value = response.data;
    }
  } catch (error) {
    console.error('获取订单列表失败:', error);
  }
});

// 表单验证规则
const rules = {
  saleOrderId: [{ required: true, message: '请选择订单', trigger: 'blur' }],
  stockOutDate: [
    { required: true, message: '请选择出库日期', trigger: 'blur' },
  ],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'blur' }],
  items: [{ required: true, message: '请添加出库明细', trigger: 'blur' }],
};

// 获取状态类名
const getStatusClass = (status) => {
  switch (status) {
    case 1:
      return 'status-warning';
    case 2:
      return 'status-success';
    case 3:
      return 'status-danger';
    default:
      return '';
  }
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 1:
      return '待出库';
    case 2:
      return '已完成';
    case 3:
      return '已取消';
    default:
      return '';
  }
};

// 分页API调用
const {
  loading: listLoading,
  data: paginationData,
  total,
  currentPage,
  pageSize,
  execute: getOutbounds,
  handleCurrentChange: onCurrentChange,
  handleSizeChange: onSizeChange,
  resetPagination,
} = usePaginationApi(async (params) => {
  try {
    const requestParams = {
      stockOutNo: searchForm.stockOutNo,
      customerId: searchForm.customerId,
      saleOrderId: searchForm.saleOrderId,
      warehouseId: searchForm.warehouseId,
      status: searchForm.status,
      pageNum: params.page,
      pageSize: params.size,
    };
    const response = await saleStockOutApi.getPage(requestParams);
    if (response.code === 200) {
      outboundList.value = response.data?.list || [];
      return response;
    }
  } catch (error) {
    console.error('获取出库列表失败:', error);
    ElMessage.error('获取出库列表失败');
  }
});

// 搜索
const handleSearch = () => {
  resetPagination();
  getOutbounds();
};

// 重置
const resetForm = () => {
  searchForm.stockOutNo = '';
  searchForm.customerId = undefined;
  searchForm.saleOrderId = undefined;
  searchForm.warehouseId = undefined;
  searchForm.status = undefined;
  resetPagination();
  getOutbounds();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增销售出库';
  form.id = '';
  form.stockOutNo = '';
  form.saleOrderId = '';
  form.stockOutDate = '';
  form.warehouseId = '';
  form.remark = '';
  form.status = 0;
  form.items = [];
  getOrders();
  dialogVisible.value = true;
};

// 查看详情
const handleView = (row) => {
  saleStockOutApi.getById(row.id).then((response) => {
    if (response.code === 200) {
      Object.assign(detailData, response.data);
      detailDialogVisible.value = true;
    }
  });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该出库单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await saleStockOutApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getOutbounds();
        }
      } catch (error) {
        console.error('删除出库单失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 导出
const handleExport = () => {
  console.log('导出出库单');
  ElMessage.success('导出成功');
};

// 打印
const handlePrint = (row) => {
  console.log('打印出库单:', row);
  ElMessage.success('打印成功');
};

// 选择行变化
const handleSelectionChange = (val) => {
  selectedRows.value = val;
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
          response = await saleStockOutApi.update(form);
        } else {
          response = await saleStockOutApi.create(form);
        }
        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getOutbounds();
        }
      } catch (error) {
        console.error(form.id ? '修改出库失败:' : '新增出库失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  onSizeChange(size);
  getOutbounds();
};

const handleCurrentChange = (current) => {
  onCurrentChange(current);
  getOutbounds();
};

onMounted(async () => {
  if (requireLogin()) {
    await getOutbounds();
  }
});
</script>

<style scoped>
.outbound-container {
  padding: 20px;
}

.content {
  width: 100%;
}

.card {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.card-body {
  padding: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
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
  gap: 12px;
  margin-bottom: 20px;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-warning {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-success {
  background: #f0f9eb;
  color: #67c23a;
}

.status-info {
  background: #f4f4f5;
  color: #909399;
}

.status-danger {
  background: #fef0f0;
  color: #f56c6c;
}

.action-btns {
  display: flex;
  gap: 16px;
}

.action-link {
  color: #409eff;
  cursor: pointer;
  font-size: 14px;
}

.action-link:hover {
  text-decoration: underline;
}

.action-link.danger {
  color: #f56c6c;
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

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
