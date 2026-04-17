<template>
  <div class="order-container">
    <div class="content">
      <!-- 搜索卡片 -->
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">订单编号</label>
              <el-input
                v-model="searchForm.orderNo"
                placeholder="请输入订单编号"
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
              <label class="search-label">订单状态</label>
              <el-select
                v-model="searchForm.status"
                placeholder="全部"
                style="width: 120px"
              >
                <el-option label="全部" value="" />
                <el-option label="待审核" value="0" />
                <el-option label="已审核" value="1" />
                <el-option label="部分出库" value="2" />
                <el-option label="已完成" value="3" />
                <el-option label="已取消" value="4" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">下单日期</label>
              <el-date-picker
                v-model="searchForm.orderDate"
                type="date"
                placeholder="请选择下单日期"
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
              >+ 新增销售订单</el-button
            >
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>

          <!-- 数据表格 -->
          <BaseTable :data="orderList" :show-action="true" action-width="200">
            <el-table-column prop="orderNo" label="订单编号">
              <template #default="scope">
                <a href="#" @click.prevent="handleView(scope.row)">{{
                  scope.row.orderNo
                }}</a>
              </template>
            </el-table-column>
            <el-table-column prop="customerName" label="客户" />
            <el-table-column prop="totalAmount" label="订单金额" width="120">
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
              prop="outboundAmount"
              label="已出库金额"
              width="120"
            >
              <template #default="scope">
                ¥{{
                  scope.row.outboundAmount.toLocaleString('zh-CN', {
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
            <el-table-column prop="orderDate" label="下单日期" width="120" />
            <el-table-column
              prop="expectedDelivery"
              label="预计发货"
              width="120"
            />
            <el-table-column prop="status" label="订单状态" width="100">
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
                  <span class="action-link" @click="handleApprove(row)"
                    >审核</span
                  >
                  <span class="action-link" @click="handleEdit(row)">编辑</span>
                  <span class="action-link danger" @click="handleDelete(row.id)"
                    >删除</span
                  >
                </template>
                <template v-else-if="row.status === '1'">
                  <span class="action-link" @click="handleOutbound(row)"
                    >出库</span
                  >
                  <span class="action-link" @click="handleView(row)">详情</span>
                </template>
                <template v-else-if="row.status === '2'">
                  <span class="action-link" @click="handleOutbound(row)"
                    >出库</span
                  >
                  <span class="action-link" @click="handleView(row)">详情</span>
                </template>
                <template v-else>
                  <span class="action-link" @click="handleView(row)">详情</span>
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
        <el-form-item label="订单编号" prop="orderNo">
          <el-input
            v-model="form.orderNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="客户名称" prop="customerId">
          <el-select v-model="form.customerId" placeholder="请选择客户">
            <el-option
              v-for="customer in customerList"
              :key="customer.id"
              :label="customer.name"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="订单日期" prop="orderDate">
          <el-date-picker
            v-model="form.orderDate"
            type="date"
            placeholder="请选择订单日期"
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
        <el-form-item label="订单明细" prop="items">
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
                <el-input v-model="scope.row.spec" placeholder="请输入规格" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="请输入单位" />
              </template>
            </el-table-column>
            <el-table-column label="数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.quantity"
                  type="number"
                  placeholder="请输入数量"
                  @change="calculateSubtotal(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.price"
                  type="number"
                  placeholder="请输入单价"
                  @change="calculateSubtotal(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120">
              <template #default="scope">
                {{ scope.row.subtotal || 0 }}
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { saleOrderApi as orderApi } from '@/api/sale';
import { customerApi, materialApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  customerName: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(100);

// 表格数据
const orderList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增销售订单');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  orderNo: '',
  customerId: '',
  orderDate: '',
  remark: '',
  totalAmount: 0,
  items: [],
});

// 客户列表
const customerList = ref([]);

// 物料列表
const materialList = ref([]);

// 获取客户列表
const { execute: getCustomers } = useApi(async () => {
  try {
    const response = await customerApi.getList();
    if (response.code === 200) {
      customerList.value = response.data;
    }
  } catch (error) {
    console.error('获取客户列表失败:', error);
  }
});

// 获取物料列表
const { execute: getMaterials } = useApi(async () => {
  try {
    const response = await materialApi.getList();
    if (response.code === 200) {
      materialList.value = response.data;
    }
  } catch (error) {
    console.error('获取物料列表失败:', error);
  }
});

// 表单验证规则
const rules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'blur' }],
  orderDate: [{ required: true, message: '请选择订单日期', trigger: 'blur' }],
  items: [{ required: true, message: '请添加订单明细', trigger: 'blur' }],
};

