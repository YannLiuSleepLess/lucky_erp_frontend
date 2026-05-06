<template>
  <div class="inventory-check-container">
    <div class="content">
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">盘点单号</label>
              <el-input
                v-model="searchForm.checkNo"
                placeholder="请输入盘点单号"
              />
            </div>
            <div class="search-item">
              <label class="search-label">盘点仓库</label>
              <el-autocomplete
                v-model="searchForm.warehouseName"
                :fetch-suggestions="searchWarehouse"
                placeholder="请输入仓库名称或编码"
                :trigger-on-focus="true"
                @select="handleSearchWarehouseSelect"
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
              <label class="search-label">盘点状态</label>
              <el-select
                v-model="searchForm.status"
                placeholder="全部"
                style="width: 120px"
              >
                <el-option label="全部" value="" />
                <el-option label="待确认" value="1" />
                <el-option label="已确认" value="2" />
                <el-option label="已取消" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">盘点日期</label>
              <el-date-picker
                v-model="searchForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 300px"
                value-format="YYYY-MM-DD"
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
              >+ 新增盘点单</el-button
            >
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>
          <BaseTable :data="checkList" :show-action="true" action-width="160">
            <el-table-column prop="checkNo" label="盘点单号" />
            <el-table-column prop="warehouseName" label="盘点仓库" />
            <el-table-column prop="totalItemCount" label="盘点物料数" />
            <el-table-column prop="profitItemCount" label="盘盈数量" width="100">
              <template #default="scope">
                <span v-if="scope.row.profitItemCount" style="color: #52c41a"
                  >+{{ scope.row.profitItemCount }}</span
                >
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="lossItemCount" label="盘亏数量" width="100">
              <template #default="scope">
                <span v-if="scope.row.lossItemCount" style="color: #f5222d"
                  >-{{ scope.row.lossItemCount }}</span
                >
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="checkDate" label="盘点日期" />
            <el-table-column prop="remark" label="备注" />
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
                  v-if="row.status === 1 || row.status === 2 || row.status === 3 || row.status === '1' || row.status === '2' || row.status === '3'"
                  >详情</el-button
                >
                <el-button
                  link
                  @click="handleEdit(row)"
                  v-if="row.status === 1 || row.status === '1'"
                  >编辑</el-button
                >
                <el-button
                  link
                  @click="handleDelete(row.id)"
                  v-if="row.status === 1 || row.status === '1'"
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
        <el-form-item label="盘点单号" prop="checkNo">
          <el-input
            v-model="form.checkNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="盘点仓库" prop="warehouseId">
          <el-autocomplete
            v-model="form.warehouseName"
            :fetch-suggestions="searchWarehouse"
            placeholder="请输入仓库名称或编码"
            :trigger-on-focus="true"
            @select="handleFormWarehouseSelect"
            style="width: 200px"
          >
            <template #default="{ item }">
              <div class="warehouse-item">
                <div class="warehouse-name">{{ item.warehouseName }}</div>
                <div class="warehouse-code">编码: {{ item.warehouseCode }}</div>
              </div>
            </template>
          </el-autocomplete>
        </el-form-item>
        <el-form-item label="盘点日期" prop="checkDate">
          <el-date-picker
            v-model="form.checkDate"
            type="date"
            placeholder="请选择盘点日期"
            style="width: 200px"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
        <el-form-item label="盘点明细" prop="items">
          <el-table :data="form.items" style="width: 100%">
            <el-table-column label="物料名称" width="150">
              <template #default="scope">
                <el-autocomplete
                  v-model="scope.row.materialKeyword"
                  :fetch-suggestions="(query, cb) => searchMaterial(scope.$index, query, cb)"
                  placeholder="请输入物料名称"
                  :trigger-on-focus="true"
                  @select="(item) => handleMaterialSelect(scope.$index, item)"
                  style="width: 100%"
                >
                  <template #default="{ item }">
                    <div class="material-item">
                      <div class="material-name">{{ item.materialName }}</div>
                    </div>
                  </template>
                </el-autocomplete>
              </template>
            </el-table-column>
            <el-table-column label="物料编码" width="120">
              <template #default="scope">
                <el-input v-model="scope.row.materialCode" placeholder="编码" disabled />
              </template>
            </el-table-column>
            <el-table-column label="系统库存" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.systemQuantity"
                  type="number"
                  placeholder="系统库存"
                  disabled
                />
              </template>
            </el-table-column>
            <el-table-column label="实际库存" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.actualQuantity"
                  type="number"
                  placeholder="实际库存"
                />
              </template>
            </el-table-column>
            <el-table-column label="差异数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.diffQuantity"
                  :value="scope.row.actualQuantity - scope.row.systemQuantity"
                  placeholder="差异数量"
                  disabled
                />
              </template>
            </el-table-column>
            <el-table-column label="差异原因" width="150">
              <template #default="scope">
                <el-input
                  v-model="scope.row.diffReason"
                  placeholder="差异原因"
                />
              </template>
            </el-table-column>
            <el-table-column label="规格" width="120">
              <template #default="scope">
                <el-input v-model="scope.row.spec" placeholder="规格" disabled />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="单位" disabled />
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
    <el-dialog v-model="detailDialogVisible" title="盘点单详情" width="800px">
      <div class="detail-container">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="盘点单号">{{ detailData.checkNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="盘点日期">{{ detailData.checkDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="盘点仓库">{{ detailData.warehouseName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailData.status)">
              {{ getStatusText(detailData.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="盘点物料数">{{ detailData.totalItemCount || 0 }}</el-descriptions-item>
          <el-descriptions-item label="盘盈数量" :content-style="{ color: '#52c41a' }">
            {{ detailData.profitItemCount || 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="盘亏数量" :content-style="{ color: '#f5222d' }">
            {{ detailData.lossItemCount || 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-items-title">盘点明细</div>
        <el-table :data="detailData.items" border style="width: 100%">
          <el-table-column prop="materialCode" label="物料编码" width="130" />
          <el-table-column prop="materialName" label="物料名称" />
          <el-table-column prop="spec" label="规格" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="systemQuantity" label="系统库存" width="100" align="right" />
          <el-table-column prop="actualQuantity" label="实际库存" width="100" align="right" />
          <el-table-column prop="diffQuantity" label="差异数量" width="100" align="right">
            <template #default="scope">
              <span :style="{ color: scope.row.diffQuantity > 0 ? '#52c41a' : scope.row.diffQuantity < 0 ? '#f5222d' : '#666' }">
                {{ scope.row.diffQuantity }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="diffReason" label="差异原因" />
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            type="primary"
            @click="handleConfirm"
            v-if="detailData.status === 1 || detailData.status === '1'"
          >确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { inventoryCheckApi } from '@/api/inventory';
import { inventoryQueryApi } from '@/api/inventory';
import { warehouseApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  checkNo: '',
  warehouseId: '',
  warehouseName: '',
  status: '',
  dateRange: [],
});

// 表格数据
const checkList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增盘点单');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = reactive({
  id: '',
  checkNo: '',
  warehouseId: '',
  warehouseName: '',
  checkDate: '',
  remark: '',
  status: '',
  totalItemCount: 0,
  profitItemCount: 0,
  lossItemCount: 0,
  items: [],
});

// 表单数据
const form = reactive({
  id: '',
  checkNo: '',
  warehouseId: '',
  warehouseName: '',
  checkDate: '',
  remark: '',
  status: '1',
  items: [],
});

// 仓库列表
const warehouseList = ref([
  { id: 1, name: '总部主仓库' },
  { id: 2, name: '华东分仓库' },
  { id: 3, name: '华南分仓库' },
]);

// 物料列表
const materialList = ref([]);

// 表单验证规则
const rules = {
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'blur' }],
  checkDate: [{ required: true, message: '请选择盘点日期', trigger: 'blur' }],
  items: [{ required: true, message: '请添加盘点明细', trigger: 'blur' }],
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    1: 'warning',
    2: 'success',
    3: 'info',
  };
  return statusMap[status] || 'info';
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 1:
    case '1':
      return '待确认';
    case 2:
    case '2':
      return '已确认';
    case 3:
    case '3':
      return '已取消';
    default:
      return '';
  }
};

// 搜索仓库
const searchWarehouse = async (queryString, cb) => {
  try {
    const response = await warehouseApi.search(queryString);
    if (response && response.code === 200) {
      const suggestions = response.data.map((item) => ({
        value: item.warehouseName,
        label: `${item.warehouseName} (${item.warehouseCode})`,
        id: item.id,
        warehouseName: item.warehouseName,
        warehouseCode: item.warehouseCode,
      }));
      cb(suggestions);
    } else {
      cb([]);
    }
  } catch (error) {
    console.error('搜索仓库失败:', error);
    cb([]);
  }
};

// 搜索栏选择仓库
const handleSearchWarehouseSelect = (item) => {
  searchForm.warehouseId = item.id;
  searchForm.warehouseName = item.warehouseName;
};

// 表单选择仓库
const handleFormWarehouseSelect = (item) => {
  form.warehouseId = item.id;
  form.warehouseName = item.warehouseName;
};

// 搜索物料
const searchMaterial = async (index, query, cb) => {
  if (!form.warehouseId) {
    ElMessage.warning('请先选择盘点仓库');
    cb([]);
    return;
  }
  try {
    const response = await inventoryQueryApi.queryByWarehouseAndMaterial({
      warehouseId: form.warehouseId,
      materialKeyword: query || '',
    });
    if (response && response.code === 200) {
      const suggestions = (response.data || []).map((item) => ({
        value: `${item.materialName} (${item.materialCode})`,
        label: `${item.materialName} (${item.materialCode})`,
        ...item,
      }));
      cb(suggestions);
    } else {
      cb([]);
    }
  } catch (error) {
    console.error('搜索物料失败:', error);
    cb([]);
  }
};

// 选择物料
const handleMaterialSelect = (index, item) => {
  form.items[index].materialId = item.materialId;
  form.items[index].materialCode = item.materialCode;
  form.items[index].materialName = item.materialName;
  form.items[index].spec = item.spec || '';
  form.items[index].unit = item.unit || '';
  form.items[index].systemQuantity = item.currentQuantity || 0;
  form.items[index].materialKeyword = `${item.materialName} (${item.materialCode})`;
  // 重置实际库存
  form.items[index].actualQuantity = 0;
};

// 搜索
const handleSearch = () => {
  getChecks();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    if (key === 'dateRange') {
      searchForm[key] = [];
    } else {
      searchForm[key] = '';
    }
  });
  getChecks();
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getChecks,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      // 构建请求参数 - 只在有值时携带
      const requestParams = {
        pageNum: params.page,
        pageSize: params.size
      };
      
      if (searchForm.checkNo) {
        requestParams.checkNo = searchForm.checkNo;
      }
      if (searchForm.warehouseId) {
        requestParams.warehouseId = searchForm.warehouseId;
      }
      if (searchForm.warehouseName) {
        requestParams.warehouseName = searchForm.warehouseName;
      }
      if (searchForm.status) {
        requestParams.status = searchForm.status;
      }
      if (searchForm.dateRange && searchForm.dateRange[0]) {
        requestParams.startDate = `${searchForm.dateRange[0]}T00:00:00`;
      }
      if (searchForm.dateRange && searchForm.dateRange[1]) {
        requestParams.endDate = `${searchForm.dateRange[1]}T23:59:59`;
      }
      
      const response = await inventoryCheckApi.getPage(requestParams);
      if (response && response.code === 200) {
        checkList.value = response.data.list;
      } else {
        ElMessage.error(response?.msg || '获取盘点列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取盘点列表失败:', error);
      ElMessage.error('获取盘点列表失败');
    }
  }
);

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增盘点单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = '1';
  form.items = [];
  addItem();
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑盘点单';
  try {
    const response = await inventoryCheckApi.getById(row.id);
    if (response.code === 200) {
      Object.assign(form, response.data);
      dialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取盘点单详情失败');
    }
  } catch (error) {
    console.error('获取盘点单详情失败:', error);
    ElMessage.error('获取盘点单详情失败');
  }
};

// 查看详情
const handleDetail = async (row) => {
  try {
    const response = await inventoryCheckApi.getById(row.id);
    if (response.code === 200) {
      Object.assign(detailData, response.data);
      if (!detailData.items || !Array.isArray(detailData.items)) {
        detailData.items = [];
      }
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取盘点单详情失败');
    }
  } catch (error) {
    console.error('获取盘点单详情失败:', error);
    ElMessage.error('获取盘点单详情失败');
  }
};

// 确认盘点单
const handleConfirm = async () => {
  ElMessageBox.confirm('确定要确认盘点单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await inventoryCheckApi.confirm(detailData.id);
        if (response.code === 200) {
          ElMessage.success('确认成功');
          detailDialogVisible.value = false;
          getChecks();
        } else {
          ElMessage.error(response.msg || '确认失败');
        }
      } catch (error) {
        console.error('确认盘点单失败:', error);
        ElMessage.error('确认失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该盘点单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await inventoryCheckApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getChecks();
        } else {
          ElMessage.error(response.msg || '删除失败');
        }
      } catch (error) {
        console.error('删除盘点单失败:', error);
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
    materialCode: '',
    materialName: '',
    materialKeyword: '',
    spec: '',
    unit: '',
    systemQuantity: 0,
    actualQuantity: 0,
    diffQuantity: 0,
    diffReason: '',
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
        const requestData = {
          checkDate: form.checkDate ? `${form.checkDate}T00:00:00` : '',
          warehouseId: form.warehouseId || '',
          warehouseName: form.warehouseName || '',
          remark: form.remark || '',
          items: form.items.map(item => ({
            materialId: item.materialId || '',
            systemQuantity: item.systemQuantity || 0,
            actualQuantity: item.actualQuantity || 0,
            diffQuantity: item.actualQuantity - item.systemQuantity,
            diffReason: item.diffReason || ''
          }))
        };
        
        // 如果是编辑，添加 id
        if (form.id) {
          requestData.id = form.id;
        }

        let response;
        if (form.id) {
          response = await inventoryCheckApi.update(form.id, requestData);
        } else {
          response = await inventoryCheckApi.create(requestData);
        }
        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getChecks();
        } else {
          ElMessage.error(response.msg || (form.id ? '修改失败' : '新增失败'));
        }
      } catch (error) {
        console.error(form.id ? '修改盘点单失败:' : '新增盘点单失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};



onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getChecks();
  }
});
</script>

<style scoped>
.inventory-check-container {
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

/* 详情弹窗样式 */
.detail-container {
  padding: 10px 0;
}

.detail-items-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin: 20px 0 10px;
}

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
</style>
