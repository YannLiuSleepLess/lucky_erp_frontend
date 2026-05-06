<template>
  <div class="inbound-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="入库单号">
          <el-input
            v-model="searchForm.inboundCode"
            placeholder="请输入入库单号"
          />
        </el-form-item>
        <el-form-item label="采购订单号">
          <el-input
            v-model="searchForm.orderCode"
            placeholder="请输入采购订单号"
          />
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="searchForm.supplierName" placeholder="全部" style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="华为技术有限公司" value="华为技术有限公司" />
            <el-option label="苹果中国代理" value="苹果中国代理" />
            <el-option
              label="小米科技有限责任公司"
              value="小米科技有限责任公司"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入库状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 100px">
            <el-option label="全部" value="" />
            <el-option label="待入库" value="1" />
            <el-option label="已完成" value="2" />
            <el-option label="已取消" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库日期">
          <el-date-picker
            v-model="searchForm.inboundDate"
            type="date"
            placeholder="请选择入库日期"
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
        <el-button type="primary" @click="handleAdd">+ 新增入库单</el-button>
        <el-button @click="handleExport">导出</el-button>
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <BaseTable :data="inboundList" :show-action="true" action-width="120">
          <el-table-column prop="inboundCode" label="入库单号" min-width="120">
            <template #default="scope">
              <el-link type="primary" @click="handleDetail(scope.row.id)">
                {{ scope.row.inboundCode }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column prop="orderCode" label="采购订单编码" min-width="120" />
          <el-table-column prop="supplierName" label="供应商" min-width="120" />
          <el-table-column prop="warehouseName" label="入库仓库" min-width="100" />
          <el-table-column prop="totalAmount" label="入库金额" min-width="100" align="right">
            <template #default="scope">
              ¥{{
                scope.row.totalAmount.toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              }}
            </template>
          </el-table-column>
          <el-table-column prop="inboundDate" label="入库时间" min-width="160">
            <template #default="scope">
              {{ formatDate(scope.row.inboundDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" min-width="160">
            <template #default="scope">
              {{ formatDate(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="150" />
          <el-table-column prop="status" label="状态" min-width="80">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <template #action="{ row }">
              <div class="action-btns">
                <span
                  class="action-link"
                  v-if="row.status === '1'"
                  @click="handleAudit(row.id)"
                  >确认</span
                >
                <span
                  class="action-link"
                  v-if="row.status === '1'"
                  @click="handleEdit(row)"
                  >编辑</span
                >
                <span
                  class="action-link danger"
                  v-if="row.status === '1'"
                  @click="handleDelete(row.id)"
                  >删除</span
                >
                <span class="action-link" @click="handleDetail(row.id)"
                  >详情</span
                >
                <span class="action-link" @click="handlePrint(row.id)">打印</span>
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
          <label class="form-label required">入库单号</label>
          <div class="form-control">
            <el-input
              v-model="form.inboundCode"
              placeholder="系统自动生成"
              disabled
              style="width: 100%"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label required">采购订单编码</label>
          <div class="form-control">
            <el-input
              v-model="form.orderCode"
              placeholder="请输入采购订单编码"
              style="width: 100%"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label required">入库日期</label>
          <div class="form-control">
            <el-date-picker
              v-model="form.inboundDate"
              type="date"
              placeholder="请选择入库日期"
              style="width: 200px"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label required">供应商</label>
          <div class="form-control">
            <el-select
              v-model="form.supplierName"
              placeholder="请选择供应商"
              style="width: 200px"
            >
              <el-option label="华为技术有限公司" value="华为技术有限公司" />
              <el-option label="苹果中国代理" value="苹果中国代理" />
              <el-option
                label="小米科技有限责任公司"
                value="小米科技有限责任公司"
              />
              <el-option label="得力集团" value="得力集团" />
            </el-select>
          </div>
        </div>
        <div class="form-item">
          <label class="form-label required">入库仓库</label>
          <div class="form-control">
            <el-select
              v-model="form.warehouseName"
              placeholder="请选择入库仓库"
              style="width: 200px"
            >
              <el-option label="总部主仓库" value="总部主仓库" />
              <el-option label="华东分仓库" value="华东分仓库" />
              <el-option label="华南分仓库" value="华南分仓库" />
            </el-select>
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

        <!-- 入库明细 -->
        <div class="form-item">
          <label class="form-label required">入库明细</label>
          <div class="form-control" style="max-width: 100%; overflow-x: auto">
            <el-table :data="form.items" style="width: 100%; min-width: 800px">
              <el-table-column type="index" label="序号" width="80" />
              <el-table-column prop="materialId" label="商品编码" width="120">
                <template #default="scope">
                  <el-input
                    v-model="scope.row.materialId"
                    placeholder="请输入商品编码"
                  />
                </template>
              </el-table-column>
              <el-table-column
                prop="materialName"
                label="商品名称"
                min-width="150"
              >
                <template #default="scope">
                  <el-input
                    v-model="scope.row.materialName"
                    placeholder="请输入商品名称"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="spec" label="规格型号" min-width="120">
                <template #default="scope">
                  <el-input
                    v-model="scope.row.spec"
                    placeholder="请输入规格型号"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="unit" label="单位" width="80">
                <template #default="scope">
                  <el-input v-model="scope.row.unit" placeholder="单位" />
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
              <el-table-column prop="quantity" label="数量" width="100">
                <template #default="scope">
                  <el-input
                    v-model.number="scope.row.quantity"
                    type="number"
                    placeholder="请输入数量"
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="采购入库单详情" width="900px">
      <div class="inbound-detail">
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="入库单号">
              {{ detailData.stockInNo }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(detailData.status)">
                {{ getStatusText(detailData.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="采购订单编码">
              {{ detailData.purchaseOrderNo || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="入库日期">
              {{ formatDateOnly(detailData.stockInDate) }}
            </el-descriptions-item>
            <el-descriptions-item label="供应商">
              {{ detailData.supplierName }}
            </el-descriptions-item>
            <el-descriptions-item label="入库仓库">
              {{ detailData.warehouseName }}
            </el-descriptions-item>
            <el-descriptions-item label="入库金额">
              <span class="total-amount">
                ¥{{ detailData.totalAmount ? detailData.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00' }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">
              {{ detailData.remark || '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4 class="section-title">入库明细</h4>
          <el-table :data="detailData.items || []" style="width: 100%" border>
            <el-table-column type="index" label="序号" width="80" />
            <el-table-column prop="materialCode" label="商品编码" width="120" />
            <el-table-column prop="materialName" label="商品名称" min-width="150" />
            <el-table-column prop="specification" label="规格型号" min-width="120">
              <template #default="scope">
                {{ scope.row.specification || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="unit" label="单位" width="80">
              <template #default="scope">
                {{ scope.row.unit || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="stockInQuantity" label="入库数量" width="100">
              <template #default="scope">
                {{ (scope.row.stockInQuantity || 0).toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="unitPrice" label="单价" width="100" align="right">
              <template #default="scope">
                ¥{{ scope.row.unitPrice ? scope.row.unitPrice.toFixed(2) : '0.00' }}
              </template>
            </el-table-column>
            <el-table-column prop="subtotal" label="金额" width="120" align="right">
              <template #default="scope">
                ¥{{ scope.row.subtotal ? scope.row.subtotal.toFixed(2) : '0.00' }}
              </template>
            </el-table-column>
            <el-table-column prop="batchNo" label="批次号" width="150" show-overflow-tooltip>
              <template #default="scope">
                {{ scope.row.batchNo || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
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
import { purchaseInboundApi } from '../../api/purchase';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDateOnly, formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  inboundCode: '',
  orderCode: '',
  supplierName: '',
  status: '',
  inboundDate: '',
});

// 表格数据
const inboundList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增入库单');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = ref({});

// 表单数据
const form = reactive({
  id: '',
  inboundCode: '',
  orderCode: '',
  inboundDate: '',
  supplierName: '',
  warehouseName: '',
  remark: '',
  items: [],
});

// 表单验证规则
const rules = {
  orderCode: [{ required: true, message: '请输入采购订单号', trigger: 'blur' }],
  inboundDate: [{ required: true, message: '请选择入库日期', trigger: 'blur' }],
  supplierName: [{ required: true, message: '请选择供应商', trigger: 'blur' }],
  warehouseName: [
    { required: true, message: '请选择入库仓库', trigger: 'blur' },
  ],
};

// 明细验证规则
const itemRules = {
  materialId: [{ required: true, message: '请输入商品编码', trigger: 'blur' }],
  materialName: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
  ],
  spec: [{ required: true, message: '请输入规格型号', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  unitPrice: [
    { required: true, message: '请输入单价', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '单价必须大于0', trigger: 'blur' },
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '数量必须大于0', trigger: 'blur' },
  ],
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    1: '待入库',
    2: '已完成',
    3: '已取消',
  };
  return statusMap[status] || status;
};

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    1: 'warning',
    2: 'success',
    3: 'danger',
  };
  return typeMap[status] || 'info';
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
      const res = await purchaseInboundApi.pageQuery({
        page: params.page,
        size: params.size,
        inboundNo: searchForm.inboundCode,
        supplierId: searchForm.supplierName,
        purchaseOrderId: searchForm.orderCode,
        warehouseId: searchForm.warehouseName,
        status: searchForm.status,
      });
      if (res.code === 200) {
        inboundList.value = res.data.list.map((item) => ({
          id: item.id,
          inboundCode: item.stockInNo,
          orderCode: item.purchaseOrderNo,
          supplierName: item.supplierName,
          warehouseName: item.warehouseName,
          totalAmount: item.totalAmount,
          inboundDate: item.stockInDate,
          status: item.status,
          createTime: item.createTime,
          remark: item.remark,
        }));
      } else {
        ElMessage.error(res.message || '获取采购入库列表失败');
      }
      return res;
    } catch (error) {
      console.error('获取采购入库列表失败:', error);
      ElMessage.error('获取采购入库列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  getInbounds();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getInbounds();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增入库单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.items = [];
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  try {
    const res = await purchaseInboundApi.getById(row.id);
    if (res.code === 200) {
      dialogTitle.value = '编辑入库单';
      form.id = res.data.id;
      form.inboundCode = res.data.stockInNo;
      form.orderCode = res.data.purchaseOrderId;
      form.inboundDate = res.data.stockInDate;
      form.supplierName = res.data.supplierId;
      form.warehouseName = res.data.warehouseId;
      form.remark = res.data.remark;
      form.items = res.data.items ? res.data.items.map((item) => ({
        id: item.id,
        materialId: item.materialId,
        materialName: item.materialName,
        spec: item.spec,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })) : [];
      dialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取采购入库详情失败');
    }
  } catch (error) {
    console.error('获取采购入库详情失败:', error);
    ElMessage.error('获取采购入库详情失败');
  }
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
        const res = await purchaseInboundApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getInbounds();
        } else {
          ElMessage.error(res.message || '删除失败');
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

// 审核
const handleAudit = (id) => {
  ElMessageBox.confirm(`确定要确认该入库单吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await purchaseInboundApi.confirm(id);
        if (res.code === 200) {
          ElMessage.success('确认成功');
          getInbounds();
        } else {
          ElMessage.error(res.message || '确认失败');
        }
      } catch (error) {
        console.error('确认入库单失败:', error);
        ElMessage.error('确认失败');
      }
    })
    .catch(() => {
      // 取消确认
    });
};

// 查看详情
const handleDetail = async (id) => {
  try {
    const res = await purchaseInboundApi.getById(id);
    if (res.code === 200) {
      detailData.value = res.data;
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取采购入库详情失败');
    }
  } catch (error) {
    console.error('获取采购入库详情失败:', error);
    ElMessage.error('获取采购入库详情失败');
  }
};

// 打印
const handlePrint = (id) => {
  ElMessage.success('打印入库单');
  console.log('打印入库单', id);
};

// 查看采购订单详情
const handleOrderDetail = (orderCode) => {
  ElMessage.success(`查看采购订单 ${orderCode} 详情`);
  console.log('查看采购订单详情', orderCode);
};

// 导出
const handleExport = () => {
  ElMessage.success('导出成功');
  console.log('导出采购入库列表');
};

// 添加明细
const addItem = () => {
  form.items.push({
    materialId: '',
    materialName: '',
    spec: '',
    unit: '',
    quantity: 0,
    unitPrice: 0,
  });
};

// 删除明细
const removeItem = (index) => {
  form.items.splice(index, 1);
};

// 提交表单
const handleSubmit = async () => {
  // 验证入库明细是否为空
  if (form.items.length === 0) {
    ElMessage.error('请添加入库明细');
    return;
  }

  // 验证入库明细
  let isValid = true;
  form.items.forEach((item, index) => {
    for (const key in itemRules) {
      const rules = itemRules[key];
      for (const rule of rules) {
        if (rule.required && !item[key]) {
          ElMessage.error(`第${index + 1}行: ${rule.message}`);
          isValid = false;
          return;
        }
        if (rule.type === 'number' && item[key] < rule.min) {
          ElMessage.error(`第${index + 1}行: ${rule.message}`);
          isValid = false;
          return;
        }
      }
    }
  });

  if (!isValid) {
    return;
  }

  // 计算入库总金额
  const totalAmount = form.items.reduce((sum, item) => {
    return sum + (item.unitPrice * item.quantity || 0);
  }, 0);
  form.totalAmount = totalAmount;

  try {
    let res;
    if (form.id) {
      res = await purchaseInboundApi.update({
        id: form.id,
        stockInNo: form.inboundCode,
        purchaseOrderId: form.orderCode,
        stockInDate: form.inboundDate,
        supplierId: form.supplierName,
        warehouseId: form.warehouseName,
        totalAmount: form.totalAmount,
        remark: form.remark,
        items: form.items.map((item) => ({
          id: item.id,
          materialId: item.materialId,
          materialName: item.materialName,
          spec: item.spec,
          unit: item.unit,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      });
    } else {
      res = await purchaseInboundApi.add({
        stockInNo: form.inboundCode,
        purchaseOrderId: form.orderCode,
        stockInDate: form.inboundDate,
        supplierId: form.supplierName,
        warehouseId: form.warehouseName,
        totalAmount: form.totalAmount,
        remark: form.remark,
        items: form.items.map((item) => ({
          materialId: item.materialId,
          materialName: item.materialName,
          spec: item.spec,
          unit: item.unit,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      });
    }
    if (res.code === 200) {
      ElMessage.success(form.id ? '修改成功' : '新增成功');
      dialogVisible.value = false;
      getInbounds();
    } else {
      ElMessage.error(res.message || (form.id ? '修改失败' : '新增失败'));
    }
  } catch (error) {
    console.error(form.id ? '修改入库单失败:' : '新增入库单失败:', error);
    ElMessage.error(form.id ? '修改失败' : '新增失败');
  }
};



onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getInbounds();
  }
});
</script>

<style scoped>
.inbound-container {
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

.inbound-detail {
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
</style>