// 获取状态类名
const getStatusClass = (status) => {
  switch (status) {
    case '0':
      return 'status-warning';
    case '1':
      return 'status-processing';
    case '2':
      return 'status-processing';
    case '3':
      return 'status-success';
    case '4':
      return 'status-error';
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
    case '2':
      return '部分出库';
    case '3':
      return '已完成';
    case '4':
      return '已取消';
    default:
      return '';
  }
};

// 分页API调用
const { loading: listLoading, execute: getOrders } = usePaginationApi(
  async (params) => {
    try {
      let response;
      if (searchForm.status) {
        // 根据状态获取订单列表
        response = await orderApi.getByStatus(searchForm.status);
      } else if (searchForm.customerId) {
        // 根据客户ID获取订单列表
        response = await orderApi.getByCustomerId(searchForm.customerId);
      } else {
        // 这里需要根据实际后端接口实现，暂时使用状态为0的接口
        response = await orderApi.getByStatus(0);
      }

      if (response.code === 200) {
        orderList.value = response.data;
      }
      return response;
    } catch (error) {
      console.error('获取订单列表失败:', error);
      ElMessage.error('获取订单列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  getOrders();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getOrders();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增销售订单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.totalAmount = 0;
  form.items = [];
  addItem();
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  try {
    const response = await orderApi.getById(row.id);
    if (response.code === 200) {
      dialogTitle.value = '编辑销售订单';
      const data = response.data;
      form.id = data.id;
      form.orderNo = data.orderNo;
      form.customerId = data.customerId;
      form.orderDate = data.saleDate;
      form.remark = data.remark;
      form.totalAmount = data.totalAmount;
      form.items = data.items.map((item) => ({
        id: item.id,
        materialId: item.materialId,
        spec: '', // 后端可能没有返回规格，需要根据实际情况处理
        unit: '', // 后端可能没有返回单位，需要根据实际情况处理
        quantity: item.quantity,
        price: item.unitPrice,
        subtotal: item.subtotal,
      }));
      dialogVisible.value = true;
    }
  } catch (error) {
    console.error('获取订单详情失败:', error);
    ElMessage.error('获取订单详情失败');
  }
};

// 查看
const handleView = async (row) => {
  try {
    const response = await orderApi.getById(row.id);
    if (response.code === 200) {
      // 这里可以打开详情对话框或跳转到详情页面
      console.log('查看订单:', response.data);
    }
  } catch (error) {
    console.error('获取订单详情失败:', error);
    ElMessage.error('获取订单详情失败');
  }
};

// 审核
const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审核该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await orderApi.audit(row.id, true);
        if (response.code === 200) {
          ElMessage.success('审核成功');
          getOrders();
        }
      } catch (error) {
        console.error('审核订单失败:', error);
        ElMessage.error('审核失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 出库
const handleOutbound = (row) => {
  ElMessageBox.confirm('确定要出库该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('出库订单:', row);
        ElMessage.success('出库成功');
        getOrders();
      } catch (error) {
        console.error('出库订单失败:', error);
        ElMessage.error('出库失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该订单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await orderApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getOrders();
        }
      } catch (error) {
        console.error('删除订单失败:', error);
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
    ElMessage.warning('请选择要删除的订单');
    return;
  }
  ElMessageBox.confirm('确定要批量删除选中的订单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const ids = selectedRows.value.map((row) => row.id);
        // 逐个删除订单
        for (const id of ids) {
          await orderApi.delete(id);
        }
        ElMessage.success('批量删除成功');
        getOrders();
      } catch (error) {
        console.error('批量删除订单失败:', error);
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
  console.log('导出订单');
  ElMessage.success('导出成功');
};

// 选择行变化
const handleSelectionChange = (val) => {
  selectedRows.value = val;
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
    subtotal: 0,
  });
};

// 删除明细
const removeItem = (index) => {
  form.items.splice(index, 1);
  calculateTotal();
};

// 计算小计
const calculateSubtotal = (item) => {
  item.subtotal = (item.quantity || 0) * (item.price || 0);
  calculateTotal();
};

// 计算总金额
const calculateTotal = () => {
  form.totalAmount = form.items.reduce(
    (total, item) => total + (item.subtotal || 0),
    0
  );
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        calculateTotal();
        const requestData = {
          id: form.id,
          customerId: form.customerId,
          saleDate: form.orderDate,
          totalAmount: form.totalAmount,
          remark: form.remark,
          items: form.items.map((item) => ({
            id: item.id,
            materialId: item.materialId,
            quantity: item.quantity,
            unitPrice: item.price,
            subtotal: item.subtotal,
          })),
        };

        let response;
        if (form.id) {
          response = await orderApi.update(requestData);
        } else {
          response = await orderApi.create(requestData);
        }

        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getOrders();
        }
      } catch (error) {
        console.error(form.id ? '修改订单失败:' : '新增订单失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getOrders();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getOrders();
};

onMounted(async () => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    await getCustomers();
    await getMaterials();
    await getOrders();
  }
});
</script>

<style scoped>
.order-container {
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
