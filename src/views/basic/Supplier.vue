<template>
  <div class="supplier-container">
    <el-card class="search-card">
      <div class="card-body">
        <!-- 搜索条件 -->
        <div class="search-bar">
          <div class="search-item">
            <label class="search-label">供应商名称</label>
            <el-input
              v-model="searchForm.supplierName"
              placeholder="请输入供应商名称"
            />
          </div>
          <div class="search-item">
            <label class="search-label">信用等级</label>
            <el-input
              v-model="searchForm.creditRating"
              placeholder="请输入信用等级"
            />
          </div>
          <div class="search-item">
            <label class="search-label">状态</label>
            <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
              <el-option label="全部" value="" />
              <el-option label="启用" value="1" />
              <el-option label="禁用" value="0" />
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
          <el-button type="primary" @click="handleAdd">+ 新增供应商</el-button>
          <el-button @click="handleExport">导出</el-button>
          <el-button
            type="danger"
            @click="handleBatchDelete"
            :disabled="selectedIds.length === 0"
            >批量删除</el-button
          >
        </div>

        <!-- 数据表格 -->
        <BaseTable
          :data="supplierList"
          :show-selection="true"
          :show-action="true"
          action-width="120"
          @selection-change="handleSelectionChange"
        >
          <el-table-column prop="supplierCode" label="供应商编码" />
          <el-table-column prop="supplierName" label="供应商名称" />
          <el-table-column prop="mainCategory" label="主营品类" />
          <el-table-column prop="contactPerson" label="联系人" />
          <el-table-column prop="contactPhone" label="联系电话" />
          <el-table-column prop="address" label="地址" />
          <el-table-column prop="status" label="状态">
            <template #default="scope">
              <el-tag
                :class="
                  scope.row.status === 1 ? 'status-success' : 'status-error'
                "
              >
                {{ scope.row.status === 1 ? '启用' : '禁用' }}
              </el-tag>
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
      width="600px"
      custom-class="modal"
    >
      <div class="modal-body">
        <div class="form" ref="formRef">
          <div class="form-item">
            <label class="form-label required">供应商编码</label>
            <div class="form-control">
              <el-input
                v-model="form.supplierCode"
                placeholder="请输入供应商编码"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">供应商名称</label>
            <div class="form-control">
              <el-input
                v-model="form.supplierName"
                placeholder="请输入供应商名称"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">主营品类</label>
            <div class="form-control">
              <el-input
                v-model="form.mainCategory"
                placeholder="请输入主营品类"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">结算方式</label>
            <div class="form-control">
              <el-input
                v-model="form.settlementMethod"
                placeholder="请输入结算方式"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">供货周期</label>
            <div class="form-control">
              <el-input
                v-model="form.supplyCycle"
                placeholder="请输入供货周期"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">纳税人类型</label>
            <div class="form-control">
              <el-input
                v-model="form.taxpayerType"
                placeholder="请输入纳税人类型"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">联系人</label>
            <div class="form-control">
              <el-input
                v-model="form.contactPerson"
                placeholder="请输入联系人"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">联系电话</label>
            <div class="form-control">
              <el-input
                v-model="form.contactPhone"
                placeholder="请输入联系电话"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">地址</label>
            <div class="form-control">
              <el-input
                v-model="form.address"
                placeholder="请输入地址"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">信用等级</label>
            <div class="form-control">
              <el-input
                v-model="form.creditRating"
                placeholder="请输入信用等级"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">统一社会信用代码</label>
            <div class="form-control">
              <el-input
                v-model="form.unifiedSocialCreditCode"
                placeholder="请输入统一社会信用代码"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">状态</label>
            <div class="form-control">
              <el-select
                v-model="form.status"
                style="width: 120px"
              >
                <el-option label="启用" value="1" />
                <el-option label="禁用" value="0" />
              </el-select>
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
      title="供应商详情"
      width="800px"
      custom-class="modal"
    >
      <div class="modal-body">
        <div class="detail-form">
          <div class="detail-row">
            <div class="detail-item">
              <label class="detail-label">供应商编码</label>
              <span class="detail-value">{{ detailForm.supplierCode }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">供应商名称</label>
              <span class="detail-value">{{ detailForm.supplierName }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <label class="detail-label">主营品类</label>
              <span class="detail-value">{{ detailForm.mainCategory }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">结算方式</label>
              <span class="detail-value">{{ detailForm.settlementMethod }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <label class="detail-label">供货周期</label>
              <span class="detail-value">{{ detailForm.supplyCycle }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">纳税人类型</label>
              <span class="detail-value">{{ detailForm.taxpayerType }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <label class="detail-label">联系人</label>
              <span class="detail-value">{{ detailForm.contactPerson }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">联系电话</label>
              <span class="detail-value">{{ detailForm.contactPhone }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <label class="detail-label">地址</label>
              <span class="detail-value">{{ detailForm.address }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">信用等级</label>
              <span class="detail-value">{{ detailForm.creditRating }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <label class="detail-label">统一社会信用代码</label>
              <span class="detail-value">{{ detailForm.unifiedSocialCreditCode || '-' }}</span>
            </div>
            <div class="detail-item">
              <label class="detail-label">状态</label>
              <span class="detail-value">
                <el-tag :class="detailForm.status === 1 ? 'status-success' : 'status-error'">
                  {{ detailForm.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </span>
            </div>
          </div>

          <!-- 物料列表 -->
          <div class="detail-section">
            <h3 class="section-title">供应物料</h3>
            <div v-if="detailForm.materialRelations && detailForm.materialRelations.length > 0">
              <el-table :data="detailForm.materialRelations" style="width: 100%" max-height="300" border>
                <el-table-column prop="materialCode" label="物料编码" width="120" />
                <el-table-column prop="materialName" label="物料名称" min-width="150" />
                <el-table-column prop="supplyPrice" label="供应价格" width="100" align="right">
                  <template #default="scope">
                    {{ scope.row.supplyPrice.toFixed(2) }}
                  </template>
                </el-table-column>
                <el-table-column prop="deliveryDays" label="交货天数" width="90" align="center" />
                <el-table-column prop="isDefault" label="是否默认" width="90" align="center">
                  <template #default="scope">
                    <el-icon v-if="scope.row.isDefault === 1" class="text-success"><Check /></el-icon>
                    <el-icon v-else class="text-error"><Close /></el-icon>
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="90" align="center">
                  <template #default="scope">
                    <el-tag :class="scope.row.status === 1 ? 'status-success' : 'status-error'">
                      {{ scope.row.status === 1 ? '启用' : '禁用' }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else>
              <el-empty description="暂无物料信息" />
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="modal-footer">
          <el-button @click="detailDialogVisible = false" class="btn-primary">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { Check, Close } from '@element-plus/icons-vue';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { supplierApi } from '../../api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  supplierName: '',
  creditRating: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const supplierList = ref([]);

// 选中的ID
const selectedIds = ref([]);

// 对话框
const dialogVisible = ref(false);
const detailDialogVisible = ref(false);
const dialogTitle = ref('新增供应商');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  supplierCode: '',
  supplierName: '',
  mainCategory: '',
  settlementMethod: '',
  supplyCycle: '',
  taxpayerType: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  creditRating: '',
  unifiedSocialCreditCode: '',
  status: '1',
});

// 详情表单数据
const detailForm = reactive({
  id: '',
  supplierCode: '',
  supplierName: '',
  mainCategory: '',
  settlementMethod: '',
  supplyCycle: '',
  taxpayerType: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  creditRating: '',
  unifiedSocialCreditCode: '',
  status: 1,
  materialRelations: [],
});

// 表单验证规则
const rules = {
  supplierCode: [
    { required: true, message: '请输入供应商编码', trigger: 'blur' },
  ],
  supplierName: [
    { required: true, message: '请输入供应商名称', trigger: 'blur' },
  ],
};

// 分页API调用
const { loading: listLoading, execute: getSuppliers } = usePaginationApi(
  async (params) => {
    try {
      const requestData = {
        supplierName: searchForm.supplierName,
        creditRating: searchForm.creditRating,
        status: searchForm.status ? parseInt(searchForm.status) : '',
        pageNum: currentPage.value,
        pageSize: pageSize.value,
        orderBy: '',
        orderDirection: ''
      };
      const res = await supplierApi.getPage(requestData);
      if (res.code === 200) {
        supplierList.value = res.data.list || [];
        total.value = Number(res.data.total) || 0;
      } else {
        ElMessage.error(res.message || '获取供应商列表失败');
      }
      return res;
    } catch (error) {
      console.error('获取供应商列表失败:', error);
      ElMessage.error('获取供应商列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  getSuppliers();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  currentPage.value = 1;
  getSuppliers();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增供应商';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = '1';
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑供应商';
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 详情
const handleDetail = async (row) => {
  try {
    const res = await supplierApi.getById(row.id);
    if (res.code === 200) {
      Object.assign(detailForm, res.data);
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取供应商详情失败');
    }
  } catch (error) {
    console.error('获取供应商详情失败:', error);
    ElMessage.error('获取供应商详情失败');
  }
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该供应商吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await supplierApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getSuppliers();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      } catch (error) {
        console.error('删除供应商失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 批量删除
const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请选择要删除的供应商');
    return;
  }

  ElMessageBox.confirm('确定要删除选中的供应商吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 由于后端API不支持批量删除，我们逐个删除
        for (const id of selectedIds.value) {
          await supplierApi.delete(id);
        }
        ElMessage.success('删除成功');
        getSuppliers();
        selectedIds.value = [];
      } catch (error) {
        console.error('批量删除供应商失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 导出
const handleExport = () => {
  // 实际项目中这里会调用API导出数据
  ElMessage.info('导出功能待实现');
};

// 选择变更
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map((item) => item.id);
};

// 提交表单
const handleSubmit = async () => {
  try {
    let res;
    if (form.id) {
      res = await supplierApi.update(form);
    } else {
      res = await supplierApi.add(form);
    }
    if (res.code === 200) {
      ElMessage.success(form.id ? '修改成功' : '新增成功');
      dialogVisible.value = false;
      getSuppliers();
    } else {
      ElMessage.error(res.message || (form.id ? '修改失败' : '新增失败'));
    }
  } catch (error) {
    console.error(form.id ? '修改供应商失败:' : '新增供应商失败:', error);
    ElMessage.error(form.id ? '修改失败' : '新增失败');
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getSuppliers();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getSuppliers();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getSuppliers();
  }
});
</script>

<style scoped>
.supplier-container {
  padding: 24px;
}

.search-card {
  margin-bottom: 24px;
}

.card-body {
  padding: 24px;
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

/* 详情弹窗样式 */
.detail-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-row {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.detail-item {
  flex: 1;
  min-width: 300px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-label {
  width: 120px;
  text-align: right;
  color: #666;
  font-size: 14px;
  flex-shrink: 0;
}

.detail-value {
  flex: 1;
  color: #333;
  font-size: 14px;
  word-break: break-word;
}

.detail-section {
  margin-top: 24px;
  border-top: 1px solid #e8e8e8;
  padding-top: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

/* 图标样式 */
.text-success {
  color: #52c41a;
  font-size: 16px;
}

.text-error {
  color: #f5222d;
  font-size: 16px;
}
</style>
