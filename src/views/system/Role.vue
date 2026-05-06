<template>
  <div class="role-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="角色名称">
          <el-input
            v-model="searchForm.roleName"
            placeholder="请输入角色名称"
          />
        </el-form-item>
        <el-form-item label="角色编码">
          <el-input
            v-model="searchForm.roleCode"
            placeholder="请输入角色编码"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
            <el-option label="全部" value="" />
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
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
        <el-button type="primary" @click="handleAdd">+ 新增角色</el-button>
        <el-button type="danger" @click="handleBatchDelete">批量删除</el-button>
      </div>
      <!-- 数据表格 -->
      <BaseTable
        :data="roleList"
        :show-action="true"
        action-width="200"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="角色ID" width="100" />
        <el-table-column prop="roleName" label="角色名称" />
        <el-table-column prop="roleCode" label="角色编码" />

        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="roleDesc" label="描述" />
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <template #action="{ row }">
          <div class="action-btns">
            <span class="action-link" @click="handleEdit(row)">编辑</span>
            <span class="action-link" @click="handlePermission(row)">权限</span>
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
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="form.roleCode" placeholder="请输入角色编码" />
        </el-form-item>
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称" />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 120px">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="form.roleDesc"
            type="textarea"
            placeholder="请输入角色描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 权限管理对话框 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="角色权限"
      width="700px"
      destroy-on-close
    >
      <div class="permission-header">
        <div class="permission-info">
          <div class="info-item">
            <span class="info-label">角色编码：</span>
            <span class="info-value">{{ form.roleCode }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">角色名称：</span>
            <span class="info-value">{{ form.roleName }}</span>
          </div>
        </div>
      </div>
      <div class="permission-tree">
        <div
          v-for="group in permissionGroups"
          :key="group.id"
          class="permission-group"
        >
          <div class="permission-group-title">
            <el-checkbox
              v-model="group.checked"
              :indeterminate="group.indeterminate"
              @change="handleGroupCheck(group)"
            >
              {{ group.name }}
            </el-checkbox>
          </div>
          <div class="permission-items">
            <div
              v-for="item in group.children"
              :key="item.id"
              class="permission-item"
            >
              <el-checkbox
                v-model="item.checked"
                :indeterminate="item.indeterminate"
                @change="handleItemCheck(group, item)"
              >
                {{ item.name }}
              </el-checkbox>
              <!-- 三级菜单 -->
              <div
                v-if="item.children && item.children.length > 0"
                class="permission-sub-items"
              >
                <el-checkbox
                  v-for="subItem in item.children"
                  :key="subItem.id"
                  v-model="subItem.checked"
                  @change="handleSubItemCheck(item, subItem)"
                  class="permission-sub-item"
                >
                  {{ subItem.name }}
                </el-checkbox>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="permissionDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handlePermissionSubmit"
            >确定</el-button
          >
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
import { roleApi, menuApi } from '@/api/system';
import { formatDate } from '@/utils/date';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  roleName: '',
  roleCode: '',
  status: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 选中的行
const selectedRows = ref([]);

// 表格数据
const roleList = ref([]);

// 菜单权限数据
const permissionGroups = ref([]);

// 对话框
const dialogVisible = ref(false);
const permissionDialogVisible = ref(false);
const dialogTitle = ref('新增角色');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  roleCode: '',
  roleName: '',
  roleDesc: '',
  status: 1,
});

// 表单验证规则
const rules = {
  roleCode: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
};

// 分页API调用
const { loading: listLoading, execute: getRoleList } = usePaginationApi(
  async (params) => {
    try {
      const response = await roleApi.getAll();
      if (response && response.data) {
        roleList.value = response.data;
        total.value = response.data.length;
      }
      return response;
    } catch (error) {
      ElMessage.error('获取角色列表失败');
      console.error('获取角色列表失败:', error);
    }
  }
);

