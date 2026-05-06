<template>
  <div class="tenant-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="租户名称">
          <el-input
            v-model="searchForm.tenantName"
            placeholder="请输入租户名称"
          />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="searchForm.contact" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="searchForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="1" />
            <el-option label="禁用" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 15px">
      <template #header>
        <div class="toolbar">
          <el-button type="primary" @click="handleAdd">+ 新增租户</el-button>
          <el-button type="danger" @click="handleBatchDelete"
            >批量删除</el-button
          >
        </div>
      </template>

      <!-- 数据表格 -->
      <BaseTable
        :data="tenantList"
        :show-action="true"
        action-width="150"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="tenantCustomId" label="租户ID" />
        <el-table-column prop="tenantCode" label="租户代码" />
        <el-table-column prop="tenantName" label="租户名称" />
        <el-table-column prop="contact" label="联系人" />
        <el-table-column prop="contactPhone" label="联系电话" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <template #action="{ row }">
          <div class="action-btns">
            <span class="action-link" @click="handleEdit(row)">编辑</span>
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
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="自定义租户ID" prop="tenantCustomId" required>
          <el-input
            v-model="form.tenantCustomId"
            placeholder="请输入自定义租户ID，如 TENANT001"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="租户代码" prop="tenantCode">
          <el-input
            v-model="form.tenantCode"
            placeholder="请输入租户代码"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="租户名称" prop="tenantName" required>
          <el-input
            v-model="form.tenantName"
            placeholder="请输入租户名称"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="联系人" prop="contact" required>
          <el-input
            v-model="form.contact"
            placeholder="请输入联系人"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone" required>
          <el-input
            v-model="form.contactPhone"
            placeholder="请输入联系电话"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="form.status"
            placeholder="请选择状态"
            style="width: 120px"
          >
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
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
import { tenantApi } from '@/api/system';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  tenantName: '',
  contact: '',
  phone: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const tenantList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增租户');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  tenantCustomId: '',
  tenantCode: '',
  tenantName: '',
  contact: '',
  contactPhone: '',
  status: 1,
});

// 表单验证规则
const rules = {
  tenantCustomId: [{ required: true, message: '请输入自定义租户ID', trigger: 'blur' }],
  tenantName: [{ required: true, message: '请输入租户名称', trigger: 'blur' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  contactPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
  ],
  status: [{ required: true, message: '请选择状态', trigger: 'blur' }],
};

// 强制刷新租户列表缓存
const refreshTenantListCache = () => {
  localStorage.removeItem('tenantList_cache');
};

// 分页API调用
const { loading: listLoading, execute: getTenantList } = usePaginationApi(
  async (params) => {
    try {
      const response = await tenantApi.getAll();
      if (response && response.code === 200) {
        tenantList.value = response.data || [];
        total.value = tenantList.value.length;
      } else {
        ElMessage.error(response?.msg || '获取租户列表失败');
      }
      return response;
    } catch (error) {
      ElMessage.error('获取租户列表失败');
      console.error('获取租户列表失败:', error);
    }
  }
);

// 搜索
const handleSearch = () => {
  getTenantList();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getTenantList();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增租户';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = 1;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑租户';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = 1;
  try {
    const response = await tenantApi.getById(row.id);
    const data = response.data || {};
    form.id = data.id || '';
    form.tenantCustomId = data.tenantCustomId || '';
    form.tenantCode = data.tenantCode || '';
    form.tenantName = data.tenantName || '';
    form.contact = data.contact || '';
    form.contactPhone = data.contactPhone || '';
    form.status = data.status !== undefined ? data.status : 1;
    dialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取租户信息失败');
    console.error('获取租户信息失败:', error);
  }
};

// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除该租户吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        await tenantApi.delete(id);
        ElMessage.success('删除成功');
        // 强制刷新缓存
        refreshTenantListCache();
        getTenantList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('删除租户失败:', error);
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 批量删除
const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessageBox.alert('请选择要删除的租户', '提示');
    return;
  }
  ElMessageBox.confirm('确定要批量删除选中的租户吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        for (const row of selectedRows.value) {
          await tenantApi.delete(row.id);
        }
        ElMessage.success('删除成功');
        selectedRows.value = [];
        // 强制刷新缓存
        refreshTenantListCache();
        getTenantList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('批量删除租户失败:', error);
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 选择变更
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await tenantApi.createOrUpdate(form);
        ElMessage.success(form.id ? '修改成功' : '新增成功');
        dialogVisible.value = false;
        // 强制刷新缓存
        refreshTenantListCache();
        getTenantList();
      } catch (error) {
        ElMessage.error(form.id ? '修改失败' : '新增失败');
        console.error('保存租户失败:', error);
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
  getTenantList();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getTenantList();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getTenantList();
  }
});
</script>

<style scoped>
.tenant-container {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
}

.toolbar {
  display: flex;
  gap: 10px;
}

.action-btns {
  display: flex;
  gap: 15px;
}

.action-link {
  color: #409eff;
  cursor: pointer;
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
</style>
