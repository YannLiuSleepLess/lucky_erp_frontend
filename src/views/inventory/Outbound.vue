<template>
  <div class="inventory-outbound-container">
    <div class="content">
      <div class="card">
        <div class="card-body">
          <div class="search-bar">
            <div class="search-item">
              <label class="search-label">出库单号</label>
              <el-input
                v-model="searchForm.outboundNo"
                placeholder="请输入出库单号"
                style="width: 120px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">销售订单ID</label>
              <el-input
                v-model="searchForm.saleOrderId"
                placeholder="请输入销售订单ID"
                style="width: 120px"
              />
            </div>
            <div class="search-item">
              <label class="search-label">仓库</label>
              <el-autocomplete
                v-model="searchForm.warehouseName"
                :fetch-suggestions="searchWarehouse"
                placeholder="请输入仓库名称或编码"
                :trigger-on-focus="true"
                style="width: 120px"
                @select="handleWarehouseSelect"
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
              <label class="search-label">状态</label>
              <el-select
                v-model="searchForm.status"
                placeholder="请选择状态" style="width: 120px"
              >
                <el-option label="全部" value="" />
                <el-option label="待出库" value="1" />
                <el-option label="已完成" value="2" />
                <el-option label="已取消" value="3" />
              </el-select>
            </div>
            <div class="search-item">
              <label class="search-label">日期范围</label>
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 300px"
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
              >+ 新增出库单</el-button
            >
            <el-button type="default" @click="handleExport">导出</el-button>
          </div>
          <BaseTable
            :data="outboundList"
            :show-action="true"
            action-width="180"
          >
            <el-table-column prop="id" label="ID" width="100" />
            <el-table-column prop="outboundNo" label="出库单号" />
            <el-table-column prop="saleOrderNo" label="销售订单号" width="140" />
            <el-table-column prop="warehouseName" label="仓库" width="120" />
            <el-table-column prop="totalAmount" label="总金额">
              <template #default="scope">
                ¥{{
                  scope.row.totalAmount?.toLocaleString('zh-CN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }) || '0.00'
                }}
              </template>
            </el-table-column>
            <el-table-column prop="outboundDate" label="出库时间" width="160">
              <template #default="scope">
                {{ formatDate(scope.row.outboundDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="160">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" />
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
                  v-if="row.status === 1 || row.status === 2 || row.status === 3"
                  >详情</el-button
                >
                <el-button
                  link
                  @click="handleEdit(row)"
                  v-if="row.status === 1"
                  >编辑</el-button
                >
                <el-button
                  link
                  @click="handleDelete(row.id)"
                  v-if="row.status === 1"
                  style="color: #f5222d"
                  >删除</el-button
                >
                <el-button
                  link
                  @click="handlePrint(row)"
                  v-if="row.status === 1 || row.status === 2 || row.status === 3"
                  >打印</el-button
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
        <el-form-item label="出库单号" prop="outboundNo">
          <el-input
            v-model="form.outboundNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="销售订单" prop="saleOrderId">
          <el-select
            v-model="form.saleOrderId"
            placeholder="请选择销售订单"
            filterable
            remote
            :remote-method="searchOrder"
            :loading="orderLoading"
            @change="handleOrderChange"
          >
            <el-option
              v-for="order in orderList"
              :key="order.id"
              :label="`${order.orderNo} - ${order.customerName}`"
              :value="order.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="出库类型" prop="outboundType">
          <el-select v-model="form.outboundType" placeholder="请选择出库类型">
            <el-option label="销售出库" value="1" />
            <el-option label="调拨出库" value="2" />
            <el-option label="报损出库" value="3" />
            <el-option label="其他出库" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="出库仓库" prop="warehouseId">
          <el-select v-model="form.warehouseId" placeholder="请选择仓库">
            <el-option label="总部主仓库" value="1" />
            <el-option label="华东分仓库" value="2" />
            <el-option label="华南分仓库" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="出库日期" prop="outboundDate">
          <el-date-picker
            v-model="form.outboundDate"
            type="date"
            placeholder="请选择出库日期"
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
        <el-form-item label="出库明细" prop="items">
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
                <el-input v-model="scope.row.spec" placeholder="规格" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="单位" />
              </template>
            </el-table-column>
            <el-table-column label="订单数量" width="100">
              <template #default="scope">
                <span>{{ scope.row.orderQuantity || 0 }}</span>
              </template>
            </el-table-column>
            <el-table-column label="出库数量" width="100">
              <template #default="scope">
                <el-input
                  v-model.number="scope.row.outboundQuantity"
                  type="number"
                  placeholder="请输入出库数量"
                  :max="scope.row.orderQuantity || 99999"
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="出库单详情" width="900px">
      <div class="detail-container">
        <div class="detail-header">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="出库单号">{{ detailData.outboundNo }}</el-descriptions-item>
            <el-descriptions-item label="销售订单号">{{ detailData.saleOrderNo }}</el-descriptions-item>
            <el-descriptions-item label="仓库">{{ detailData.warehouseName }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(detailData.status)">
                {{ getStatusText(detailData.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="出库日期">
              {{ detailData.outboundDate ? formatDate(detailData.outboundDate) : '待出库' }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(detailData.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '无' }}</el-descriptions-item>
          </el-descriptions>
        </div>
        <div class="detail-items">
          <h4>出库明细</h4>
          <el-table :data="detailData.items" border style="width: 100%">
            <el-table-column prop="materialName" label="物料名称" />
            <el-table-column prop="spec" label="规格" width="120" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="outboundQuantity" label="出库数量" width="100" align="right" />
            <el-table-column prop="unitPrice" label="单价" width="120" align="right">
              <template #default="scope">
                ¥{{ scope.row.unitPrice?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </template>
            </el-table-column>
            <el-table-column prop="subtotal" label="小计" width="120" align="right">
              <template #default="scope">
                ¥{{ scope.row.subtotal?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="primary"
            @click="handleApproveFromDetail"
            v-if="detailData.status === 1"
          >审核</el-button>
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
import { inventoryOutboundApi as outboundOrderApi } from '@/api/inventory';
import { warehouseApi, materialApi } from '@/api/basic';
import { saleOrderApi } from '@/api/sale';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  outboundNo: '',
  saleOrderId: '',
  warehouseId: '',
  warehouseName: '',
  status: '',
});

// 日期范围
const dateRange = ref([]);

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const outboundList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增出库单');
const formRef = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = ref({
  id: '',
  outboundNo: '',
  saleOrderNo: '',
  warehouseName: '',
  status: '',
  outboundDate: '',
  createTime: '',
  remark: '',
  items: [],
});

// 表单数据
const form = reactive({
  id: '',
  outboundNo: '',
  saleOrderId: '',
  outboundType: '',
  warehouseId: '',
  outboundDate: '',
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

// 订单列表
const orderList = ref([]);

// 订单搜索加载状态
const orderLoading = ref(false);

// 物料列表
const materialList = ref([]);

// 物料搜索加载状态
const materialLoading = ref(false);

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
  }
};

// 搜索订单
const searchOrder = async (keyword) => {
  orderLoading.value = true;
  try {
    const response = await saleOrderApi.getPage({
      orderNo: keyword || '',
      status: 2,
      pageNum: 1,
      pageSize: 50,
    });
    if (response.code === 200) {
      orderList.value = response.data.list || [];
    }
  } catch (error) {
    console.error('搜索订单失败:', error);
  } finally {
    orderLoading.value = false;
  }
};

// 订单选择变化处理
const handleOrderChange = async (orderId) => {
  if (!orderId) {
    form.items = [];
    return;
  }
  try {
    const response = await saleOrderApi.getById(orderId);
    if (response.code === 200) {
      const orderData = response.data;
      form.items = orderData.items.map(item => ({
        id: '',
        materialId: item.materialId,
        materialName: item.materialName,
        spec: item.specification || '',
        unit: item.unit || '',
        orderQuantity: item.quantity || 0,
        outboundQuantity: item.quantity || 0,
        price: item.unitPrice || 0,
      }));
    }
  } catch (error) {
    console.error('获取订单详情失败:', error);
    ElMessage.error('获取订单详情失败');
  }
};

// 表单验证规则
const rules = {
  saleOrderId: [{ required: true, message: '请选择销售订单', trigger: 'blur' }],
  outboundType: [
    { required: true, message: '请选择出库类型', trigger: 'blur' },
  ],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'blur' }],
  outboundDate: [
    { required: true, message: '请选择出库日期', trigger: 'blur' },
  ],
  items: [{ required: true, message: '请添加出库明细', trigger: 'blur' }],
};

// 获取出库类型
const getTypeType = (type) => {
  const typeMap = {
    1: 'processing',
    2: 'success',
    3: 'danger',
    4: 'info',
  };
  return typeMap[type] || 'info';
};

// 获取出库类型文本
const getTypeText = (type) => {
  const textMap = {
    1: '销售出库',
    2: '调拨出库',
    3: '报损出库',
    4: '其他出库',
  };
  return textMap[type] || '';
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    1: 'warning',
    2: 'success',
    3: 'danger',
  };
  return statusMap[status] || 'info';
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 1:
      return '待处理';
    case 2:
      return '已完成';
    case 3:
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

// 选中仓库
const handleWarehouseSelect = (item) => {
  searchForm.warehouseId = item.id;
  searchForm.warehouseName = item.warehouseName;
};

// 搜索
const handleSearch = () => {
  getOutbounds();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  dateRange.value = [];
  getOutbounds();
};

// 分页API调用
const { loading: listLoading, execute: getOutbounds } = usePaginationApi(
  async (params) => {
    try {
      const requestParams = {
        outboundNo: searchForm.outboundNo || '',
        saleOrderId: searchForm.saleOrderId,
        status: searchForm.status,
        startDate: dateRange.value[0] ? formatDate(dateRange.value[0]) : '',
        endDate: dateRange.value[1] ? formatDate(dateRange.value[1]) : '',
        pageNum: currentPage.value,
        pageSize: pageSize.value,
      };
      
      if (searchForm.warehouseId) {
        requestParams.warehouseId = searchForm.warehouseId;
      }
      
      const response = await outboundOrderApi.getPage(requestParams);
      if (response && response.code === 200) {
        outboundList.value = response.data.list || [];
        total.value = parseInt(response.data.total) || 0;
      } else {
        ElMessage.error(response?.msg || '获取出库单列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取出库单列表失败:', error);
      ElMessage.error('获取出库单列表失败');
    }
  }
);

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增出库单';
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
  dialogTitle.value = '编辑出库单';
  try {
    const response = await outboundOrderApi.getById(row.id);
    if (response.code === 200) {
      Object.assign(form, response.data);
      dialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取出库单详情失败');
    }
  } catch (error) {
    console.error('获取出库单详情失败:', error);
    ElMessage.error('获取出库单详情失败');
  }
};

// 查看详情
const handleDetail = async (row) => {
  try {
    const response = await outboundOrderApi.getById(row.id);
    if (response.code === 200) {
      detailData.value = response.data;
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '获取出库单详情失败');
    }
  } catch (error) {
    console.error('获取出库单详情失败:', error);
    ElMessage.error('获取出库单详情失败');
  }
};

// 打印
const handlePrint = (row) => {
  // 打印逻辑
  console.log('打印出库单:', row);
  ElMessage.success('打印成功');
};

// 审核
const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审核该出库单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await outboundOrderApi.confirm(row.id);
        if (response.code === 200) {
          ElMessage.success('审核成功');
          getOutbounds();
        } else {
          ElMessage.error(response.msg || '审核失败');
        }
      } catch (error) {
        console.error('审核出库单失败:', error);
        ElMessage.error(error.message || '审核失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 详情中审核
const handleApproveFromDetail = () => {
  ElMessageBox.confirm('确定要审核该出库单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        const response = await outboundOrderApi.confirm(detailData.value.id);
        if (response.code === 200) {
          ElMessage.success('审核成功');
          detailDialogVisible.value = false;
          getOutbounds();
        } else {
          ElMessage.error(response.msg || '审核失败');
        }
      } catch (error) {
        console.error('审核出库单失败:', error);
        ElMessage.error(error.message || '审核失败');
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
        const response = await outboundOrderApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getOutbounds();
        } else {
          ElMessage.error(response.msg || '删除失败');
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
    materialName: '',
    spec: '',
    unit: '',
    orderQuantity: 0,
    outboundQuantity: 0,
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
          response = await outboundOrderApi.update(form.id, form);
        } else {
          response = await outboundOrderApi.create(form);
        }
        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getOutbounds();
        } else {
          ElMessage.error(response.msg || (form.id ? '修改失败' : '新增失败'));
        }
      } catch (error) {
        console.error(form.id ? '修改出库单失败:' : '新增出库单失败:', error);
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
    await getMaterials();
    getOutbounds();
  }
});
</script>

<style scoped>
.inventory-outbound-container {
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

.detail-container {
  padding: 10px 0;
}

.detail-header {
  margin-bottom: 20px;
}

.detail-items h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}
</style>