// 获取菜单列表（用于权限分配）
const getMenuList = async () => {
  try {
    const response = await menuApi.getAll();
    const menus = response.data;

    if (!menus || menus.length === 0) {
      permissionGroups.value = [];
      return;
    }

    const menuMap = new Map();
    const rootMenus = [];

    menus.forEach((menu) => {
      const menuId = String(menu.id);
      const menuParentId = String(menu.parentId);
      menuMap.set(menuId, {
        id: menuId,
        name: menu.menuName,
        parentId: menuParentId,
        checked: false,
        indeterminate: false,
        children: [],
      });
    });

    menus.forEach((menu) => {
      const menuId = String(menu.id);
      const menuParentId = String(menu.parentId);
      if (menuParentId === '0' || menuParentId === 'null' || menuParentId === 'undefined' || !menuParentId) {
        rootMenus.push(menuMap.get(menuId));
      } else {
        const parent = menuMap.get(menuParentId);
        if (parent) {
          parent.children.push(menuMap.get(menuId));
        }
      }
    });

    permissionGroups.value = rootMenus;
  } catch (error) {
    ElMessage.error('获取菜单列表失败');
    console.error('获取菜单列表失败:', error);
  }
};

// 搜索
const handleSearch = () => {
  getRoleList();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getRoleList();
};

// 处理选择变化
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};

// 批量删除
const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessageBox.alert('请选择要删除的角色', '提示');
    return;
  }
  ElMessageBox.confirm('确定要删除选中的角色吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        for (const row of selectedRows.value) {
          await roleApi.delete(row.id);
        }
        ElMessage.success('删除成功');
        selectedRows.value = [];
        getRoleList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('批量删除角色失败:', error);
      }
    })
    .catch(() => {});
};

// 新增
const handleAdd = async () => {
  dialogTitle.value = '新增角色';
  Object.keys(form).forEach((key) => {
    form[key] = key === 'status' ? 1 : '';
  });
  // 获取菜单列表用于权限分配
  await getMenuList();
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑角色';
  try {
    const response = await roleApi.getById(row.id);
    Object.assign(form, response.data);
    dialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取角色信息失败');
    console.error('获取角色信息失败:', error);
  }
};

// 权限管理
const handlePermission = async (row) => {
  try {
    const response = await roleApi.getById(row.id);
    const roleData = response.data;
    Object.assign(form, roleData);
    await getMenuList();
    if (roleData.menuIds && Array.isArray(roleData.menuIds)) {
      const assignedMenuIds = roleData.menuIds.map(id => String(id));
      
      const setCheckedStatus = (menu) => {
        menu.checked = assignedMenuIds.includes(menu.id);
        menu.indeterminate = false;
        if (menu.children) {
          menu.children.forEach((child) => {
            setCheckedStatus(child);
          });
        }
      };

      permissionGroups.value.forEach((group) => {
        setCheckedStatus(group);
      });

      permissionGroups.value.forEach((group) => {
        if (group.children && group.children.length > 0) {
          updateParentStatus(group, group.children);
          group.children.forEach((item) => {
            if (item.children && item.children.length > 0) {
              updateParentStatus(item, item.children);
            }
          });
        }
      });
    }
    permissionDialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取角色信息失败');
    console.error('获取角色信息失败:', error);
  }
};

// 获取角色已分配的菜单权限
const getRoleMenus = async (roleId) => {
  try {
    const response = await roleApi.getRoleMenus(roleId);
    const assignedMenuIds = response.data.map(id => String(id));

    const setCheckedStatus = (menu) => {
      if (assignedMenuIds.includes(menu.id)) {
        menu.checked = true;
      }
      if (menu.children) {
        menu.children.forEach((child) => {
          setCheckedStatus(child);
        });
      }
    };

    permissionGroups.value.forEach((group) => {
      setCheckedStatus(group);
    });
  } catch (error) {
    console.error('获取角色菜单权限失败:', error);
  }
};

// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除该角色吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        await roleApi.delete(id);
        ElMessage.success('删除成功');
        getRoleList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('删除角色失败:', error);
      }
    })
    .catch(() => {});
};

