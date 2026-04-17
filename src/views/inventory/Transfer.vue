<template>
  <div class="inventory-transfer-container">
    <div class="content">
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">调拨单号</label>
              <el-input
                v-model="searchForm.transferNo"
                placeholder="请输入调拨单号"
              />
            </div>
            <div class="search-item">
              <label class="search-label">调出仓库</label>
              <el-select
                v-model="searchForm.sourceWarehouseId"
                placeholder="请选择调出仓库"
                style="width: 180px"
              >
                <el-option label="全部" value="" />
                <el-option label="总部主仓库" value="1" />
                <el-option label="华东分仓库" value="2" />
                <el-option label="华南分仓库" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">调入仓库</label>
              <el-select
                v-model="searchForm.targetWarehouseId"
                placeholder="请选择调入仓库"
                style="width: 180px"
              >
                <el-option label="全部" value="" />
                <el-option label="总部主仓库" value="1" />
                <el-option label="华东分仓库" value="2" />
                <el-option label="华南分仓库" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">调拨日期</label>
              <el-date-picker
                v-model="searchForm.transferDate"
                type="date"
                placeholder="请选择调拨日期"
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
      <div class="card">
        <div class="card-body">
          <div class="toolbar">
            <el-button type="primary" @click="handleAdd"
              >+ 新增调拨单</el-button
            >
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>
          <BaseTable
            :data="transferList"
            :show-action="true"
            action-width="150"
          >
            <el-table-column prop="transferNo" label="调拨单号" />
            <el-table-column prop="sourceWarehouseName" label="调出仓库" />
            <el-table-column prop="targetWarehouseName" label="调入仓库" />
            <el-table-column prop="amount" label="调拨金额" />
            <el-table-column prop="materialCount" label="物料数量" />
            <el-table-column prop="transferDate" label="调拨日期" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="creator" label="创建人" />
            <template #action="{ row }">
              <div class="action-btns">
                <el-button
                  link
                  @click="handleDetail(row)"
                  v-if="row.status === '2'"
                  >详情</el-button
                >
                <el-button
                  link
                  @click="handleConfirmInbound(row)"
                  v-if="row.status === '1'"
                  >确认入库</el-button
                >
                <el-button
                  link
                  @click="handleDetail(row)"
                  v-if="row.status === '1'"
                  >详情</el-button
                >
                <el-button
                  link
                  @click="handleApprove(row)"
                  v-if="row.status === '0'"
                  >审核</el-button
                >
                <el-button
                  link
                  @click="handleEdit(row)"
                  v-if="row.status === '0'"
                  >编辑</el-button
                >
                <el-button
                  link
                  @click="handleDelete(row.id)"
                  v-if="row.status === '0'"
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
        <el-form-item label="调拨单号" prop="transferNo">
          <el-input
            v-model="form.transferNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="调出仓库" prop="sourceWarehouseId">
          <el-select
            v-model="form.sourceWarehouseId"
            placeholder="请选择调出仓库"
          >
            <el-option label="总部主仓库" value="1" />
            <el-option label="华东分仓库" value="2" />
            <el-option label="华南分仓库" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="调入仓库" prop="targetWarehouseId">
          <el-select
            v-model="form.targetWarehouseId"
            placeholder="请选择调入仓库"
          >
            <el-option label="总部主仓库" value="1" />
            <el-option label="华东分仓库" value="2" />
            <el-option label="华南分仓库" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="调拨日期" prop="transferDate">
          <el-date-picker
            v-model="form.transferDate"
            type="date"
            placeholder="请选择调拨日期"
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
        <el-form-item label="调拨明细" prop="items">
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
            <el-table-column label="调拨数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.quantity"
                  type="number"
                  placeholder="请输入调拨数量"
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { inventoryTransferApi as transferOrderApi } from '@/api/inventory';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  transferNo: '',
  sourceWarehouseId: '',
  targetWarehouseId: '',
  transferDate: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const transferList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增调拨单');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  transferNo: '',
  sourceWarehouseId: '',
  targetWarehouseId: '',
  transferDate: '',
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
  sourceWarehouseId: [
    { required: true, message: '请选择调出仓库', trigger: 'blur' },
  ],
  targetWarehouseId: [
    { required: true, message: '请选择调入仓库', trigger: 'blur' },
  ],
  transferDate: [
    { required: true, message: '请选择调拨日期', trigger: 'blur' },
  ],
  items: [{ required: true, message: '请添加调拨明细', trigger: 'blur' }],
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    0: 'warning',
    1: 'processing',
    2: 'success',
    0: 'warning',
    1: 'processing',
    2: 'success',
  };
  return statusMap[status] || 'info';
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case '0':
      return '待审核';
    case '1':
      return '调拨中';
    case '2':
      return '已完成';
    default:
      return '';
  }
};

