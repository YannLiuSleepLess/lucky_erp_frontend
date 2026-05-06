<template>
  <div class="warehouse-container">
    <el-card class="search-card">
      <div class="card-body">
        <!-- 搜索条件 -->
        <div class="search-bar">
          <div class="search-item">
            <label class="search-label">仓库编码</label>
            <el-input
              v-model="searchForm.warehouseCode"
              placeholder="请输入仓库编码"
            />
          </div>
          <div class="search-item">
            <label class="search-label">仓库名称</label>
            <el-input
              v-model="searchForm.warehouseName"
              placeholder="请输入仓库名称"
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
          <el-button type="primary" @click="handleAdd">+ 新增仓库</el-button>
          <el-button
            type="danger"
            @click="handleBatchDelete"
            :disabled="selectedRows.length === 0"
            >批量删除</el-button
          >
        </div>

        <!-- 数据表格 -->
        <BaseTable
          :data="warehouseList"
          :loading="listLoading"
          :show-selection="true"
          :show-action="true"
          action-width="120"
          @selection-change="handleSelectionChange"
        >
          <el-table-column prop="warehouseCode" label="仓库编码" />
          <el-table-column prop="warehouseName" label="仓库名称" />
          <el-table-column prop="manager" label="负责人" />
          <el-table-column prop="contactPhone" label="联系电话" />
          <el-table-column prop="region" label="区域" />
          <el-table-column prop="address" label="地址" />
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
            <label class="form-label required">仓库编码</label>
            <div class="form-control">
              <el-input
                v-model="form.warehouseCode"
                placeholder="请输入仓库编码"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">仓库名称</label>
            <div class="form-control">
              <el-input
                v-model="form.warehouseName"
                placeholder="请输入仓库名称"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label required">负责人</label>
            <div class="form-control">
              <el-select
                v-model="form.managerId"
                placeholder="请选择负责人"
                style="width: 100%"
                filterable
                :loading="userLoading"
                :remote="true"
                :remote-method="queryUsers"
                @change="handleUserSelect"
              >
                <el-option
                  v-for="user in userList"
                  :key="user.id"
                  :label="user.name + (user.account ? ' (' + user.account + ')' : '')"
                  :value="user.id"
                >
                  <div class="user-option">
                    <div class="user-name">{{ user.name }}</div>
                    <div class="user-account" v-if="user.account">账号: {{ user.account }}</div>
                    <div class="user-dept" v-if="user.deptName">部门: {{ user.deptName }}</div>
                  </div>
                </el-option>
              </el-select>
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
            <label class="form-label">区域</label>
            <div class="form-control">
              <el-input
                v-model="form.region"
                placeholder="请输入区域"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">存储容量</label>
            <div class="form-control">
              <el-input
                v-model="form.storageCapacity"
                type="number"
                placeholder="请输入存储容量"
                style="width: 200px"
              />
            </div>
          </div>
          <div class="form-item">
            <label class="form-label">允许负库存</label>
            <div class="form-control">
              <el-select
                v-model="form.allowNegativeInventory"
                placeholder="请选择"
                style="width: 120px"
              >
                <el-option label="是" :value="1" />
                <el-option label="否" :value="0" />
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
              >
                <el-option label="启用" :value="1" />
                <el-option label="禁用" :value="0" />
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
          <el-button type="primary" @click="handleSubmit" class="btn-primary"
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
import { warehouseApi } from '../../api/basic';
import { userApi } from '../../api/system';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { ElSelect, ElOption } from 'element-plus';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  warehouseCode: '',
  warehouseName: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const warehouseList = ref([]);

// 选中的行
const selectedRows = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增仓库');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  warehouseCode: '',
  warehouseName: '',
  region: '',
  address: '',
  manager: '',
  managerId: '',
  contactPhone: '',
  storageCapacity: '',
  allowNegativeInventory: 0,
  status: 1,
});

// 用户列表
const userList = ref([]);
const userSearchKeyword = ref('');
const userLoading = ref(false);

