<template>
  <div class="product-container">
    <el-card class="search-card">
      <div class="card-body">
        <!-- 搜索条件 -->
        <div class="search-bar">
          <div class="search-item">
            <label class="search-label">商品编码</label>
            <el-input
              v-model="searchForm.materialCode"
              placeholder="请输入商品编码"
            />
          </div>
          <div class="search-item">
            <label class="search-label">商品名称</label>
            <el-input
              v-model="searchForm.materialName"
              placeholder="请输入商品名称"
            />
          </div>
          <div class="search-item">
            <label class="search-label">商品分类</label>
            <el-select v-model="searchForm.category" placeholder="全部" style="width: 120px">
              <el-option value="" label="全部" />
              <el-option value="电子产品" label="电子产品" />
              <el-option value="办公用品" label="办公用品" />
              <el-option value="日用百货" label="日用百货" />
              <el-option value="食品饮料" label="食品饮料" />
            </el-select>
          </div>
          <div class="search-item">
            <label class="search-label">商品品牌</label>
            <el-input v-model="searchForm.brand" placeholder="请输入商品品牌" />
          </div>
          <div class="search-item">
            <label class="search-label">状态</label>
            <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
              <el-option value="" label="全部" />
              <el-option value="1" label="启用" />
              <el-option value="0" label="禁用" />
            </el-select>
          </div>
          <div class="search-btns">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetForm">重置</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card>
      <div class="card-body">
        <!-- 工具栏 -->
        <div class="toolbar">
          <el-button type="primary" @click="handleAdd">+ 新增物料</el-button>
          <el-button @click="handleImport">批量导入</el-button>
          <el-button @click="handleExport">导出</el-button>
          <el-button
            type="danger"
            @click="handleBatchDelete"
            :disabled="selectedRows.length === 0"
            >批量删除</el-button
          >
        </div>

        <!-- 数据表格容器 -->
        <div class="table-container">
          <!-- 数据表格 -->
          <BaseTable
            :data="productList"
            :show-selection="true"
            :show-action="true"
            action-width="120"
            @selection-change="handleSelectionChange"
          >
            <el-table-column prop="id" label="ID" width="100" />
            <el-table-column prop="materialCode" label="物料编码" />
            <el-table-column prop="materialName" label="物料名称" />
            <el-table-column prop="category" label="分类" />
            <el-table-column prop="brand" label="品牌" />
            <el-table-column prop="spec" label="规格型号" />
            <el-table-column prop="unit" label="单位" width="60" />
            <el-table-column prop="remark" label="备注" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-button
                  :type="scope.row.status === 1 ? 'success' : 'danger'"
                  size="small"
                  @click="handleStatusChange(scope.row)"
                  :loading="statusLoading[scope.row.id]"
                >
                  {{ scope.row.status === 1 ? '启用' : '禁用' }}
                </el-button>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180">
              <template #default="scope">
                <span>{{ formatDate(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
            <template #action="{ row }">
              <div class="action-btns">
                <span class="action-link" @click="handleEdit(row)">编辑</span>
                <span class="action-link" @click="handleDetail(row)">详情</span>
                <span class="action-link danger" @click="handleDelete(row.id)"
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
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      custom-class="modal"
    >
      <div class="modal-body">
        <div class="form" ref="formRef">
          <div class="form-item">
            <label class="form-label required">物料编码</label>
            <div class="form-control">
              <el-input
                v-model="form.materialCode"
                placeholder="请输入物料编码"
                style="width: 100%"
                :disabled="isDetailMode"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">物料名称</label>
            <div class="form-control">
              <el-input
                v-model="form.materialName"
                placeholder="请输入物料名称"
                style="width: 100%"
                :disabled="isDetailMode"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">物料分类</label>
            <div class="form-control">
              <el-select
                v-model="form.category"
                placeholder="请选择物料分类"
                style="width: 100%"
                :disabled="isDetailMode"
              >
                <el-option value="" label="请选择物料分类" />
                <el-option value="电子产品" label="电子产品" />
                <el-option value="办公用品" label="办公用品" />
                <el-option value="日用百货" label="日用百货" />
                <el-option value="食品饮料" label="食品饮料" />
              </el-select>
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">品牌</label>
            <div class="form-control">
              <el-input
                v-model="form.brand"
                placeholder="请输入品牌"
                style="width: 100%"
                :disabled="isDetailMode"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">规格型号</label>
            <div class="form-control">
              <el-input
                v-model="form.spec"
                placeholder="请输入规格型号"
                style="width: 100%"
                :disabled="isDetailMode"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">单位</label>
            <div class="form-control">
              <el-select
                v-model="form.unit"
                placeholder="请选择单位"
                style="width: 100%"
                :disabled="isDetailMode"
              >
                <el-option value="" label="请选择单位" />
                <el-option value="台" label="台" />
                <el-option value="个" label="个" />
                <el-option value="件" label="件" />
                <el-option value="包" label="包" />
                <el-option value="盒" label="盒" />
                <el-option value="箱" label="箱" />
              </el-select>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">状态</label>
            <div class="form-control">
              <el-select
                v-model="form.status"
                placeholder="请选择状态"
                style="width: 120px"
                :disabled="isDetailMode"
              >
                <el-option value="1" label="启用" />
                <el-option value="0" label="禁用" />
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
                :disabled="isDetailMode"
              />
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="modal-footer">
          <el-button @click="dialogVisible = false" class="btn-default"
            >取消</el-button
          >
          <el-button
            v-if="!isDetailMode"
            type="primary"
            @click="handleSubmit"
            class="btn-primary"
            >确定</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="物料详情"
      width="800px"
      custom-class="modal"
    >
      <div class="modal-body">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">基本信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">物料编码：</span>
              <span class="detail-value">{{ detailData.materialCode }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">物料名称：</span>
              <span class="detail-value">{{ detailData.materialName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">物料分类：</span>
              <span class="detail-value">{{ detailData.category }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">品牌：</span>
              <span class="detail-value">{{ detailData.brand }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">规格型号：</span>
              <span class="detail-value">{{ detailData.spec }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">单位：</span>
              <span class="detail-value">{{ detailData.unit }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">状态：</span>
              <span class="detail-value">
                <el-tag
                  :type="detailData.status === 1 ? 'success' : 'danger'"
                  :class="
                    detailData.status === 1 ? 'status-success' : 'status-error'
                  "
                >
                  {{ detailData.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">备注：</span>
              <span class="detail-value">{{ detailData.remark || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">创建时间：</span>
              <span class="detail-value">{{
                formatDate(detailData.createTime)
              }}</span>
            </div>
          </div>
        </div>

        <!-- 供应关系 -->
        <div class="detail-section">
          <div class="section-header">
            <h3 class="section-title">供应关系</h3>
            <el-button
              type="primary"
              size="small"
              @click="handleAddSupplierRelation"
              >+ 新增</el-button
            >
          </div>
          <div
            v-if="
              detailData.supplierRelations &&
              detailData.supplierRelations.length > 0
            "
          >
            <el-table :data="detailData.supplierRelations" style="width: 100%">
              <el-table-column prop="supplierId" label="供应商ID" width="120" />
              <el-table-column prop="supplyPrice" label="供应价格" width="120">
                <template #default="scope">
                  <span
                    >¥{{
                      (scope.row.supplyPrice || 0).toLocaleString('zh-CN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })
                    }}</span
                  >
                </template>
              </el-table-column>
              <el-table-column
                prop="deliveryDays"
                label="交货天数"
                width="100"
              />
              <el-table-column prop="isDefault" label="是否默认" width="100">
                <template #default="scope">
                  <el-tag type="success" v-if="scope.row.isDefault">是</el-tag>
                  <el-tag type="info" v-else>否</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="120">
                <template #default="scope">
                  <el-tag :type="getRelationStatusType(scope.row.status)">
                    {{ getRelationStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" fixed="right">
                <template #default="scope">
                  <el-button
                    type="danger"
                    size="small"
                    @click="handleDeleteSupplierRelation(scope.row)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-else class="empty-state">
            <p>暂无供应关系数据</p>
            <el-button
              type="primary"
              size="small"
              style="margin-top: 16px"
              @click="handleAddSupplierRelation"
              >+ 新增供应关系</el-button
            >
          </div>
        </div>
      </div>
      <template #footer>
        <div class="modal-footer">
          <el-button @click="detailDialogVisible = false" class="btn-default"
            >关闭</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 新增供应关系对话框 -->
    <el-dialog
      v-model="addRelationDialogVisible"
      title="新增供应关系"
      width="500px"
      custom-class="modal"
    >
      <div class="modal-body">
        <div class="form">
          <div class="form-item">
            <label class="form-label required">供应商</label>
            <div class="form-control">
              <el-autocomplete
                v-model="relationForm.supplierName"
                :fetch-suggestions="querySuppliers"
                placeholder="请输入供应商编码或名称"
                :trigger-on-focus="true"
                @select="handleSupplierSelect"
                style="width: 100%"
              >
                <template #default="{ item }">
                  <div class="supplier-item">
                    <div class="supplier-name">{{ item.supplierName }}</div>
                    <div class="supplier-code">
                      编码: {{ item.supplierCode }}
                    </div>
                  </div>
                </template>
              </el-autocomplete>
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">供应价格</label>
            <div class="form-control">
              <el-input
                v-model="relationForm.supplyPrice"
                type="number"
                placeholder="请输入供应价格"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">交货天数</label>
            <div class="form-control">
              <el-input
                v-model="relationForm.deliveryDays"
                type="number"
                placeholder="请输入交货天数"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">是否默认</label>
            <div class="form-control">
              <el-switch v-model="relationForm.isDefault" />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">状态</label>
            <div class="form-control">
              <el-select
                v-model="relationForm.status"
                placeholder="请选择状态"
                style="width: 100%"
              >
                <el-option value="1" label="可供应" />
                <el-option value="2" label="暂停供应" />
                <el-option value="3" label="停止供应" />
              </el-select>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="modal-footer">
          <el-button
            @click="addRelationDialogVisible = false"
            class="btn-default"
            >取消</el-button
          >
          <el-button
            type="primary"
            @click="handleSaveSupplierRelation"
            class="btn-primary"
            >保存</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { materialApi } from '../../api/basic';
import { formatDate } from '../../utils/date';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  materialCode: '',
  materialName: '',
  category: '',
  brand: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const productList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增物料');
const isDetailMode = ref(false);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = reactive({
  id: '',
  tenantId: 0,
  materialName: '',
  materialCode: '',
  spec: '',
  unit: '',
  category: '',
  brand: '',
  remark: '',
  status: 0,
  createTime: '',
  createdBy: 0,
  supplierRelations: [],
  defaultSupplierId: 0,
});

// 新增供应关系对话框
const addRelationDialogVisible = ref(false);
const relationForm = reactive({
  supplierId: '',
  supplierName: '',
  supplyPrice: '',
  deliveryDays: '',
  isDefault: false,
  status: 1,
});

// 状态切换加载状态
const statusLoading = ref({});

// 表单数据
const form = reactive({
  id: '',
  materialName: '',
  materialCode: '',
  spec: '',
  unit: '',
  category: '',
  brand: '',
  remark: '',
  status: 0,
});

// 分页API调用
const { loading: listLoading, execute: getProducts } = usePaginationApi(
  async (params) => {
    const requestData = {
      materialName: searchForm.materialName,
      materialCode: searchForm.materialCode,
      category: searchForm.category,
      brand: searchForm.brand,
      status: searchForm.status ? Number(searchForm.status) : '',
      pageNum: params.page,
      pageSize: params.size,
    };
    const res = await materialApi.getPage(requestData);

    if (res.code === 200) {
      productList.value = res.data.list || [];
      total.value = Number(res.data.total) || 0;
    }

    return res;
  }
);

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  getProducts();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  currentPage.value = 1;
  getProducts();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增物料';
  isDetailMode.value = false;
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = 0;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑物料';
  isDetailMode.value = false;
  // 处理字段映射
  form.id = row.id || '';
  form.materialName = row.materialName || '';
  form.materialCode = row.materialCode || '';
  form.spec = row.spec || '';
  form.unit = row.unit || '';
  form.category = row.category || '';
  form.brand = row.brand || '';
  form.remark = row.remark || '';
  form.status = row.status || 0;
  dialogVisible.value = true;
};

// 详情
const handleDetail = async (row) => {
  try {
    const res = await materialApi.getById(row.id);
    if (res.code === 200) {
      const data = res.data;
      // 处理字段映射
      detailData.id = data.id || '';
      detailData.tenantId = data.tenantId || 0;
      detailData.materialName = data.materialName || '';
      detailData.materialCode = data.materialCode || '';
      detailData.spec = data.spec || '';
      detailData.unit = data.unit || '';
      detailData.category = data.category || '';
      detailData.brand = data.brand || '';
      detailData.remark = data.remark || '';
      detailData.status = data.status || 0;
      detailData.createTime = data.createTime || '';
      detailData.createdBy = data.createdBy || 0;
      detailData.supplierRelations = data.supplierRelations || [];
      detailData.defaultSupplierId = data.defaultSupplierId || 0;
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取物料详情失败');
    }
  } catch (error) {
    console.error('获取物料详情失败:', error);
    ElMessage.error('获取物料详情失败');
  }
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该物料吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await materialApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getProducts();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      } catch (error) {
        console.error('删除物料失败:', error);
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
    ElMessage.warning('请选择要删除的物料');
    return;
  }
  ElMessageBox.confirm('确定要删除选中的物料吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const ids = selectedRows.value.map((row) => row.id);
        // 由于后端API不支持批量删除，我们逐个删除
        for (const id of ids) {
          await materialApi.delete(id);
        }
        ElMessage.success('删除成功');
        getProducts();
        selectedRows.value = [];
      } catch (error) {
        console.error('批量删除物料失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 批量导入
const handleImport = () => {
  ElMessage.info('批量导入功能待实现');
};

// 导出
const handleExport = () => {
  ElMessage.info('导出功能待实现');
};

// 选择变化
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};

// 提交表单
const handleSubmit = async () => {
  try {
    // 构建符合接口要求的请求数据
    const materialReqDTO = {
      materialName: form.materialName,
      materialCode: form.materialCode,
      spec: form.spec,
      unit: form.unit,
      category: form.category,
      brand: form.brand,
      remark: form.remark,
      status: form.status || 0,
    };

    let res;
    // 只有修改时才传递id字段
    if (form.id) {
      materialReqDTO.id = form.id;
      res = await materialApi.update(materialReqDTO);
    } else {
      res = await materialApi.save(materialReqDTO);
    }

    if (res.code === 200) {
      ElMessage.success(form.id ? '修改成功' : '新增成功');
      dialogVisible.value = false;
      getProducts();
    } else {
      ElMessage.error(res.message || (form.id ? '修改失败' : '新增失败'));
    }
  } catch (error) {
    console.error(form.id ? '修改物料失败:' : '新增物料失败:', error);
    ElMessage.error(form.id ? '修改失败' : '新增失败');
  }
};

// 供应关系状态类型
const getRelationStatusType = (status) => {
  switch (status) {
    case 1:
      return 'success';
    case 2:
      return 'warning';
    case 3:
      return 'danger';
    default:
      return 'info';
  }
};

// 供应关系状态文本
const getRelationStatusText = (status) => {
  switch (status) {
    case 1:
      return '可供应';
    case 2:
      return '暂停供应';
    case 3:
      return '停止供应';
    default:
      return '未知';
  }
};

// 新增供应关系
const handleAddSupplierRelation = () => {
  // 重置表单
  relationForm.supplierId = '';
  relationForm.supplierName = '';
  relationForm.supplyPrice = '';
  relationForm.deliveryDays = '';
  relationForm.isDefault = false;
  relationForm.status = 1;
  addRelationDialogVisible.value = true;
};

// 防抖函数
const debounce = (func, delay) => {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
};

// 查询供应商
const querySuppliers = debounce(async (queryString, callback) => {
  try {
    const res = await materialApi.querySuppliers(queryString || '');
    if (res.code === 200 && res.data) {
      callback(res.data);
    } else {
      callback([]);
    }
  } catch (error) {
    console.error('查询供应商失败:', error);
    callback([]);
  }
}, 500);

// 选择供应商
const handleSupplierSelect = (item) => {
  // 选择供应商后，将供应商ID和名称赋值给表单
  relationForm.supplierId = item.id;
  relationForm.supplierName = item.supplierName;
};

// 保存供应关系
const handleSaveSupplierRelation = async () => {
  // 表单验证
  if (!relationForm.supplierName) {
    ElMessage.error('请选择供应商');
    return;
  }
  if (!relationForm.supplyPrice || relationForm.supplyPrice <= 0) {
    ElMessage.error('请输入有效的供应价格');
    return;
  }
  if (!relationForm.status) {
    ElMessage.error('请选择状态');
    return;
  }

  try {
    // 构建请求数据
    const requestData = {
      materialId: detailData.id,
      supplierId: relationForm.supplierId,
      supplyPrice: relationForm.supplyPrice,
      deliveryDays: relationForm.deliveryDays || 0,
      isDefault: relationForm.isDefault,
      status: relationForm.status,
    };

    // 调用API
    const res = await materialApi.bindSupplier(requestData);

    if (res.code === 200) {
      ElMessage.success('新增供应关系成功');
      addRelationDialogVisible.value = false;
      // 重新获取物料详情，更新供应关系列表
      handleDetail({ id: detailData.id });
    } else {
      ElMessage.error(res.msg || res.message || '新增供应关系失败');
    }
  } catch (error) {
    console.error('新增供应关系失败:', error);
    ElMessage.error('新增供应关系失败');
  }
};

// 删除供应关系
const handleDeleteSupplierRelation = (row) => {
  ElMessageBox.confirm('确定要删除该供应关系吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 构建请求数据
        const requestData = {
          materialId: detailData.id,
          supplierId: row.supplierId,
        };

        // 调用API
        const res = await materialApi.unbindSupplier(requestData);

        if (res.code === 200) {
          ElMessage.success('删除供应关系成功');
          // 重新获取物料详情，更新供应关系列表
          handleDetail({ id: detailData.id });
        } else {
          ElMessage.error(res.msg || res.message || '删除供应关系失败');
        }
      } catch (error) {
        console.error('删除供应关系失败:', error);
        ElMessage.error('删除供应关系失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 状态切换
const handleStatusChange = async (row) => {
  try {
    statusLoading.value[row.id] = true;
    let res;
    if (row.status === 1) {
      res = await materialApi.disable(row.id);
    } else {
      res = await materialApi.enable(row.id);
    }

    if (res.code === 200) {
      ElMessage.success(row.status === 1 ? '禁用成功' : '启用成功');
      getProducts();
    } else {
      ElMessage.error(
        res.msg || res.message || (row.status === 1 ? '禁用失败' : '启用失败')
      );
    }
  } catch (error) {
    console.error('状态切换失败:', error);
    ElMessage.error('状态切换失败');
  } finally {
    statusLoading.value[row.id] = false;
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getProducts();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getProducts();
};

// 初始化
onMounted(() => {
  // 检查登录状态
  requireLogin();
  // 获取物料列表
  getProducts();
});
</script>

<style scoped>
.product-container {
  padding: 24px;
  max-width: 100%;
  box-sizing: border-box;
}

.search-card {
  margin-bottom: 24px;
}

.card-body {
  padding: 24px;
  overflow: hidden;
}

.search-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  align-items: flex-end;
}

.search-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-label {
  font-size: 13px;
  color: #666;
}

.search-btns {
  display: flex;
  gap: 8px;
}

.toolbar {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
}

.table-container {
  overflow-x: auto;
  overflow-y: hidden;
  margin-bottom: 16px;
  width: 100%;
  max-width: 100vw;
}

.table-container :deep(.el-table) {
  display: inline-block;
  min-width: 100%;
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
  background: #a8a8a8;
}

.pagination {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.pagination-info {
  color: #666;
  margin-right: 16px;
}

.pagination-btns {
  display: flex;
  gap: 4px;
}

.pagination-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid #e8e8e8;
  background-color: #fff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination-btn.active {
  background-color: #1890ff;
  border-color: #1890ff;
  color: #fff;
}

.pagination-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.action-btns {
  display: flex;
  gap: 8px;
}

.action-link {
  color: #1890ff;
  cursor: pointer;
  font-size: 13px;
}

.action-link:hover {
  color: #40a9ff;
}

.action-link.danger {
  color: #f5222d;
}

.action-link.danger:hover {
  color: #ff4d4f;
}

.modal-body {
  padding: 24px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-item {
  display: flex;
  align-items: flex-start;
}

.form-label {
  width: 100px;
  text-align: right;
  padding-right: 12px;
  line-height: 32px;
  color: #333;
  flex-shrink: 0;
}

.form-label.required::before {
  content: '*';
  color: #f5222d;
  margin-right: 4px;
}

.form-control {
  flex: 1;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e8e8e8;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-primary {
  background-color: #1890ff;
  color: #fff;
}

.btn-default {
  background-color: #fff;
  color: #333;
  border: 1px solid #e8e8e8;
}

.status-success {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.status-warning {
  background-color: #fffbe6;
  color: #faad14;
  border: 1px solid #ffe58f;
}

.status-error {
  background-color: #fff1f0;
  color: #f5222d;
  border: 1px solid #ffa39e;
}

.status-default {
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #e8e8e8;
}

.status-processing {
  background-color: #e6f7ff;
  color: #1890ff;
  border: 1px solid #91d5ff;
}

/* 详情页样式 */
.detail-section {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-label {
  width: 120px;
  font-size: 14px;
  color: #666;
  flex-shrink: 0;
}

.detail-value {
  font-size: 14px;
  color: #333;
  flex: 1;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
  color: #999;
  background-color: #f9f9f9;
  border-radius: 4px;
}

/* 供应商选择下拉项样式 */
.supplier-item {
  padding: 8px 0;
}

.supplier-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.supplier-code {
  font-size: 12px;
  color: #999;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