// 搜索
const handleSearch = () => {
  getTransfers();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getTransfers();
};

// 分页API调用
const { loading: listLoading, execute: getTransfers } = usePaginationApi(
  async (params) => {
    try {
      const requestBody = {
        transferNo: searchForm.transferNo,
        sourceWarehouseId: searchForm.sourceWarehouseId ? parseInt(searchForm.sourceWarehouseId) : 0,
        targetWarehouseId: searchForm.targetWarehouseId ? parseInt(searchForm.targetWarehouseId) : 0,
        startDate: searchForm.transferDate ? formatDate(searchForm.transferDate) : '',
        endDate: searchForm.transferDate ? formatDate(searchForm.transferDate) : '',
        pageNum: currentPage.value,
        pageSize: pageSize.value
      };
      const response = await transferOrderApi.page(requestBody);
      if (response && response.code === 200) {
        transferList.value = response.data.list;
        total.value = response.data.total;
      } else {
        ElMessage.error(response?.msg || '获取调拨列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取调拨列表失败:', error);
      ElMessage.error('获取调拨列表失败');
    }
  }
);

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增调拨单';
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
  dialogTitle.value = '编辑调拨单';
  try {
    const response = await transferOrderApi.getById(row.id);
    if (response.code === 200) {
      Object.assign(form, response.data);
      dialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取调拨单详情失败');
    }
  } catch (error) {
    console.error('获取调拨单详情失败:', error);
    ElMessage.error('获取调拨单详情失败');
  }
};

// 查看详情
const handleDetail = async (row) => {
  try {
    const response = await transferOrderApi.getById(row.id);
    if (response.code === 200) {
      console.log('调拨单详情:', response.data);
      // 可以打开详情对话框显示详情
    } else {
      ElMessage.error(response.msg || '获取调拨单详情失败');
    }
  } catch (error) {
    console.error('获取调拨单详情失败:', error);
    ElMessage.error('获取调拨单详情失败');
  }
};

// 确认入库
const handleConfirmInbound = (row) => {
  ElMessageBox.confirm('确定要确认入库吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await transferOrderApi.confirm(row.id);
        if (response.code === 200) {
          ElMessage.success('确认入库成功');
          getTransfers();
        } else {
          ElMessage.error(response.msg || '确认入库失败');
        }
      } catch (error) {
        console.error('确认入库失败:', error);
        ElMessage.error('确认入库失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 审核
const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审核该调拨单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await transferOrderApi.confirm(row.id);
        if (response.code === 200) {
          ElMessage.success('审核成功');
          getTransfers();
        } else {
          ElMessage.error(response.msg || '审核失败');
        }
      } catch (error) {
        console.error('审核调拨单失败:', error);
        ElMessage.error('审核失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该调拨单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await transferOrderApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getTransfers();
        } else {
          ElMessage.error(response.msg || '删除失败');
        }
      } catch (error) {
        console.error('删除调拨单失败:', error);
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
          response = await transferOrderApi.update(form.id, form);
        } else {
          response = await transferOrderApi.create(form);
        }
        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getTransfers();
        } else {
          ElMessage.error(response.msg || (form.id ? '修改失败' : '新增失败'));
        }
      } catch (error) {
        console.error(form.id ? '修改调拨单失败:' : '新增调拨单失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getTransfers();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getTransfers();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getTransfers();
  }
});
</script>

<style scoped>
.inventory-transfer-container {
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
</style>