// 处理组选择
const handleGroupCheck = (group) => {
  const setChecked = (menu, checked) => {
    menu.checked = checked;
    menu.indeterminate = false;
    if (menu.children) {
      menu.children.forEach((child) => {
        setChecked(child, checked);
      });
    }
  };

  setChecked(group, group.checked);
};

// 检查子节点的选中状态，返回 { allChecked, someChecked }
const checkChildrenStatus = (menu) => {
  if (!menu.children || menu.children.length === 0) {
    return { allChecked: menu.checked, someChecked: menu.checked };
  }
  
  const results = menu.children.map(child => checkChildrenStatus(child));
  const allChecked = results.every(r => r.allChecked);
  const someChecked = results.some(r => r.allChecked || r.someChecked);
  
  return { allChecked, someChecked };
};

// 更新父节点状态
const updateParentStatus = (parent, children) => {
  const { allChecked, someChecked } = checkChildrenStatus({ children });
  
  if (allChecked) {
    parent.checked = true;
    parent.indeterminate = false;
  } else if (someChecked) {
    parent.checked = false;
    parent.indeterminate = true;
  } else {
    parent.checked = false;
    parent.indeterminate = false;
  }
};

// 处理项选择
const handleItemCheck = (group, item) => {
  if (item.children && item.children.length > 0) {
    const setChecked = (menu, checked) => {
      menu.checked = checked;
      menu.indeterminate = false;
      if (menu.children) {
        menu.children.forEach((child) => {
          setChecked(child, checked);
        });
      }
    };
    setChecked(item, item.checked);
  }
  
  updateParentStatus(group, group.children);
};

// 处理三级菜单选择
const handleSubItemCheck = (item, subItem) => {
  updateParentStatus(item, item.children);
  
  permissionGroups.value.forEach((group) => {
    if (group.children.includes(item)) {
      updateParentStatus(group, group.children);
    }
  });
};

// 提交表单（新增/编辑）
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 构建提交数据
        const submitData = {
          roleCode: form.roleCode,
          roleName: form.roleName,
          roleDesc: form.roleDesc,
          status: form.status,
        };

        // 修改时添加id字段
        if (form.id) {
          submitData.id = form.id;
        }

        await roleApi.createOrUpdate(submitData);
        ElMessage.success(form.id ? '修改成功' : '新增成功');

        dialogVisible.value = false;
        getRoleList();
      } catch (error) {
        ElMessage.error(form.id ? '修改失败' : '新增失败');
        console.error('保存角色失败:', error);
      }
    }
  });
};

// 提交权限分配
const handlePermissionSubmit = async () => {
  try {
    // 收集权限并分配
    const menuIds = [];

    // 递归收集所有选中的菜单ID
    const collectMenuIds = (menu) => {
      if (menu.checked) {
        menuIds.push(menu.id);
      }
      if (menu.children) {
        menu.children.forEach((child) => {
          collectMenuIds(child);
        });
      }
    };

    permissionGroups.value.forEach((group) => {
      collectMenuIds(group);
    });

    await roleApi.assignMenus(form.id, menuIds);
    ElMessage.success('权限分配成功');

    permissionDialogVisible.value = false;
    getRoleList();
  } catch (error) {
    ElMessage.error('权限分配失败');
    console.error('权限分配失败:', error);
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
  getRoleList();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getRoleList();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getRoleList();
  }
});
</script>

<style scoped>
.role-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  gap: 10px;
}

.search-form {
  margin-bottom: 20px;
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

.permission-tree {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  max-height: 300px;
  overflow-y: auto;
}

.permission-group {
  margin-bottom: 12px;
}

.permission-group:last-child {
  margin-bottom: 0;
}

.permission-group-title {
  font-weight: 600;
  padding: 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.permission-items {
  padding-left: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.permission-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 4px 0;
  margin-bottom: 8px;
}

.permission-sub-items {
  padding-left: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 4px;
}

.permission-sub-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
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

.permission-header {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.permission-info {
  display: flex;
  gap: 30px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-label {
  font-weight: 600;
  color: #606266;
}

.info-value {
  color: #303133;
  font-size: 14px;
}
</style>
