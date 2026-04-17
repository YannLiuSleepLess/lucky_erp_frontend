<template>
  <div class="order-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="订单编号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入订单编号"
          />
        </el-form-item>
        <el-form-item label="供应商ID">
          <el-input
            v-model="searchForm.supplierId"
            placeholder="请输入供应商ID"
          />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
            <el-option label="全部" value="" />
            <el-option label="草稿" value="1" />
            <el-option label="已审核" value="2" />
            <el-option label="已拒绝" value="3" />
            <el-option label="已完成" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="下单日期">
          <el-date-picker
            v-model="searchForm.purchaseDate"
            type="date"
            placeholder="请选择下单日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 15px">
      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">+ 新增采购订单</el-button>
        <el-button @click="handleExport">导出</el-button>
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <BaseTable :data="orderList" :show-action="true" action-width="120">
          <el-table-column prop="orderCode" label="订单编号" min-width="120">
            <template #default="scope">
              <el-link type="primary" @click="handleDetail(scope.row.id)">{{
                scope.row.orderCode
              }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="supplierName" label="供应商名称" min-width="150" />
          <el-table-column
            prop="totalAmount"
            label="订单金额"
            min-width="100"
            align="right"
          >
            <template #default="scope">
              ¥{{
                scope.row.totalAmount.toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              }}
            </template>
          </el-table-column>
          <el-table-column prop="orderDate" label="下单日期" min-width="100">
            <template #default="scope">
              {{ formatDateOnly(scope.row.orderDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="订单状态" min-width="80">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="200">
            <template #default="scope">
              {{ scope.row.remark || '-' }}
            </template>
          </el-table-column>
          <template #action="{ row }">
            <div class="action-btns">

              <span
                class="action-link"
                v-if="row.status === '0'"
                @click="handleEdit(row)"
                >编辑</span
              >
              
              <span class="action-link" @click="handleDetail(row.id)"
                >详情</span
              >
              <span
                class="action-link danger"
                @click="handleDelete(row.id)"
                >删除</span
              >
            </div>
          </template>
        </BaseTable>
      </div>

      <!-- 分页 -->
      <BasePagination
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <div class="form">
        <div class="form-item">
          <label class="form-label required">订单编号</label>
          <div class="form-control">
            <el-input
              v-model="form.orderNo"
              placeholder="请输入订单编号"
              style="width: 100%"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label required">订单日期</label>
          <div class="form-control">
            <el-date-picker
              v-model="form.purchaseDate"
              type="date"
              placeholder="请选择订单日期"
              style="width: 200px"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label required">供应商ID</label>
          <div class="form-control">
            <el-input
              v-model="form.supplierId"
              placeholder="请输入供应商ID"
              style="width: 200px"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">备注</label>
          <div class="form-control">
            <el-input
              v-model="form.remark"
              type="textarea"
              placeholder="请输入备注"
            />
          </div>
        </div>

        <!-- 采购订单明细 -->
        <div class="form-item">
          <label class="form-label required">订单明细</label>
          <div class="form-control">
            <el-table :data="form.items" style="width: 100%">
              <el-table-column type="index" label="序号" width="80" />
              <el-table-column prop="materialId" label="物料ID" width="120">
                <template #default="scope">
                  <el-input
                    v-model="scope.row.materialId"
                    placeholder="请输入物料ID"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="quantity" label="数量" width="100">
                <template #default="scope">
                  <el-input
                    v-model.number="scope.row.quantity"
                    type="number"
                    placeholder="请输入数量"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="unitPrice" label="单价" width="100">
                <template #default="scope">
                  <el-input
                    v-model.number="scope.row.unitPrice"
                    type="number"
                    placeholder="请输入单价"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="subtotal" label="金额" width="120">
                <template #default="scope">
                  <span
                    >¥{{
                      (scope.row.unitPrice * scope.row.quantity || 0).toFixed(2)
                    }}</span
                  >
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100">
                <template #default="scope">
                  <el-button
                    link
                    class="danger"
                    @click="removeItem(scope.$index)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <el-button
              type="primary"
              size="small"
              @click="addItem"
              style="margin-top: 10px"
              >添加明细</el-button
            >
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="采购订单详情" width="800px">
      <div class="detail-container">
        <!-- 订单基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">基本信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <label class="detail-label">订单编号：</label>
              <span class="detail-value">{{ detailData.orderNo }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">订单日期：</label>
              <span class="detail-value">{{ formatDateOnly(detailData.purchaseDate) }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">供应商ID：</label>
              <span class="detail-value">{{ detailData.supplierId }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">供应商名称：</label>
              <span class="detail-value">{{ detailData.supplierName }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">订单状态：</label>
              <span class="detail-value">
                <el-tag :type="getStatusType(detailData.status)">
                  {{ getStatusText(detailData.status) }}
                </el-tag>
              </span>
            </div>
            <div class="detail-item">
              <label class="detail-label">订单金额：</label>
              <span class="detail-value">¥{{ (detailData.totalAmount || 0).toFixed(2) }}</span>
            </div>
            <div class="detail-item full-width">
              <label class="detail-label">备注：</label>
              <span class="detail-value">{{ detailData.remark || '-' }}</span>
            </div>
          </div>
        </div>

        <!-- 订单明细 -->
        <div class="detail-section">
          <h3 class="section-title">订单明细</h3>
          <el-table :data="detailData.items" style="width: 100%">
            <el-table-column type="index" label="序号" width="80" />
            <el-table-column prop="materialId" label="物料ID" width="120" />
            <el-table-column prop="materialCode" label="物料编码" width="150" />
            <el-table-column prop="materialName" label="物料名称" width="180" />
            <el-table-column prop="specification" label="规格" width="120" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="quantity" label="数量" width="100" />
            <el-table-column prop="unitPrice" label="单价" width="100">
              <template #default="scope">
                ¥{{ (scope.row.unitPrice || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="subtotal" label="金额" width="120">
              <template #default="scope">
                ¥{{ (scope.row.subtotal || 0).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="detailData.status == 1" type="primary" @click="handleAudit(detailData.id, '2')">审核通过</el-button>
          <el-button v-if="detailData.status == 1" type="danger" @click="handleAudit(detailData.id, '3')">拒绝</el-button>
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
import { purchaseOrderApi } from '../../api/purchase';
import { useRouter } from 'vue-router';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDateOnly } from '../../utils/date';

const router = useRouter();

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  supplierId: '',
  status: '',
  purchaseDate: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const orderList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增采购订单');
const formRef = ref(null);

// 订单详情对话框
const detailDialogVisible = ref(false);
const detailData = reactive({
  id: '',
  orderNo: '',
  purchaseDate: '',
  supplierId: '',
  supplierName: '',
  status: '',
  totalAmount: 0,
  remark: '',
  createTime: '',
  items: [],
});

// 表单数据
const form = reactive({
  id: '',
  orderNo: '',
  purchaseDate: '',
  supplierId: '',
  status: '',
  totalAmount: 0,
  remark: '',
  items: [],
});

// 表单验证规则
const rules = {
  orderNo: [{ required: true, message: '请输入订单编号', trigger: 'blur' }],
  purchaseDate: [
    { required: true, message: '请选择订单日期', trigger: 'blur' },
  ],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'blur' }],
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    1: '草稿',
    2: '已审核',
    3: '已拒绝',
    4: '已完成',
  };
  return statusMap[status] || status;
};

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    1: 'warning',
    2: 'info',
    3: 'danger',
    4: 'success',
  };
  return typeMap[status] || 'info';
};

// 分页API调用
const { loading: listLoading, execute: getOrders } = usePaginationApi(
  async (params) => {
    try {
      const res = await purchaseOrderApi.pageQuery({
        orderNo: searchForm.orderNo,
        supplierId: searchForm.supplierId,
        status: searchForm.status,
        purchaseDate: searchForm.purchaseDate ? formatDateOnly(searchForm.purchaseDate) : '',
        pageNum: params.page,
        pageSize: params.size,
        orderBy: '',
        orderDirection: '',
      });
      if (res.code === 200) {
        orderList.value = res.data.list.map((item) => ({
          id: item.id,
          orderCode: item.orderNo,
          supplierName: item.supplierName,
          totalAmount: item.totalAmount,
          orderDate: item.purchaseDate,
          status: item.status.toString(),
          remark: item.remark,
        }));
        total.value = Number(res.data.total);
      } else {
        ElMessage.error(res.message || '获取采购订单列表失败');
      }
      return res;
    } catch (error) {
      console.error('获取采购订单列表失败:', error);
      ElMessage.error('获取采购订单列表失败');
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
  dialogTitle.value = '新增采购订单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.purchaseDate = new Date();
  form.items = [];
  form.totalAmount = 0;
  form.status = '1'; // 草稿状态
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  try {
    const res = await purchaseOrderApi.getById(row.id);
    if (res.code === 200) {
      dialogTitle.value = '编辑采购订单';
      form.id = res.data.id;
      form.orderNo = res.data.orderNo;
      form.purchaseDate = res.data.purchaseDate;
      form.supplierId = res.data.supplierId;
      form.status = res.data.status;
      form.totalAmount = res.data.totalAmount;
      form.remark = res.data.remark;
      form.items = res.data.items.map((item) => ({
        id: item.id,
        materialId: item.materialId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      }));
      dialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取采购订单详情失败');
    }
  } catch (error) {
    console.error('获取采购订单详情失败:', error);
    ElMessage.error('获取采购订单详情失败');
  }
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该采购订单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await purchaseOrderApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getOrders();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      } catch (error) {
        console.error('删除采购订单失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 审核
const handleAudit = (id, status) => {
  ElMessageBox.confirm(
    `确定要${status === '2' ? '通过' : '拒绝'}该采购订单吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async () => {
      try {
        const res =
          status === '2'
            ? await purchaseOrderApi.audit(id)
            : await purchaseOrderApi.reject(id);
        if (res.code === 200) {
          ElMessage.success(`${status === '2' ? '通过' : '拒绝'}成功`);
          getOrders();
          // 重新获取订单详情并更新弹窗
          await handleDetail(id);
        } else {
          ElMessage.error(
            res.message || `${status === '2' ? '通过' : '拒绝'}失败`
          );
        }
      } catch (error) {
        console.error(
          `${status === '2' ? '通过' : '拒绝'}采购订单失败:`,
          error
        );
        ElMessage.error(`${status === '2' ? '通过' : '拒绝'}失败`);
      }
    })
    .catch(() => {
      // 取消审核
    });
};

// 查看详情
const handleDetail = async (id) => {
  try {
    const res = await purchaseOrderApi.getById(id);
    if (res.code === 200) {
      // 填充详情数据
      detailData.id = res.data.id;
      detailData.orderNo = res.data.orderNo;
      detailData.purchaseDate = res.data.purchaseDate;
      detailData.supplierId = res.data.supplierId;
      detailData.supplierName = res.data.supplierName;
      detailData.status = res.data.status;
      detailData.totalAmount = res.data.totalAmount;
      detailData.remark = res.data.remark;
      detailData.createTime = res.data.createTime;
      detailData.items = res.data.items || [];
      // 显示详情对话框
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取采购订单详情失败');
    }
  } catch (error) {
    console.error('获取采购订单详情失败:', error);
    ElMessage.error('获取采购订单详情失败');
  }
};

// 导出
const handleExport = () => {
  ElMessage.success('导出成功');
};


// 添加明细
const addItem = () => {
  form.items.push({
    materialId: '',
    quantity: 0,
    unitPrice: 0,
    subtotal: 0,
  });
};

// 删除明细
const removeItem = (index) => {
  form.items.splice(index, 1);
  // 重新计算总金额
  calculateTotal();
};

// 计算总金额
const calculateTotal = () => {
  form.totalAmount = form.items.reduce((sum, item) => {
    return sum + (item.unitPrice * item.quantity || 0);
  }, 0);
};

// 提交表单
const handleSubmit = async () => {
  // 验证订单明细是否为空
  if (form.items.length === 0) {
    ElMessage.error('请添加订单明细');
    return;
  }

  // 计算订单总金额
  calculateTotal();

  try {
    let res;
    if (form.id) {
      res = await purchaseOrderApi.update({
        id: form.id,
        orderNo: form.orderNo,
        purchaseDate: form.purchaseDate,
        supplierId: form.supplierId,
        status: form.status,
        totalAmount: form.totalAmount,
        remark: form.remark,
        items: form.items.map((item) => ({
          id: item.id,
          materialId: item.materialId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
      });
    } else {
      res = await purchaseOrderApi.add({
        orderNo: form.orderNo,
        purchaseDate: form.purchaseDate,
        supplierId: form.supplierId,
        status: form.status,
        totalAmount: form.totalAmount,
        remark: form.remark,
        items: form.items.map((item) => ({
          materialId: item.materialId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
      });
    }
    if (res.code === 200) {
      ElMessage.success(form.id ? '修改成功' : '新增成功');
      dialogVisible.value = false;
      getOrders();
    } else {
      ElMessage.error(res.message || (form.id ? '修改失败' : '新增失败'));
    }
  } catch (error) {
    console.error(form.id ? '修改采购订单失败:' : '新增采购订单失败:', error);
    ElMessage.error(form.id ? '修改失败' : '新增失败');
  }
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

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getOrders();
  }
});
</script>

<style scoped>
.order-container {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-info {
  font-size: 14px;
  color: #606266;
}

.pagination-btns {
  display: flex;
  gap: 5px;
}

.pagination-btns .el-button {
  min-width: 32px;
  padding: 0 8px;
}

.pagination-btns .el-button.active {
  background-color: #409eff;
  border-color: #409eff;
  color: white;
}

.action-btns {
  display: flex;
  gap: 15px;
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

.table-container {
  width: 100%;
  overflow-x: auto;
  margin-bottom: 20px;
  white-space: nowrap;
}

.table-container .el-table {
  width: 100% !important;
}

.table-container::-webkit-scrollbar {
  height: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}

.form {
  margin: 0;
}

.form-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-start;
}

.form-label {
  width: 100px;
  font-size: 14px;
  color: #666;
  white-space: nowrap;
  margin-right: 16px;
  padding-top: 6px;
}

.form-label.required::before {
  content: '*';
  color: #ff4d4f;
  margin-right: 4px;
}

.form-control {
  flex: 1;
}

.form-control textarea {
  width: 100%;
  min-height: 80px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 订单详情样式 */
.detail-container {
  padding: 10px 0;
}

.detail-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 12px;
  color: #333;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 8px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-label {
  width: 100px;
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
  margin-right: 12px;
}

.detail-value {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

@media screen and (max-width: 768px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
