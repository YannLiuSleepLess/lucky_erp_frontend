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
                filterable
                remote
                :remote-method="searchCustomer"
                :loading="customerLoading"
              >
                <el-option label="全部" value="" />
                <el-option
                  v-for="customer in customerList"
                  :key="customer.id"
                  :label="customer.customerName"
                  :value="customer.id"
                />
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
                <el-option label="待审核" value="1" />
                <el-option label="已审核" value="2" />
                <el-option label="已完成" value="3" />
                <el-option label="已取消" value="4" />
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
            <el-table-column prop="totalAmount" label="订单金额" width="140">
              <template #default="scope">
                ¥{{
                  (scope.row.totalAmount || 0).toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                }}
              </template>
            </el-table-column>
            <el-table-column prop="saleDate" label="下单时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.saleDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" width="200" show-overflow-tooltip />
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
            <template #action="{ row }">
              <div class="action-btns">
                <template v-if="row.status === 1">
                  <span class="action-link" @click="handleView(row)">详情</span>
                  <span class="action-link danger" @click="handleDelete(row.id)"
                    >删除</span
                  >
                </template>
                <template v-else-if="row.status === 2">
                  <span class="action-link" @click="handleView(row)">详情</span>
                  <span class="action-link" @click="handleOutbound(row)"
                    >出库</span
                  >
                </template>
                <template v-else-if="row.status === 3">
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
          <el-select
            v-model="form.customerId"
            placeholder="请选择客户"
            filterable
            remote
            :remote-method="searchCustomer"
            :loading="customerLoading"
          >
            <el-option
              v-for="customer in customerList"
              :key="customer.id"
              :label="customer.customerName"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="订单时间" prop="orderDate">
          <el-date-picker
            v-model="form.orderDate"
            type="datetime"
            placeholder="请选择订单时间"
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
                  filterable
                  remote
                  :remote-method="searchMaterial"
                  :loading="materialLoading"
                  @change="handleMaterialChange(scope.row, scope.row.materialId)"
                >
                  <el-option
                    v-for="material in materialList"
                    :key="material.id"
                    :label="material.materialName"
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

    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="订单详情" width="900px">
      <div class="order-detail">
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单编号">
              {{ orderDetail.orderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="客户名称">
              {{ orderDetail.customerName }}
            </el-descriptions-item>
            <el-descriptions-item label="下单时间">
              {{ formatDate(orderDetail.saleDate) }}
            </el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <span
                class="status-tag"
                :class="getStatusClass(orderDetail.status)"
              >
                {{ getStatusText(orderDetail.status) }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="订单金额" :span="2">
              <span class="total-amount">
                ¥{{
                  (orderDetail.totalAmount || 0).toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                }}
              </span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section" v-if="orderDetail.remark">
          <h4 class="section-title">备注</h4>
          <div class="remark-content">{{ orderDetail.remark }}</div>
        </div>

        <div class="detail-section">
          <h4 class="section-title">订单明细</h4>
          <el-table :data="orderDetail.items" style="width: 100%" border :show-overflow-tooltip="true">
            <el-table-column prop="id" label="序号" width="80" type="index" />
            <el-table-column prop="materialCode" label="物料编码" width="140" />
            <el-table-column prop="materialName" label="物料名称" width="180" />
            <el-table-column prop="specification" label="规格" width="120" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="quantity" label="数量" width="120">
              <template #default="scope">
                {{ (scope.row.quantity || 0).toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="unitPrice" label="单价" width="120">
              <template #default="scope">
                ¥{{
                  (scope.row.unitPrice || 0).toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                }}
              </template>
            </el-table-column>
            <el-table-column prop="subtotal" label="小计" width="120">
              <template #default="scope">
                ¥{{
                  (scope.row.subtotal || 0).toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="orderDetail.status === 1" type="primary" @click="openAuditDialog">审核通过</el-button>
          <el-button v-if="orderDetail.status === 1" type="danger" @click="handleReject">拒绝</el-button>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog v-model="auditDialogVisible" title="审核销售订单" width="400px">
      <div class="audit-form">
        <el-form-item label="选择出库仓库" class="required">
          <el-select
            v-model="selectedWarehouseId"
            placeholder="请输入关键词搜索仓库"
            style="width: 100%"
            filterable
            remote
            :remote-method="handleWarehouseSearch"
          >
            <el-option
              v-for="warehouse in warehouseList"
              :key="warehouse.id"
              :label="`${warehouse.warehouseName}（编码: ${warehouse.warehouseCode}）`"
              :value="warehouse.id"
            />
          </el-select>
        </el-form-item>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAudit">确定审核</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { saleOrderApi as orderApi } from '@/api/sale';
import { customerApi, materialApi, warehouseApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  customerId: '',
  status: '',
});

// 表格数据
const orderList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增销售订单');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const orderDetail = reactive({
  id: '',
  orderNo: '',
  saleDate: '',
  customerId: '',
  customerName: '',
  totalAmount: 0,
  status: '',
  remark: '',
  items: [],
});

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

// 客户搜索加载状态
const customerLoading = ref(false);

// 物料列表
const materialList = ref([]);

// 物料搜索加载状态
const materialLoading = ref(false);

// 仓库列表
const warehouseList = ref([]);

// 审核弹窗
const auditDialogVisible = ref(false);
const selectedWarehouseId = ref('');
const orderIdToAudit = ref('');

// 获取客户列表
const { execute: getCustomers } = useApi(async () => {
  try {
    const response = await customerApi.query('');
    if (response.code === 200) {
      customerList.value = response.data;
    }
  } catch (error) {
    console.error('获取客户列表失败:', error);
  }
});

// 搜索客户
const searchCustomer = async (keyword) => {
  customerLoading.value = true;
  try {
    const response = await customerApi.query(keyword);
    if (response.code === 200) {
      customerList.value = response.data;
    }
  } catch (error) {
    console.error('搜索客户失败:', error);
  } finally {
    customerLoading.value = false;
  }
};

// 获取物料列表
const { execute: getMaterials } = useApi(async () => {
  try {
    const response = await materialApi.search('');
    if (response.code === 200) {
      materialList.value = response.data;
    }
  } catch (error) {
    console.error('获取物料列表失败:', error);
  }
});

// 搜索物料
const searchMaterial = async (keyword) => {
  materialLoading.value = true;
  try {
    const response = await materialApi.search(keyword);
    if (response.code === 200) {
      materialList.value = response.data;
    }
  } catch (error) {
    console.error('搜索物料失败:', error);
  } finally {
    materialLoading.value = false;
  }
};

// 物料选择变化处理
const handleMaterialChange = (item, materialId) => {
  const material = materialList.value.find(m => String(m.id) === String(materialId));
  if (material) {
    item.spec = material.spec || '';
    item.unit = material.unit || '';
    item.price = material.saleReferencePrice || 0;
    calculateSubtotal(item);
  }
};

// 表单验证规则
const rules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'blur' }],
  orderDate: [{ required: true, message: '请选择订单时间', trigger: 'blur' }],
  items: [{ required: true, message: '请添加订单明细', trigger: 'blur' }],
};

// 获取状态类名
const getStatusClass = (status) => {
  const statusNum = Number(status);
  switch (statusNum) {
    case 1:
      return 'status-warning';
    case 2:
      return 'status-success';
    case 3:
      return 'status-success';
    case 4:
      return 'status-error';
    default:
      return '';
  }
};

// 获取状态文本
const getStatusText = (status) => {
  const statusNum = Number(status);
  switch (statusNum) {
    case 1:
      return '待审核';
    case 2:
      return '已审核';
    case 3:
      return '已完成';
    case 4:
      return '已取消';
    default:
      return '';
  }
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getOrders,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      const requestParams = {
        orderNo: searchForm.orderNo,
        pageNum: params.page,
        pageSize: params.size,
        orderBy: '',
        orderDirection: ''
      };

      if (searchForm.customerId) {
        requestParams.customerId = Number(searchForm.customerId);
      }

      if (searchForm.status !== '') {
        requestParams.status = Number(searchForm.status);
      }

      const response = await orderApi.getPage(requestParams);

      if (response.code === 200) {
        orderList.value = response.data.list || [];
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
      const data = response.data;
      // 填充详情数据
      orderDetail.id = data.id;
      orderDetail.orderNo = data.orderNo;
      orderDetail.saleDate = data.saleDate;
      orderDetail.customerId = data.customerId;
      orderDetail.customerName = data.customerName;
      orderDetail.totalAmount = data.totalAmount;
      orderDetail.status = data.status;
      orderDetail.remark = data.remark;
      orderDetail.items = data.items || [];
      // 打开详情对话框
      detailDialogVisible.value = true;
    }
  } catch (error) {
    console.error('获取订单详情失败:', error);
    ElMessage.error('获取订单详情失败');
  }
};

