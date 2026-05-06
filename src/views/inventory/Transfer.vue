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
              <el-autocomplete
                v-model="searchForm.sourceWarehouseName"
                :fetch-suggestions="searchWarehouse"
                placeholder="请输入仓库名称或编码"
                :trigger-on-focus="true"
                @select="handleSourceWarehouseSelect"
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
              <label class="search-label">调入仓库</label>
              <el-autocomplete
                v-model="searchForm.targetWarehouseName"
                :fetch-suggestions="searchWarehouse"
                placeholder="请输入仓库名称或编码"
                :trigger-on-focus="true"
                @select="handleTargetWarehouseSelect"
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
            <el-table-column prop="transferDate" label="调拨日期" />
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
                  @click="handleConfirmInbound(row)"
                  v-if="row.status === 1 || row.status === '1'"
                  >确认入库</el-button
                >
                <el-button
                  link
                  @click="handleDetail(row)"
                  v-if="row.status === 1 || row.status === '1' || row.status === 2 || row.status === '2'"
                  >详情</el-button
                >
                <el-button
                  link
                  @click="handleDetail(row)"
                  v-if="row.status === 3 || row.status === '3'"
                  >详情</el-button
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
          <el-autocomplete
            ref="sourceWarehouseRef"
            v-model="form.sourceWarehouseName"
            :fetch-suggestions="searchWarehouse"
            placeholder="请输入仓库名称或编码"
            :trigger-on-focus="true"
            @select="handleFormSourceWarehouseSelect"
            @mousedown.native="handleSourceWarehouseMousedown"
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
        <el-form-item label="调入仓库" prop="targetWarehouseId">
          <el-autocomplete
            ref="targetWarehouseRef"
            v-model="form.targetWarehouseName"
            :fetch-suggestions="searchWarehouse"
            placeholder="请输入仓库名称或编码"
            :trigger-on-focus="true"
            @select="handleFormTargetWarehouseSelect"
            @mousedown.native="handleTargetWarehouseMousedown"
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
            <el-table-column label="物料名称" width="220">
              <template #default="scope">
                <el-autocomplete
                  v-model="scope.row.materialKeyword"
                  :fetch-suggestions="(query, cb) => searchMaterial(scope.$index, query, cb)"
                  placeholder="请输入物料编码或名称"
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
            <el-table-column label="物料编码" width="130">
              <template #default="scope">
                <el-input v-model="scope.row.materialCode" placeholder="编码" disabled />
              </template>
            </el-table-column>
            <el-table-column label="规格" width="110">
              <template #default="scope">
                <el-input v-model="scope.row.spec" placeholder="规格" disabled />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="70">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="单位" disabled />
              </template>
            </el-table-column>
            <el-table-column label="当前库存" width="100">
              <template #default="scope">
                <el-input v-model="scope.row.currentQuantity" placeholder="库存" disabled />
              </template>
            </el-table-column>
            <el-table-column label="调拨数量" width="110">
              <template #default="scope">
                <el-input-number
                  v-model.number="scope.row.quantity"
                  :min="1"
                  :max="scope.row.currentQuantity || 999999"
                  :controls="false"
                  style="width: 100%"
                  placeholder="调拨数量"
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

    <!-- 详情查看对话框 -->
    <el-dialog v-model="detailDialogVisible" title="调拨单详情" width="800px">
      <div class="detail-container">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="调拨单号">{{ detailData.transferNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="调拨日期">{{ formatDateOnly(detailData.transferDate) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="调出仓库">{{ detailData.sourceWarehouseName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="调入仓库">{{ detailData.targetWarehouseName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailData.status)">
              {{ getStatusText(detailData.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-items-title">调拨明细</div>
        <el-table :data="detailData.items" border style="width: 100%">
          <el-table-column prop="materialCode" label="物料编码" />
          <el-table-column prop="materialName" label="物料名称" />
          <el-table-column prop="spec" label="规格" />
          <el-table-column prop="unit" label="单位" width="60" />
          <el-table-column prop="transferQuantity" label="调拨数量" width="100" align="right" />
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
import { ref, reactive, onMounted, nextTick } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { inventoryTransferApi as transferOrderApi } from '@/api/inventory';
import { inventoryQueryApi } from '@/api/inventory';
import { warehouseApi } from '@/api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatDateOnly } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  transferNo: '',
  sourceWarehouseId: '',
  sourceWarehouseName: '',
  targetWarehouseId: '',
  targetWarehouseName: '',
  transferDate: '',
});

// 表格数据
const transferList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增调拨单');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = reactive({
  id: '',
  transferNo: '',
  transferDate: '',
  sourceWarehouseId: '',
  targetWarehouseId: '',
  sourceWarehouseName: '',
  targetWarehouseName: '',
  status: '',
  remark: '',
  items: [],
});

// 仓库选择器 ref
const sourceWarehouseRef = ref(null);
const targetWarehouseRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  transferNo: '',
  sourceWarehouseId: '',
  sourceWarehouseName: '',
  targetWarehouseId: '',
  targetWarehouseName: '',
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
    1: 'processing',
    2: 'success',
    3: 'danger',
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
      return '已完成';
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

// 选择调出仓库
const handleSourceWarehouseSelect = (item) => {
  searchForm.sourceWarehouseId = item.id;
  searchForm.sourceWarehouseName = item.warehouseName;
};

// 选择调入仓库
const handleTargetWarehouseSelect = (item) => {
  searchForm.targetWarehouseId = item.id;
  searchForm.targetWarehouseName = item.warehouseName;
};

// 表单选择调出仓库
const handleFormSourceWarehouseSelect = (item) => {
  if (form.targetWarehouseId && form.targetWarehouseId === item.id) {
    ElMessage.error('调出仓库不能和调入仓库相同');
    form.sourceWarehouseId = '';
    form.sourceWarehouseName = '';
    nextTick(() => {
      // 尝试直接调用 blur，或访问内部 input
      if (sourceWarehouseRef.value?.blur) {
        sourceWarehouseRef.value.blur();
      } else if (sourceWarehouseRef.value?.$el?.blur) {
        sourceWarehouseRef.value.$el.blur();
      } else {
        // 兜底：让整个 document 失焦
        document.activeElement?.blur();
      }
    });
    return;
  }
  form.sourceWarehouseId = item.id;
  form.sourceWarehouseName = item.warehouseName;
};

// 表单选择调入仓库
const handleFormTargetWarehouseSelect = (item) => {
  if (form.sourceWarehouseId && form.sourceWarehouseId === item.id) {
    ElMessage.error('调入仓库不能和调出仓库相同');
    form.targetWarehouseId = '';
    form.targetWarehouseName = '';
    nextTick(() => {
      if (targetWarehouseRef.value?.blur) {
        targetWarehouseRef.value.blur();
      } else if (targetWarehouseRef.value?.$el?.blur) {
        targetWarehouseRef.value.$el.blur();
      } else {
        document.activeElement?.blur();
      }
    });
    return;
  }
  form.targetWarehouseId = item.id;
  form.targetWarehouseName = item.warehouseName;
};

// 调出仓库鼠标按下处理
const handleSourceWarehouseMousedown = () => {
  if (form.sourceWarehouseId) {
    form.sourceWarehouseId = '';
    form.sourceWarehouseName = '';
  }
};

// 调入仓库鼠标按下处理
const handleTargetWarehouseMousedown = () => {
  if (form.targetWarehouseId) {
    form.targetWarehouseId = '';
    form.targetWarehouseName = '';
  }
};

// 搜索物料
const searchMaterial = async (index, query, cb) => {
  if (!form.sourceWarehouseId) {
    ElMessage.warning('请先选择调出仓库');
    cb([]);
    return;
  }
  try {
    const response = await inventoryQueryApi.queryByWarehouseAndMaterial({
      warehouseId: form.sourceWarehouseId,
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
  form.items[index].currentQuantity = item.currentQuantity || 0;
  form.items[index].materialKeyword = `${item.materialName} (${item.materialCode})`;
  // 重置数量，不能超过当前库存
  if (form.items[index].quantity > (item.currentQuantity || 0)) {
    form.items[index].quantity = 0;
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
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getTransfers,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      const requestBody = {
        pageNum: params.page,
        pageSize: params.size
      };
      // 只添加有值的查询条件
      if (searchForm.transferNo) {
        requestBody.transferNo = searchForm.transferNo;
      }
      if (searchForm.sourceWarehouseId) {
        requestBody.sourceWarehouseId = searchForm.sourceWarehouseId;
      }
      if (searchForm.targetWarehouseId) {
        requestBody.targetWarehouseId = searchForm.targetWarehouseId;
      }
      if (searchForm.transferDate) {
        requestBody.startDate = formatDate(searchForm.transferDate);
        requestBody.endDate = formatDate(searchForm.transferDate);
      }
      const response = await transferOrderApi.page(requestBody);
      if (response && response.code === 200) {
        transferList.value = response.data.list;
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
      detailData.id = '';
      detailData.transferNo = '';
      detailData.transferDate = '';
      detailData.sourceWarehouseId = '';
      detailData.targetWarehouseId = '';
      detailData.sourceWarehouseName = '';
      detailData.targetWarehouseName = '';
      detailData.status = '';
      detailData.remark = '';
      detailData.createTime = '';
      detailData.items = [];
      Object.assign(detailData, response.data);
      if (!detailData.items || !Array.isArray(detailData.items)) {
        detailData.items = [];
      }
      detailDialogVisible.value = true;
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
    materialCode: '',
    materialName: '',
    materialKeyword: '',
    spec: '',
    unit: '',
    currentQuantity: 0,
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
      if (form.sourceWarehouseId === form.targetWarehouseId) {
        ElMessage.error('调入仓库不能和调出仓库相同');
        return;
      }
      // 验证调拨数量不能超过当前库存
      for (let i = 0; i < form.items.length; i++) {
        const item = form.items[i];
        if (!item.materialId) {
          ElMessage.error(`请选择第 ${i + 1} 个物料`);
          return;
        }
        if (item.quantity <= 0) {
          ElMessage.error(`第 ${i + 1} 个物料的调拨数量必须大于0`);
          return;
        }
        if (item.quantity > item.currentQuantity) {
          ElMessage.error(`${item.materialName} 的调拨数量 ${item.quantity} 不能超过当前库存 ${item.currentQuantity}`);
          return;
        }
      }
      try {
        // 构建符合接口要求的请求数据
        const requestData = {
          transferNo: form.transferNo,
          transferDate: form.transferDate,
          sourceWarehouseId: form.sourceWarehouseId || '',
          sourceWarehouseName: form.sourceWarehouseName || '',
          targetWarehouseId: form.targetWarehouseId || '',
          targetWarehouseName: form.targetWarehouseName || '',
          status: parseInt(form.status) || 0,
          remark: form.remark,
          items: form.items.map(item => ({
            materialId: item.materialId || '',
            transferQuantity: item.quantity || 0
          }))
        };
        
        // 更新时才添加 id 字段
        if (form.id) {
          requestData.id = form.id;
        }
        
        let response;
        if (form.id) {
          response = await transferOrderApi.update(form.id, requestData);
        } else {
          response = await transferOrderApi.create(requestData);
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

/* 物料选择下拉项样式 */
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
