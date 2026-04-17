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
                v-model="searchForm.outboundNo"
                placeholder="请输入出库单号"
                style="width: 180px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">销售订单号</label>
              <el-input
                v-model="searchForm.orderNo"
                placeholder="请输入销售订单号"
                style="width: 180px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">客户</label>
              <el-select
                v-model="searchForm.customerId"
                placeholder="全部"
                style="width: 180px"
              >
                <el-option label="全部" value="" />
                <el-option label="华南科技集团" value="1" />
                <el-option label="华东贸易公司" value="2" />
                <el-option label="华北电子商城" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">出库状态</label>
              <el-select
                v-model="searchForm.status"
                placeholder="全部"
                style="width: 120px"
              >
                <el-option label="全部" value="" />
                <el-option label="待审核" value="0" />
                <el-option label="已审核" value="1" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">出库日期</label>
              <el-date-picker
                v-model="searchForm.outboundDate"
                type="date"
                placeholder="请选择出库日期"
                style="width: 200px"
              />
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
            action-width="200"
          >
            <el-table-column prop="outboundNo" label="出库单号" />
            <el-table-column prop="orderNo" label="销售订单号">
              <template #default="scope">
                <a href="#" @click.prevent="handleView(scope.row)">{{
                  scope.row.orderNo
                }}</a>
              </template>
            </el-table-column>
            <el-table-column prop="customerName" label="客户" />
            <el-table-column prop="warehouseName" label="出库仓库" />
            <el-table-column prop="totalAmount" label="出库金额" width="120">
              <template #default="scope">
                ¥{{
                  scope.row.totalAmount.toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                }}
              </template>
            </el-table-column>
            <el-table-column
              prop="materialQuantity"
              label="物料数量"
              width="100"
            />
            <el-table-column prop="outboundDate" label="出库日期" width="120" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <span
                  class="status-tag"
                  :class="getStatusClass(scope.row.status)"
                >
                  {{ getStatusText(scope.row.status) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="creator" label="创建人" width="100" />
            <template #action="{ row }">
              <div class="action-btns">
                <template v-if="row.status === '0'">
                  <span class="action-link" @click="handleConfirm(row)"
                    >审核</span
                  >
                  <span class="action-link" @click="handleEdit(row)">编辑</span>
                  <span class="action-link danger" @click="handleDelete(row.id)"
                    >删除</span
                  >
                </template>
                <template v-else>
                  <span class="action-link" @click="handleView(row)">详情</span>
                  <span class="action-link" @click="handlePrint(row)"
                    >打印</span
                  >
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
        <el-form-item label="出库单号" prop="outboundNo">
          <el-input
            v-model="form.outboundNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="订单编号" prop="orderId">
          <el-select v-model="form.orderId" placeholder="请选择订单">
            <el-option
              v-for="order in orderList"
              :key="order.id"
              :label="order.orderNo"
              :value="order.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="客户名称" prop="customerName">
          <el-input
            v-model="form.customerName"
            placeholder="自动关联"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="出库日期" prop="outboundDate">
          <el-date-picker
            v-model="form.outboundDate"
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
                  v-if="form.status === '0'"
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { saleOrderApi as orderApi } from '@/api/sale';
import { warehouseApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  outboundNo: '',
  orderNo: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(100);

// 表格数据
const outboundList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增销售出库');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  outboundNo: '',
  orderId: '',
  customerName: '',
  outboundDate: '',
  warehouseId: '',
  remark: '',
  status: '0',
  items: [],
});

// 订单列表
const orderList = ref([]);

// 仓库列表
const warehouseList = ref([]);

// 获取订单列表
const { execute: getOrders } = useApi(async () => {
  try {
    // 获取已审核的订单列表
    const response = await orderApi.getByStatus(1);
    if (response.code === 200) {
      orderList.value = response.data;
    }
  } catch (error) {
    console.error('获取订单列表失败:', error);
  }
});

// 获取仓库列表
const { execute: getWarehouses } = useApi(async () => {
  try {
    const response = await warehouseApi.getList();
    if (response.code === 200) {
      warehouseList.value = response.data;
    }
  } catch (error) {
    console.error('获取仓库列表失败:', error);
  }
});

// 表单验证规则
const rules = {
  orderId: [{ required: true, message: '请选择订单', trigger: 'blur' }],
  outboundDate: [
    { required: true, message: '请选择出库日期', trigger: 'blur' },
  ],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'blur' }],
  items: [{ required: true, message: '请添加出库明细', trigger: 'blur' }],
};