// 获取物料名称
const getMaterialName = (materialId) => {
  if (!materialId) return '-';
  const material = materialList.value.find((m) => m.id === materialId);
  return material ? material.materialName : '-';
};

// 打开审核弹窗
const openAuditDialog = () => {
  orderIdToAudit.value = orderDetail.id;
  selectedWarehouseId.value = '';
  handleWarehouseSearch('');
  auditDialogVisible.value = true;
};

// 仓库搜索
const handleWarehouseSearch = async (keyword) => {
  try {
    const response = await warehouseApi.search(keyword || '');
    if (response.code === 200) {
      warehouseList.value = response.data;
    }
  } catch (error) {
    console.error('搜索仓库失败:', error);
  }
};

// 确认审核
const confirmAudit = async () => {
  if (!selectedWarehouseId.value) {
    ElMessage.error('请选择出库仓库');
    return;
  }

  try {
    const response = await orderApi.approve(orderIdToAudit.value, selectedWarehouseId.value);
    if (response.code === 200) {
      ElMessage.success('审核成功');
      auditDialogVisible.value = false;
      detailDialogVisible.value = false;
      getOrders();
    }
  } catch (error) {
    console.error('审核订单失败:', error);
    ElMessage.error('审核失败');
  }
};

// 拒绝订单
const handleReject = () => {
  ElMessageBox.confirm('确定要拒绝该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await orderApi.reject(orderDetail.id);
        if (response.code === 200) {
          ElMessage.success('已拒绝');
          detailDialogVisible.value = false;
          getOrders();
        }
      } catch (error) {
        console.error('拒绝订单失败:', error);
        ElMessage.error('拒绝失败');
      }
    })
    .catch(() => {});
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



onMounted(async () => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    await getCustomers();
    await getMaterials();
    await getOrders();
  }
});

// 组件卸载时的清理逻辑
onUnmounted(() => {
  // 关闭所有弹窗以防止 DOM 操作错误
  dialogVisible.value = false;
  detailDialogVisible.value = false;
  // 清理任何正在进行的异步操作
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

.order-detail {
  padding: 10px 0;
}

.detail-section {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  border-left: 4px solid #409eff;
  padding-left: 12px;
}

.total-amount {
  font-size: 18px;
  font-weight: 600;
  color: #f56c6c;
}

.remark-content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  color: #606266;
  line-height: 1.6;
}

/* el-descriptions 文本省略 */
:deep(.el-descriptions__cell) {
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
