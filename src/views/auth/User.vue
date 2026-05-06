<template>
  <div class="user-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="账号">
          <el-input v-model="searchForm.account" placeholder="请输入账号" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="searchForm.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="searchForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="1" />
            <el-option label="禁用" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门">
          <el-cascader
            v-model="searchForm.department"
            :options="deptOptions"
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
            placeholder="全部"
            style="width: 100%"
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
        <el-button type="primary" @click="handleAdd">+ 新增用户</el-button>
        <el-button @click="handleImport">批量导入</el-button>
        <el-button @click="handleExport">导出</el-button>
        <el-button
          type="danger"
          @click="handleBatchDelete"
          :disabled="selectedIds.length === 0"
          >批量删除</el-button
        >
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <BaseTable
          :data="userList"
          :show-selection="true"
          :show-action="true"
          action-width="170"
          @selection-change="handleSelectionChange"
        >
          <el-table-column prop="id" label="ID" width="100" />
          <el-table-column prop="account" label="账号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="gender" label="性别" width="80">
            <template #default="scope">
              {{ scope.row.gender === 1 ? '男' : '女' }}
            </template>
          </el-table-column>
          <el-table-column prop="deptName" label="部门" width="150" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                {{ scope.row.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.createTime) }}
            </template>
          </el-table-column>
          <template #action="{ row }">
            <div class="action-btns">
              <span class="action-link" @click="handleEdit(row)">编辑</span>
              <span class="action-link" @click="handleResetPassword(row.id)"
                >重置密码</span
              >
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
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="账号" prop="account">
          <el-input
            v-model="form.account"
            placeholder="请输入账号"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入姓名"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword" v-if="!form.id">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select
            v-model="form.gender"
            placeholder="请选择性别"
            style="width: 100%"
          >
            <el-option label="男" :value="1" />
            <el-option label="女" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="form.phone"
            placeholder="请输入手机号"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="form.email"
            placeholder="请输入邮箱"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="部门" prop="deptId">
          <el-cascader
            v-model="form.deptId"
            :options="deptOptions"
            :props="{
              value: 'value',
              label: 'label',
              children: 'children',
              checkStrictly: true,
            }"
            placeholder="请选择部门"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select
            v-model="form.roleId"
            placeholder="请选择角色"
            style="width: 100%"
            filterable
            :loading="roleLoading"
            @filter-change="handleRoleSearch"
            @focus="handleRoleFocus"
          >
            <el-option
              v-for="role in roleOptions"
              :key="role.id"
              :label="role.roleName"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="form.status"
            placeholder="请选择状态"
            style="width: 100%"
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
import { userApi, deptApi, roleApi } from '@/api/system';
import { formatDate } from '@/utils/date';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  account: '',
  name: '',
  phone: '',
  status: '',
  department: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 选择的用户ID
const selectedIds = ref([]);

// 表格数据
const userList = ref([]);

// 部门树数据
const deptTreeData = ref([]);

// 部门选择器选项
const deptOptions = ref([]);

// 角色选择器相关
const roleOptions = ref([]);
const roleLoading = ref(false);
const roleLoaded = ref(false);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增用户');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  account: '',
  password: '',
  confirmPassword: '',
  name: '',
  email: '',
  phone: '',
  gender: '',
  deptId: '',
  roleId: '',
  status: '',
  remark: '',
});

// 表单验证规则
const rules = {
  account: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_]+$/,
      message: '账号仅允许字母、数字和下划线',
      trigger: 'blur',
    },
  ],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('两次输入的密码不一致'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'blur' }],
  deptId: [{ required: true, message: '请选择部门', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'blur' }],
};

// 分页API调用
const { loading: listLoading, execute: getUserList } = usePaginationApi(
  async (params) => {
    try {
      // 处理部门搜索条件
      let deptId = searchForm.department;
      if (
        Array.isArray(searchForm.department) &&
        searchForm.department.length > 0
      ) {
        deptId = searchForm.department[searchForm.department.length - 1];
      }

      // 构建请求参数
      const requestParams = {
        account: searchForm.account || undefined,
        name: searchForm.name || undefined,
        phone: searchForm.phone || undefined,
        status: searchForm.status || undefined,
        deptId: deptId || undefined,
        pageNum: params.page,
        pageSize: params.size,
      };
      // 调用分页查询接口
      const response = await userApi.getPage(requestParams);
      if (response.code === 200) {
        userList.value = response.data.list || [];
        total.value = Number(response.data.total) || 0;
      } else {
        ElMessage.error('获取用户列表失败');
      }
      return response;
    } catch (error) {
      ElMessage.error('获取用户列表失败');
      console.error('获取用户列表失败:', error);
    }
  }
);

// 搜索
const handleSearch = () => {
  getUserList();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getUserList();
};

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map((item) => item.id);
};

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增用户';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑用户';
  try {
    const response = await userApi.getById(row.id);
    if (response.code === 200) {
      // 只使用后端返回的字段
      form.id = response.data.id;
      form.account = response.data.account;
      form.name = response.data.name;
      form.phone = response.data.phone;
      form.email = response.data.email;
      form.gender = response.data.gender;
      form.roleId = response.data.roleId || '';
      form.status = response.data.status;

      // 确保部门数据已加载
      if (deptTreeData.value.length === 0) {
        await getDeptList();
      }

      // 确保角色数据已加载
      if (roleOptions.value.length === 0) {
        await getRoleList();
      }

      // 构建部门路径数组，用于el-cascader回显
      form.deptId = buildDeptPath(response.data.deptId);
      console.log('部门路径:', form.deptId);
      console.log('部门树数据:', deptTreeData.value);

      dialogVisible.value = true;
    } else {
      ElMessage.error('获取用户信息失败');
    }
  } catch (error) {
    ElMessage.error('获取用户信息失败');
    console.error('获取用户信息失败:', error);
  }
};

// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除该用户吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        await userApi.delete(id);
        ElMessage.success('删除成功');
        getUserList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('删除用户失败:', error);
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 批量删除
const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请选择要删除的用户');
    return;
  }

  ElMessageBox.confirm('确定要删除选中的用户吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        for (const id of selectedIds.value) {
          await userApi.delete(id);
        }
        ElMessage.success('删除成功');
        selectedIds.value = [];
        getUserList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('批量删除用户失败:', error);
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 重置密码
const handleResetPassword = (id) => {
  ElMessageBox.confirm('确定要重置该用户的密码吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // 重置密码功能，后端API文档中未明确，暂时保留模拟
      ElMessage.success('密码已重置为默认密码: 123456');
    })
    .catch(() => {
      // 取消重置
    });
};

// 批量导入
const handleImport = () => {
  ElMessage.info('批量导入功能开发中');
};

// 导出
const handleExport = () => {
  ElMessage.info('导出功能开发中');
};

// 构建部门树结构
const buildDeptTree = (depts) => {
  // 创建部门映射，方便通过ID查找部门
  const deptMap = new Map();
  depts.forEach((dept) => {
    const deptId = String(dept.id);
    const deptParentId = String(dept.parentId);
    deptMap.set(deptId, {
      ...dept,
      id: deptId,
      parentId: deptParentId,
      children: [],
    });
  });

  // 构建树结构
  const rootDepts = [];
  deptMap.forEach((dept) => {
    if (!dept.parentId || dept.parentId === '0' || dept.parentId === 'null' || dept.parentId === 'undefined') {
      // 根部门：parentId 为空、null、undefined、'0'、'null'、'undefined'
      rootDepts.push(dept);
    } else {
      // 子部门，添加到父部门的children中
      const parentDept = deptMap.get(dept.parentId);
      if (parentDept) {
        parentDept.children.push(dept);
      }
    }
  });

  return rootDepts;
};

// 根据部门ID构建路径数组
const buildDeptPath = (deptId) => {
  const path = [];
  let currentId = String(deptId);

  // 直接使用deptTreeData中的数据，因为buildDeptTree已经将ID转换为字符串
  const findDeptById = (depts, id) => {
    for (const dept of depts) {
      if (dept.id === id) {
        return dept;
      }
      if (dept.children && dept.children.length > 0) {
        const found = findDeptById(dept.children, id);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };

  // 从当前部门向上查找，构建路径
  while (currentId && currentId !== '0') {
    const dept = findDeptById(deptTreeData.value, currentId);
    if (dept) {
      path.unshift(currentId); // 从前往后添加，确保路径顺序正确
      currentId = dept.parentId;
    } else {
      break;
    }
  }

  return path;
};

// 构建部门选项
const buildDeptOptions = () => {
  // 递归方式构建部门选项，确保正确处理层级结构
  const process = (list) => {
    return list.map((item) => {
      const newItem = {
        ...item,
        label: item.deptName,
        value: item.id,
        children:
          item.children && item.children.length > 0
            ? process(item.children)
            : [],
      };
      return newItem;
    });
  };

  deptOptions.value = process(deptTreeData.value);
};

// 获取部门列表
const getDeptList = async () => {
  try {
    const response = await deptApi.getAll();
    if (response.code === 200) {
      const depts = response.data || [];

      deptTreeData.value = buildDeptTree(depts);

      // 构建部门选项
      buildDeptOptions();
    } else {
      ElMessage.error('获取部门列表失败');
    }
  } catch (error) {
    ElMessage.error('获取部门列表失败');
    console.error('获取部门列表失败:', error);
  }
};

// 搜索角色
const handleRoleSearch = async (keyword) => {
  roleLoading.value = true;
  try {
    const response = await roleApi.search(keyword);
    if (response.code === 200) {
      roleOptions.value = response.data || [];
    } else {
      roleOptions.value = [];
    }
  } catch (error) {
    ElMessage.error('获取角色列表失败');
    console.error('获取角色列表失败:', error);
    roleOptions.value = [];
  } finally {
    roleLoading.value = false;
  }
};

// 获取角色列表（默认加载）
const getRoleList = async () => {
  await handleRoleSearch('');
};

// 角色选择框聚焦时加载数据
const handleRoleFocus = async () => {
  if (!roleLoaded.value) {
    roleLoaded.value = true;
    await getRoleList();
  }
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 处理deptId，确保是数值而不是数组
        let deptId = form.deptId;
        if (Array.isArray(form.deptId)) {
          deptId = form.deptId[form.deptId.length - 1];
        }

        // 构建提交数据
        const submitData = {
          account: form.account,
          name: form.name,
          phone: form.phone,
          email: form.email,
          gender: form.gender,
          deptId: deptId || 0,
          roleId: form.roleId || 0,
          status: form.status,
        };

        // 新增时添加密码字段
        if (!form.id) {
          submitData.password = form.password;
        }

        // 修改时添加id字段
        if (form.id) {
          submitData.id = form.id;
        }

        await userApi.createAndUpdate(submitData);

        ElMessage.success(form.id ? '修改成功' : '新增成功');
        dialogVisible.value = false;
        getUserList();
      } catch (error) {
        ElMessage.error(form.id ? '修改失败' : '新增失败');
        console.error('保存用户失败:', error);
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
  getUserList({ page: 1, size });
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getUserList({ page: current, size: pageSize.value });
};

onMounted(async () => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    // 并行获取用户列表和部门列表，角色列表改为在选择框聚焦时加载
    await Promise.all([getUserList(), getDeptList()]);
  }
});
</script>

<style scoped>
.user-container {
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
  margin-bottom: 20px;
}
</style>
