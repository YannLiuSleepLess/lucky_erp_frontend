<template>
  <div class="customer-container">
    <el-card class="search-card">
      <div class="card-body">
        <!-- 搜索条件 -->
        <div class="search-bar">
          <div class="search-item">
            <label class="search-label">客户编码</label>
            <el-input
              v-model="searchForm.customerCode"
              placeholder="请输入客户编码"
            />
          </div>
          <div class="search-item">
            <label class="search-label">客户名称</label>
            <el-input
              v-model="searchForm.customerName"
              placeholder="请输入客户名称"
            />
          </div>
          <div class="search-item">
            <label class="search-label">信用等级</label>
            <el-select v-model="searchForm.creditRating" placeholder="全部" style="width: 80px">
              <el-option label="全部" value="" />
              <el-option label="AAA" value="AAA" />
              <el-option label="AA" value="AA" />
              <el-option label="A" value="A" />
              <el-option label="BBB" value="BBB" />
              <el-option label="BB" value="BB" />
              <el-option label="B" value="B" />
            </el-select>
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
          <el-button type="primary" @click="handleAdd">+ 新增客户</el-button>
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
            :data="customerList"
            :show-selection="true"
            :show-action="true"
            action-width="120"
            @selection-change="handleSelectionChange"
          >
            <el-table-column prop="id" label="ID" width="100" />
            <el-table-column prop="customerCode" label="客户编码" width="90" />
            <el-table-column prop="customerName" label="客户名称" width="90" />
            <el-table-column prop="industry" label="所属行业" width="90" />
            <el-table-column prop="contactPerson" label="联系人" />
            <el-table-column prop="contactPhone" label="联系电话" width="90" />
            <el-table-column prop="address" label="地址" />
            <el-table-column prop="creditRating" label="信用评级" width="90" />
            <el-table-column
              prop="unifiedSocialCreditCode"
              label="统一社会信用代码"
              width="160"
            />
            <el-table-column prop="settlementMethod" label="结算方式" width="90" />
            <el-table-column prop="reconciliationCycle" label="对账周期" width="90" />
            <el-table-column prop="remark" label="备注" />
            <el-table-column prop="status" label="状态" width="80">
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
            <el-table-column prop="createTime" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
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
          <div class="form-row">
            <div class="form-item half">
              <label class="form-label required">客户编码</label>
              <div class="form-control">
                <el-input
                  v-model="form.customerCode"
                  placeholder="请输入客户编码"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
            <div class="form-item half">
              <label class="form-label required">客户名称</label>
              <div class="form-control">
                <el-input
                  v-model="form.customerName"
                  placeholder="请输入客户名称"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-item half">
              <label class="form-label">所属行业</label>
              <div class="form-control">
                <el-input
                  v-model="form.industry"
                  placeholder="请输入所属行业"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
            <div class="form-item half">
              <label class="form-label">统一社会信用代码</label>
              <div class="form-control">
                <el-input
                  v-model="form.unifiedSocialCreditCode"
                  placeholder="请输入统一社会信用代码"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-item half">
              <label class="form-label">结算方式</label>
              <div class="form-control">
                <el-input
                  v-model="form.settlementMethod"
                  placeholder="请输入结算方式"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
            <div class="form-item half">
              <label class="form-label">对账周期</label>
              <div class="form-control">
                <el-input
                  v-model="form.reconciliationCycle"
                  placeholder="请输入对账周期"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-item half">
              <label class="form-label">联系人</label>
              <div class="form-control">
                <el-input
                  v-model="form.contactPerson"
                  placeholder="请输入联系人"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
            <div class="form-item half">
              <label class="form-label">联系电话</label>
              <div class="form-control">
                <el-input
                  v-model="form.contactPhone"
                  placeholder="请输入联系电话"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">地址</label>
            <div class="form-control">
              <el-input
                v-model="form.address"
                placeholder="请输入地址"
                :disabled="isDetailMode"
              />
            </div>
          </div>
          <div class="form-row">
            <div class="form-item half">
              <label class="form-label">信用评级</label>
              <div class="form-control">
                <el-input
                  v-model="form.creditRating"
                  placeholder="请输入信用评级"
                  :disabled="isDetailMode"
                />
              </div>
            </div>
            <div class="form-item half">
              <label class="form-label">状态</label>
              <div class="form-control">
                <el-select
                  v-model="form.status"
                  placeholder="请选择状态"
                  style="width: 100%"
                  :disabled="isDetailMode"
                >
                  <el-option label="启用" :value="1" />
                  <el-option label="禁用" :value="0" />
                </el-select>
              </div>
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">备注</label>
            <div class="form-control">
              <el-input
                v-model="form.remark"
                type="textarea"
                :rows="3"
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import BaseTable from '../../components/base/BaseTable.vue';
import BasePagination from '../../components/base/BasePagination.vue';
import { customerApi } from '../../api/basic';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  customerCode: '',
  customerName: '',
  creditRating: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const customerList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增客户');