// 获取状态类名
const getStatusClass = (status) => {
  switch (status) {
    case '0':
      return 'status-warning';
    case '1':
      return 'status-success';
    default:
      return '';
  }
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case '0':
      return '待审核';
    case '1':
      return '已审核';
    default:
      return '';
  }
};

// 分页API调用
const { loading: listLoading, execute: getOutbounds } = usePaginationApi(
  async (params) => {
    try {
      const requestParams = {
        ...searchForm,
        page: params.page,
        pageSize: params.pageSize,
      };
      // 模拟API调用
      console.log('获取出库列表:', requestParams);
      // 实际项目中这里会调用API
      // 注意：后端接口文档中没有提供销售出库的API定义，需要根据实际后端接口实现
    } catch (error) {
      console.error('获取出库列表失败:', error);
      ElMessage.error('获取出库列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  getOutbounds();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getOutbounds();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增销售出库';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = '0';
  form.items = [];
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑销售出库';
  Object.assign(form, row);
  // 模拟获取出库明细
  form.items = [
    {
      id: 1,
      materialName: '物料A',
      spec: '规格1',
      unit: '个',
      orderQuantity: 10,
      quantity: 10,
    },
    {
      id: 2,
      materialName: '物料B',
      spec: '规格2',
      unit: '个',
      orderQuantity: 20,
      quantity: 20,
    },
  ];
  dialogVisible.value = true;
};

// 查看
const handleView = (row) => {
  // 查看详情逻辑
  console.log('查看出库:', row);
  // 注意：后端接口文档中没有提供销售出库的API定义，需要根据实际后端接口实现
};

// 确认出库
const handleConfirm = (row) => {
  ElMessageBox.confirm('确定要确认出库吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('确认出库:', row);
        ElMessage.success('确认出库成功');
        getOutbounds();
        // 注意：后端接口文档中没有提供销售出库的API定义，需要根据实际后端接口实现
      } catch (error) {
        console.error('确认出库失败:', error);
        ElMessage.error('确认出库失败');
      }
    })
    .catch(() => {
      // 取消操作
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
        // 模拟API调用
        console.log('删除出库单:', id);
        ElMessage.success('删除成功');
        getOutbounds();
        // 注意：后端接口文档中没有提供销售出库的API定义，需要根据实际后端接口实现
      } catch (error) {
        console.error('删除出库单失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 批量删除
const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的出库单');
    return;
  }
  ElMessageBox.confirm('确定要批量删除选中的出库单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const ids = selectedRows.value.map((row) => row.id);
        // 模拟API调用
        console.log('批量删除出库单:', ids);
        ElMessage.success('批量删除成功');
        getOutbounds();
        // 注意：后端接口文档中没有提供销售出库的API定义，需要根据实际后端接口实现
      } catch (error) {
        console.error('批量删除出库单失败:', error);
        ElMessage.error('批量删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 导出
const handleExport = () => {
  // 模拟导出功能
  console.log('导出出库单');
  ElMessage.success('导出成功');
};

// 打印
const handlePrint = (row) => {
  // 模拟打印功能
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
        // 模拟API调用
        console.log('提交出库:', form);
        ElMessage.success(form.id ? '修改成功' : '新增成功');
        dialogVisible.value = false;
        getOutbounds();
        // 注意：后端接口文档中没有提供销售出库的API定义，需要根据实际后端接口实现
      } catch (error) {
        console.error(form.id ? '修改出库失败:' : '新增出库失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getOutbounds();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getOutbounds();
};

onMounted(async () => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    await getOrders();
    await getWarehouses();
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

.status-error {
  background: #fef0f0;
  color: #f56c6c;
}

.status-processing {
  background: #ecf5ff;
  color: #409eff;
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

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-info {
  font-size: 14px;
  color: #666;
}

.pagination-btns {
  display: flex;
  gap: 8px;
}

.pagination-btn {
  padding: 0 12px;
  height: 32px;
  border: 1px solid #dcdfe6;
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.pagination-btn:hover {
  color: #409eff;
  border-color: #c6e2ff;
}

.pagination-btn.active {
  background: #409eff;
  color: #fff;
  border-color: #409eff;
}

.pagination-btn:disabled {
  color: #c0c4cc;
  cursor: not-allowed;
}

.pagination-btn:disabled:hover {
  color: #c0c4cc;
  border-color: #dcdfe6;
}
</style>
