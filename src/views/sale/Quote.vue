<template>
  <div class="quote-container">
    <div class="content">
      <!-- 搜索卡片 -->
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">报价编号</label>
              <el-input
                v-model="searchForm.quoteNo"
                placeholder="请输入报价编号"
                style="width: 180px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">客户</label>
              <el-select
                v-model="searchForm.customerId"
                placeholder="请选择客户"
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
            <el-button type="primary" @click="handleAdd">+ 新增报价</el-button>
            <el-button
              type="danger"
              @click="handleBatchDelete"
              :disabled="selectedRows.length === 0"
              >批量删除</el-button
            >
          </div>

          <!-- 数据表格 -->
          <BaseTable
            :data="quoteList"
            :show-selection="true"
            :show-action="true"
            action-width="160"
            @selection-change="handleSelectionChange"
          >
            <el-table-column prop="quoteNo" label="报价编号">
              <template #default="scope">
                <el-link type="primary" @click="handleView(scope.row)">
                  {{ scope.row.quoteNo }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="customerName" label="客户名称" width="180" />
            <el-table-column prop="quoteDate" label="报价时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.quoteDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="validityPeriod" label="有效期至" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.validityPeriod) }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" width="280" show-overflow-tooltip />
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
            <template #action="{ row }">
              <div class="action-btns">
                <span class="action-link" @click="handleView(row)">详情</span>
                <span class="action-link" @click="handleEdit(row)" v-if="row.status === 0">编辑</span>
                <span class="action-link danger" @click="handleDelete(row.id)">删除</span>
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
        <el-form-item label="报价编号" prop="quoteNo">
          <el-input
            v-model="form.quoteNo"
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
            @change="handleCustomerChange"
          >
            <el-option
              v-for="customer in customerList"
              :key="customer.id"
              :label="customer.customerName"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="报价时间" prop="quoteDate">
          <el-date-picker
            v-model="form.quoteDate"
            type="datetime"
            placeholder="请选择报价时间"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="有效期至" prop="validUntil">
          <el-date-picker
            v-model="form.validUntil"
            type="datetime"
            placeholder="请选择有效期至"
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
        <el-form-item label="报价明细" prop="items">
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
                  min="0"
                  @change="calculateSubtotal(scope.row)"
                  @input="handleQuantityInput(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="报价单价" width="120">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.price"
                  type="number"
                  placeholder="请输入单价"
                  min="0"
                  step="0.01"
                  @change="calculateSubtotal(scope.row)"
                  @input="handlePriceInput(scope.row)"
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="报价单详情" width="900px">
      <div class="quote-detail">
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="报价编号">
              {{ detailData.quoteNo }}
            </el-descriptions-item>
            <el-descriptions-item label="客户名称">
              {{ detailData.customerName }}
            </el-descriptions-item>
            <el-descriptions-item label="报价时间">
              {{ formatDate(detailData.quoteDate) }}
            </el-descriptions-item>
            <el-descriptions-item label="有效期至">
              {{ formatDate(detailData.validityPeriod) }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <span
                class="status-tag"
                :class="getStatusClass(detailData.status)"
              >
                {{ detailData.statusText }}
              </span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section" v-if="detailData.remark">
          <h4 class="section-title">备注</h4>
          <div class="remark-content">{{ detailData.remark }}</div>
        </div>

        <div class="detail-section">
          <h4 class="section-title">报价明细</h4>
          <el-table :data="detailData.items" style="width: 100%" border>
            <el-table-column prop="id" label="序号" width="80" type="index" />
            <el-table-column prop="materialName" label="物料名称" width="180">
              <template #default="scope">
                {{ getMaterialName(scope.row.materialId) }}
              </template>
            </el-table-column>
            <el-table-column label="规格" width="120">
              <template #default="scope">
                {{ scope.row.specification || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                {{ scope.row.unit || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="120">
              <template #default="scope">
                {{ (scope.row.quantity || 0).toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="quoteUnitPrice" label="报价单价" width="120">
              <template #default="scope">
                ¥{{
                  (scope.row.quoteUnitPrice || 0).toLocaleString('zh-CN', {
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
          <el-button type="primary" @click="handleGenerateOrderFromDetail" v-if="detailData.status === 0">生成订单</el-button>
          <el-button type="danger" @click="handleCancelQuote" v-if="detailData.status === 0">取消报价单</el-button>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { saleQuoteApi as quoteApi } from '@/api/sale';
import { customerApi, materialApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  quoteNo: '',
  customerId: '',
});

// 表格数据
const quoteList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增销售报价');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = ref({
  quoteNo: '',
  customerName: '',
  status: null,
  statusText: '',
  quoteDate: '',
  validityPeriod: '',
  remark: '',
  items: [],
});

// 表单数据
const form = reactive({
  id: '',
  quoteNo: '',
  customerId: '',
  customerName: '',
  quoteDate: '',
  validUntil: '',
  remark: '',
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

// 客户选择变化处理
const handleCustomerChange = (customerId) => {
  const customer = customerList.value.find(c => String(c.id) === String(customerId));
  form.customerName = customer ? customer.customerName : '';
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
  quoteDate: [{ required: true, message: '请选择报价时间', trigger: 'blur' }],
  validUntil: [{ required: true, message: '请选择有效期至', trigger: 'blur' }],
  items: [{ required: true, message: '请添加报价明细', trigger: 'blur' }],
};

// 处理数量输入
const handleQuantityInput = (item) => {
  if (item.quantity < 0) {
    item.quantity = 0;
  }
};

// 处理单价输入
const handlePriceInput = (item) => {
  if (item.price < 0) {
    item.price = 0;
  }
};

// 验证明细项
const validateItem = (item) => {
  if (!item.materialId) {
    return { valid: false, message: '请选择物料' };
  }
  if (!item.quantity || item.quantity <= 0) {
    return { valid: false, message: '数量必须大于0' };
  }
  if (!item.price || item.price < 0) {
    return { valid: false, message: '单价不能为负数' };
  }
  return { valid: true };
};

// 获取状态类名
const getStatusClass = (status) => {
  const statusNum = Number(status);
  switch (statusNum) {
    case 0:
      return 'status-warning';
    case 1:
      return 'status-success';
    case 2:
      return 'status-error';
    default:
      return '';
  }
};

// 获取状态文本
const getStatusText = (status) => {
  const statusNum = Number(status);
  switch (statusNum) {
    case 0:
      return '草稿';
    case 1:
      return '已转订单';
    case 2:
      return '已取消';
    default:
      return '';
  }
};

// 根据客户ID获取客户名称
const getCustomerName = (customerId) => {
  if (!customerId) return '';
  const customer = customerList.value.find(c => String(c.id) === String(customerId));
  return customer ? customer.customerName : '';
};

// 获取物料名称
const getMaterialName = (materialId) => {
  if (!materialId) return '-';
  const material = materialList.value.find(m => m.id === materialId);
  return material ? material.materialName : '-';
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getQuotes,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      const requestParams = {
        quoteNo: searchForm.quoteNo,
        pageNum: params.page,
        pageSize: params.size,
        orderBy: '',
        orderDirection: ''
      };

      if (searchForm.customerId) {
        requestParams.customerId = Number(searchForm.customerId);
      }

      const response = await quoteApi.getPage(requestParams);

      if (response.code === 200) {
        quoteList.value = response.data.list || [];
      }
      return response;
    } catch (error) {
      console.error('获取报价列表失败:', error);
      ElMessage.error('获取报价列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  getQuotes();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getQuotes();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增销售报价';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.items = [];
  addItem();
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  try {
    const response = await quoteApi.getById(row.id);
    if (response.code === 200) {
      dialogTitle.value = '编辑销售报价';
      const data = response.data;
      form.id = data.id;
      form.quoteNo = data.quoteNo;
      form.customerId = data.customerId;
      form.customerName = data.customerName || '';
      form.quoteDate = data.quoteDate;
      form.validUntil = data.validityPeriod;
      form.remark = data.remark;
      form.items = data.items ? data.items.map((item) => ({
        id: item.id,
        materialId: item.materialId,
        materialName: item.materialName || '',
        spec: item.specification || '',
        unit: item.unit || '',
        quantity: item.quantity,
        price: item.quoteUnitPrice || item.quotePrice,
        subtotal: item.subtotal,
      })) : [];
      const existingMaterialIds = form.items.map(item => item.materialId);
      const materialsToAdd = data.items ? data.items.filter(item => !materialList.value.find(m => m.id === item.materialId)).map(item => ({
        id: item.materialId,
        materialName: item.materialName,
        spec: item.specification || '',
        unit: item.unit || '',
        saleReferencePrice: item.quoteUnitPrice || 0,
      })) : [];
      if (materialsToAdd.length > 0) {
        materialList.value = [...materialList.value, ...materialsToAdd];
      }
      dialogVisible.value = true;
    }
  } catch (error) {
    console.error('获取报价详情失败:', error);
    ElMessage.error('获取报价详情失败');
  }
};

// 查看
const handleView = async (row) => {
  try {
    const response = await quoteApi.getById(row.id);
    if (response.code === 200) {
      const data = response.data;
      detailData.value = {
        id: data.id || '',
        quoteNo: data.quoteNo || '',
        customerName: data.customerName || '',
        status: data.status,
        statusText: getStatusText(data.status),
        quoteDate: data.quoteDate || '',
        validityPeriod: data.validityPeriod || '',
        remark: data.remark || '',
        items: data.items || [],
      };
      detailDialogVisible.value = true;
    }
  } catch (error) {
    console.error('获取报价详情失败:', error);
    ElMessage.error('获取报价详情失败');
  }
};



// 生成订单
const handleGenerateOrder = (row) => {
  ElMessageBox.confirm('确定要生成销售订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await quoteApi.convertToOrder(row.id);
        if (response.code === 200) {
          ElMessage.success('生成订单成功');
          getQuotes();
        }
      } catch (error) {
        console.error('生成订单失败:', error);
        ElMessage.error('生成订单失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 从详情弹窗生成订单
const handleGenerateOrderFromDetail = () => {
  ElMessageBox.confirm('确定要生成销售订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await quoteApi.convertToOrder(detailData.value.id);
        if (response.code === 200) {
          ElMessage.success('生成订单成功');
          detailDialogVisible.value = false;
          getQuotes();
        }
      } catch (error) {
        console.error('生成订单失败:', error);
        ElMessage.error('生成订单失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 取消报价单
const handleCancelQuote = () => {
  ElMessageBox.confirm('确定要取消该报价单吗？取消后无法恢复。', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await quoteApi.cancel(detailData.value.id);
        if (response.code === 200) {
          ElMessage.success('取消成功');
          detailDialogVisible.value = false;
          getQuotes();
        }
      } catch (error) {
        console.error('取消报价单失败:', error);
        ElMessage.error('取消失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该报价吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await quoteApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getQuotes();
        }
      } catch (error) {
        console.error('删除报价失败:', error);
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
    ElMessage.warning('请选择要删除的报价');
    return;
  }
  ElMessageBox.confirm('确定要批量删除选中的报价吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const ids = selectedRows.value.map((row) => row.id);
        // 逐个删除报价单
        for (const id of ids) {
          await quoteApi.delete(id);
        }
        ElMessage.success('批量删除成功');
        getQuotes();
      } catch (error) {
        console.error('批量删除报价失败:', error);
        ElMessage.error('批量删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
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
};

// 计算小计
const calculateSubtotal = (item) => {
  item.subtotal = (item.quantity || 0) * (item.price || 0);
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      for (const item of form.items) {
        const result = validateItem(item);
        if (!result.valid) {
          ElMessage.error(result.message);
          return;
        }
      }
      try {
        const requestData = {
          quoteNo: form.quoteNo,
          quoteDate: form.quoteDate,
          customerId: form.customerId,
          customerName: form.customerName,
          validityPeriod: form.validUntil,
          remark: form.remark,
          items: form.items.map((item) => ({
            id: item.id || 0,
            materialId: item.materialId,
            quantity: item.quantity,
            quoteUnitPrice: item.price,
          })),
        };

        let response;
        if (form.id) {
          requestData.id = form.id;
          response = await quoteApi.update(requestData);
        } else {
          response = await quoteApi.create(requestData);
        }

        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getQuotes();
        }
      } catch (error) {
        console.error(form.id ? '修改报价失败:' : '新增报价失败:', error);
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
    await getQuotes();
  }
});
</script>

<style scoped>
.quote-container {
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

.quote-detail {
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

.remark-content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  color: #606266;
  line-height: 1.6;
}
</style>