const formRef = ref(null);
const isDetailMode = ref(false);

// 表单数据
const form = reactive({
  id: null,
  customerCode: '',
  customerName: '',
  industry: '',
  settlementMethod: '',
  reconciliationCycle: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  remark: '',
  creditRating: '',
  unifiedSocialCreditCode: '',
  status: 1,
});

// 表单验证规则
const rules = {
  customerCode: [
    { required: true, message: '请输入客户编码', trigger: 'blur' },
  ],
  customerName: [
    { required: true, message: '请输入客户名称', trigger: 'blur' },
  ],
};

// 分页API调用
const { loading: listLoading, execute: getCustomers } = usePaginationApi(
  async (params) => {
    try {
      const requestData = {
        customerName: searchForm.customerName,
        customerCode: searchForm.customerCode,
        creditRating: searchForm.creditRating,
        status: searchForm.status ? Number(searchForm.status) : '',
        pageNum: params.page,
        pageSize: params.size,
      };
      const res = await customerApi.getPage(requestData);
      if (res.code === 200) {
        customerList.value = res.data.list || [];
        total.value = Number(res.data.total) || 0;
      } else {
        ElMessage.error(res.msg || '获取客户列表失败');
      }
      return res;
    } catch (error) {
      console.error('获取客户列表失败:', error);
      ElMessage.error('获取客户列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  getCustomers();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  currentPage.value = 1;
  getCustomers();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增客户';
  isDetailMode.value = false;
  Object.keys(form).forEach((key) => {
    form[key] = key === 'id' ? null : key === 'status' ? 1 : '';
  });
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑客户';
  isDetailMode.value = false;
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 详情
const handleDetail = async (row) => {
  try {
    const res = await customerApi.getById(row.id);
    if (res.code === 200) {
      dialogTitle.value = '客户详情';
      isDetailMode.value = true;
      Object.assign(form, res.data);
      dialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取客户详情失败');
    }
  } catch (error) {
    console.error('获取客户详情失败:', error);
    ElMessage.error('获取客户详情失败');
  }
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该客户吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await customerApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getCustomers();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      } catch (error) {
        console.error('删除客户失败:', error);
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
    ElMessage.warning('请选择要删除的客户');
    return;
  }

  ElMessageBox.confirm(
    `确定要删除选中的${selectedRows.value.length}个客户吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async () => {
      try {
        const ids = selectedRows.value.map((item) => item.id);
        // 由于后端API不支持批量删除，我们逐个删除
        for (const id of ids) {
          await customerApi.delete(id);
        }
        ElMessage.success('删除成功');
        getCustomers();
        selectedRows.value = [];
      } catch (error) {
        console.error('批量删除客户失败:', error);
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
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};

// 提交表单
const handleSubmit = async () => {
  try {
    let res;
    if (form.id) {
      res = await customerApi.update(form);
    } else {
      res = await customerApi.add(form);
    }
    if (res.code === 200) {
      ElMessage.success(form.id ? '修改成功' : '新增成功');
      dialogVisible.value = false;
      getCustomers();
    } else {
      ElMessage.error(res.message || (form.id ? '修改失败' : '新增失败'));
    }
  } catch (error) {
    console.error(form.id ? '修改客户失败:' : '新增客户失败:', error);
    ElMessage.error(form.id ? '修改失败' : '新增失败');
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getCustomers();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getCustomers();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getCustomers();
  }
});
</script>

<style scoped>
.customer-container {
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

.form-row {
  display: flex;
  gap: 20px;
}

.form-item.half {
  flex: 1;
}

.form-item.half .form-label {
  width: 120px;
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
</style>