// 表单验证规则
const rules = {
  warehouseCode: [
    { required: true, message: '请输入仓库编码', trigger: 'blur' },
  ],
  warehouseName: [
    { required: true, message: '请输入仓库名称', trigger: 'blur' },
  ],
};

// 查询用户
const queryUsers = async () => {
  try {
    userLoading.value = true;
    const res = await userApi.query({ keyword: userSearchKeyword.value });
    if (res.code === 200) {
      userList.value = res.data;
    } else {
      ElMessage.error(res.message || '获取用户列表失败');
    }
  } catch (error) {
    console.error('获取用户列表失败:', error);
    ElMessage.error('获取用户列表失败');
  } finally {
    userLoading.value = false;
  }
};

// 选择用户
const handleUserSelect = (userId) => {
  const user = userList.value.find((u) => u.id === userId);
  if (user) {
    form.manager = user.name;
    form.contactPhone = user.phone || '';
  }
};

// 分页API调用
const { loading: listLoading, execute: getWarehouses } = usePaginationApi(
  async (params) => {
    try {
      const requestData = {
        warehouseCode: searchForm.warehouseCode,
        warehouseName: searchForm.warehouseName,
        status:
          searchForm.status !== '' ? Number(searchForm.status) : undefined,
        pageNum: params.page,
        pageSize: params.size,
      };
      const res = await warehouseApi.getPage(requestData);
      if (res.code === 200) {
        warehouseList.value = res.data.list;
        total.value = Number(res.data.total);
      } else {
        ElMessage.error(res.message || '获取仓库列表失败');
      }
      return res;
    } catch (error) {
      console.error('获取仓库列表失败:', error);
      ElMessage.error('获取仓库列表失败');
    }
  }
);

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  getWarehouses();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  currentPage.value = 1;
  getWarehouses();
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增仓库';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.status = 1;
  form.allowNegativeInventory = 0;
  userList.value = [];
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  try {
    const res = await warehouseApi.getById(row.id);
    if (res.code === 200) {
      dialogTitle.value = '编辑仓库';
      Object.assign(form, res.data);
      form.managerId = '';
      userList.value = [];
      dialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取仓库详情失败');
    }
  } catch (error) {
    console.error('获取仓库详情失败:', error);
    ElMessage.error('获取仓库详情失败');
  }
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该仓库吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await warehouseApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getWarehouses();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      } catch (error) {
        console.error('删除仓库失败:', error);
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
    ElMessage.warning('请选择要删除的仓库');
    return;
  }

  ElMessageBox.confirm('确定要删除选中的仓库吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const ids = selectedRows.value.map((row) => row.id);
        // 由于后端API不支持批量删除，我们逐个删除
        for (const id of ids) {
          await warehouseApi.delete(id);
        }
        ElMessage.success('删除成功');
        getWarehouses();
        selectedRows.value = [];
      } catch (error) {
        console.error('批量删除仓库失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 选择变化
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};

// 提交表单
const handleSubmit = async () => {
  try {
    let res;
    if (form.id) {
      res = await warehouseApi.update(form);
    } else {
      res = await warehouseApi.add(form);
    }
    if (res.code === 200) {
      ElMessage.success(form.id ? '修改成功' : '新增成功');
      dialogVisible.value = false;
      getWarehouses();
    } else {
      ElMessage.error(res.message || (form.id ? '修改失败' : '新增失败'));
    }
  } catch (error) {
    console.error(form.id ? '修改仓库失败:' : '新增仓库失败:', error);
    ElMessage.error(form.id ? '修改失败' : '新增失败');
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getWarehouses();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getWarehouses();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getWarehouses();
  }
});
</script>

<style scoped>
.warehouse-container {
  padding: 24px;
}

/* 用户选择下拉项样式 */
.user-option {
  padding: 8px 0;
}

.user-option .user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.user-option .user-account {
  font-size: 12px;
  color: #999;
  margin-bottom: 2px;
}

.user-option .user-dept {
  font-size: 12px;
  color: #999;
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

.page-size-selector {
  display: flex;
  align-items: center;
  margin-left: 16px;
  font-size: 13px;
  color: #666;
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
</style>
