<template>
  <div class="dept-container">
    <el-card>
      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">+ 新增部门</el-button>
        <el-button @click="expandAll">展开全部</el-button>
        <el-button @click="collapseAll">收起全部</el-button>
      </div>

      <!-- 部门树 -->
      <div class="dept-tree">
        <!-- 表头：固定列宽，和数据行严格对应 -->
        <div class="dept-tree-header">
          <span class="col-dept-name">部门名称</span>
          <span class="col-manager">负责人</span>
          <span class="col-contact">联系电话</span>
          <span class="col-create-time">创建时间</span>
          <span class="col-action">操作</span>
        </div>
        <div class="dept-tree-content">
          <!-- 使用递归方式渲染部门树 -->
          <template v-for="dept in deptTreeData" :key="dept.id">
            <!-- 部门行 -->
            <div class="dept-tree-row" :class="`dept-level-${dept.level}`">
              <!-- 部门名称列：处理层级缩进、展开图标 -->
              <div class="dept-name col-dept-name">
                <!-- 展开/收起图标 -->
                <span
                  v-if="dept.children && dept.children.length > 0"
                  class="expand-icon"
                  @click="toggleExpand(dept.id)"
                >
                  {{ expandedKeys.includes(dept.id) ? '▼' : '▶' }}
                </span>
                <span v-else class="expand-icon-placeholder"></span>

                <!-- 部门名称 -->
                <span class="dept-text">{{ dept.deptName }}</span>
              </div>

              <!-- 负责人列 -->
              <span class="col-manager">{{ dept.manager || '-' }}</span>

              <!-- 联系电话列 -->
              <span class="col-contact">{{ dept.contact || '-' }}</span>

              <!-- 创建时间列 -->
              <span class="col-create-time">{{
                formatDate(dept.createTime) || '-'
              }}</span>

              <!-- 操作列 -->
              <div class="action-btns col-action">
                <span class="action-link" @click="handleAdd(dept.id)"
                  >新增</span
                >
                <span class="action-link" @click="handleEdit(dept)">编辑</span>
                <span class="action-link danger" @click="handleDelete(dept.id)"
                  >删除</span
                >
              </div>
            </div>

            <!-- 递归渲染子部门 -->
            <div
              v-if="
                dept.children &&
                dept.children.length > 0 &&
                expandedKeys.includes(dept.id)
              "
              class="dept-children"
            >
              <template v-for="child in dept.children" :key="child.id">
                <!-- 子部门行 -->
                <div class="dept-tree-row" :class="`dept-level-${child.level}`">
                  <!-- 部门名称列：处理层级缩进、展开图标 -->
                  <div class="dept-name col-dept-name">
                    <!-- 展开/收起图标 -->
                    <span
                      v-if="child.children && child.children.length > 0"
                      class="expand-icon"
                      @click="toggleExpand(child.id)"
                    >
                      {{ expandedKeys.includes(child.id) ? '▼' : '▶' }}
                    </span>
                    <span v-else class="expand-icon-placeholder"></span>

                    <!-- 部门名称 -->
                    <span class="dept-text">{{ child.deptName }}</span>
                  </div>

                  <!-- 负责人列 -->
                  <span class="col-manager">{{ child.manager || '-' }}</span>

                  <!-- 联系电话列 -->
                  <span class="col-contact">{{ child.contact || '-' }}</span>

                  <!-- 创建时间列 -->
                  <span class="col-create-time">{{
                    formatDate(child.createTime) || '-'
                  }}</span>

                  <!-- 操作列 -->
                  <div class="action-btns col-action">
                    <span class="action-link" @click="handleAdd(child.id)"
                      >新增</span
                    >
                    <span class="action-link" @click="handleEdit(child)"
                      >编辑</span
                    >
                    <span
                      class="action-link danger"
                      @click="handleDelete(child.id)"
                      >删除</span
                    >
                  </div>
                </div>

                <!-- 递归渲染孙子部门 -->
                <div
                  v-if="
                    child.children &&
                    child.children.length > 0 &&
                    expandedKeys.includes(child.id)
                  "
                  class="dept-children"
                >
                  <template
                    v-for="grandchild in child.children"
                    :key="grandchild.id"
                  >
                    <!-- 孙子部门行 -->
                    <div
                      class="dept-tree-row"
                      :class="`dept-level-${grandchild.level}`"
                    >
                      <!-- 部门名称列：处理层级缩进、展开图标 -->
                      <div class="dept-name col-dept-name">
                        <!-- 展开/收起图标 -->
                        <span
                          v-if="
                            grandchild.children &&
                            grandchild.children.length > 0
                          "
                          class="expand-icon"
                          @click="toggleExpand(grandchild.id)"
                        >
                          {{ expandedKeys.includes(grandchild.id) ? '▼' : '▶' }}
                        </span>
                        <span v-else class="expand-icon-placeholder"></span>

                        <!-- 部门名称 -->
                        <span class="dept-text">{{ grandchild.deptName }}</span>
                      </div>

                      <!-- 负责人列 -->
                      <span class="col-manager">{{
                        grandchild.manager || '-'
                      }}</span>

                      <!-- 联系电话列 -->
                      <span class="col-contact">{{
                        grandchild.contact || '-'
                      }}</span>

                      <!-- 创建时间列 -->
                      <span class="col-create-time">{{
                        formatDate(grandchild.createTime) || '-'
                      }}</span>

                      <!-- 操作列 -->
                      <div class="action-btns col-action">
                        <span
                          class="action-link"
                          @click="handleAdd(grandchild.id)"
                          >新增</span
                        >
                        <span
                          class="action-link"
                          @click="handleEdit(grandchild)"
                          >编辑</span
                        >
                        <span
                          class="action-link danger"
                          @click="handleDelete(grandchild.id)"
                          >删除</span
                        >
                      </div>
                    </div>
                  </template>
                </div>
              </template>
            </div>
          </template>
        </div>
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="部门名称" prop="deptName">
          <el-input
            v-model="form.deptName"
            placeholder="请输入部门名称"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="负责人" prop="manager">
          <el-input
            v-model="form.manager"
            placeholder="请输入负责人"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="联系电话" prop="contact">
          <el-input
            v-model="form.contact"
            placeholder="请输入联系电话"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="父部门" prop="parentId">
          <el-cascader
            v-model="form.parentId"
            :options="deptOptions"
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
            placeholder="请选择父部门"
            style="width: 100%"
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { deptApi } from '@/api/system';
import { formatDate } from '@/utils/date';
import { useApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 展开的节点
const expandedKeys = ref([]);

// 部门树数据
const deptTreeData = ref([]);

// 部门级联选择器选项
const deptOptions = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增部门');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  deptName: '',
  manager: '',
  contact: '',
  parentId: 0,
});

// 表单验证规则
const rules = {
  deptName: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  manager: [{ required: false, message: '请输入负责人', trigger: 'blur' }],
  contact: [{ required: false, message: '请输入联系电话', trigger: 'blur' }],
  parentId: [{ required: true, message: '请选择父部门', trigger: 'change' }],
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
    if (!dept.parentId || dept.parentId === '0' || dept.parentId === 'null') {
      // 根部门：parentId 为空、null 或 '0'
      rootDepts.push(dept);
    } else {
      // 子部门，添加到父部门的children中
      const parentDept = deptMap.get(dept.parentId);
      if (parentDept) {
        parentDept.children.push(dept);
      }
    }
  });

  // 为每个部门添加level属性
  const addLevel = (depts, level = 1) => {
    depts.forEach((dept) => {
      dept.level = level;
      if (dept.children && dept.children.length > 0) {
        addLevel(dept.children, level + 1);
      }
    });
  };

  addLevel(rootDepts);

  return rootDepts;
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

      // 展开所有节点
      expandAll();
    } else {
      ElMessage.error('获取部门列表失败');
    }
  } catch (error) {
    ElMessage.error('获取部门列表失败');
    console.error('获取部门列表失败:', error);
  }
};

// 构建部门选项
const buildDeptOptions = () => {
  // 递归方式构建部门选项，确保正确处理层级结构
  const process = (list) => {
    return list.map((item) => {
      const newItem = { ...item, label: item.deptName, value: item.id };
      if (item.children && item.children.length > 0) {
        newItem.children = process(item.children);
      }
      return newItem;
    });
  };

  deptOptions.value = [
    { id: 0, deptName: '根部门', children: process(deptTreeData.value) },
  ];
};

// 新增
const handleAdd = (parentId = 0) => {
  dialogTitle.value = '新增部门';
  Object.keys(form).forEach((key) => {
    form[key] = key === 'parentId' ? parentId : '';
  });
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑部门';
  try {
    const response = await deptApi.getById(row.id);
    if (response.code === 200) {
      form.id = response.data.id;
      form.deptName = response.data.deptName;
      form.manager = response.data.manager;
      form.contact = response.data.contact;
      form.parentId = response.data.parentId;
      dialogVisible.value = true;
    } else {
      ElMessage.error('获取部门信息失败');
    }
  } catch (error) {
    ElMessage.error('获取部门信息失败');
    console.error('获取部门信息失败:', error);
  }
};

// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除该部门吗？删除后子部门也会被删除', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const response = await deptApi.delete(id);
        if (response.code === 200) {
          ElMessage.success('删除成功');
          getDeptList();
        } else {
          ElMessage.error('删除失败');
        }
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('删除部门失败:', error);
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 处理parentId，确保是数值而不是数组
        if (Array.isArray(form.parentId)) {
          form.parentId = form.parentId[form.parentId.length - 1];
        }

        // 构建提交数据
        const submitData = {
          deptName: form.deptName,
          manager: form.manager,
          contact: form.contact,
          parentId: form.parentId,
        };

        // 修改时添加id字段
        if (form.id) {
          submitData.id = form.id;
        }

        const response = await deptApi.createOrUpdate(submitData);
        if (response.code === 200) {
          ElMessage.success(form.id ? '修改成功' : '新增成功');
          dialogVisible.value = false;
          getDeptList();
        } else {
          ElMessage.error(form.id ? '修改失败' : '新增失败');
        }
      } catch (error) {
        ElMessage.error(form.id ? '修改失败' : '新增失败');
        console.error('保存部门失败:', error);
      }
    }
  });
};

// 展开全部
const expandAll = () => {
  const getParentKeys = (list) => {
    let keys = [];
    list.forEach((item) => {
      if (item.children && item.children.length > 0) {
        keys.push(item.id);
        keys = keys.concat(getParentKeys(item.children));
      }
    });
    return keys;
  };
  const keys = getParentKeys(deptTreeData.value);
  expandedKeys.value = keys;
};

// 收起全部
const collapseAll = () => {
  expandedKeys.value = [];
};

// 切换展开状态
const toggleExpand = (deptId) => {
  const index = expandedKeys.value.indexOf(deptId);
  if (index > -1) {
    expandedKeys.value.splice(index, 1);
  } else {
    expandedKeys.value.push(deptId);
  }
};

onMounted(() => {
  if (requireLogin()) {
    getDeptList();
  }
});
</script>

<style scoped>
.dept-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

/* 部门树容器 */
.dept-tree {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

/* 表头：固定列宽，和数据行1:1对应 */
.dept-tree-header {
  display: grid;
  grid-template-columns: 2fr 120px 150px 180px 150px;
  gap: 16px;
  padding: 12px 16px;
  background-color: #fafafa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 600;
  min-height: 48px;
  align-items: center;
  box-sizing: border-box;
}

/* 表头列文本对齐 */
.dept-tree-header .col-dept-name {
  text-align: left;
  grid-column: 1;
}

.dept-tree-header .col-manager {
  text-align: left;
  grid-column: 2;
  color: #606266;
}

.dept-tree-header .col-contact {
  text-align: left;
  grid-column: 3;
  color: #606266;
}

.dept-tree-header .col-create-time {
  text-align: left;
  grid-column: 4;
  color: #606266;
}

.dept-tree-header .col-action {
  text-align: left;
  grid-column: 5;
}

/* 数据行容器 */
.dept-tree-content {
  max-height: 600px;
  overflow-y: auto;
  padding: 0 16px;
}

/* 数据行：和表头完全一致的grid布局 */
.dept-tree-row {
  display: grid;
  grid-template-columns: 2fr 120px 150px 180px 150px;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  min-height: 48px;
  box-sizing: border-box;
  transition: background-color 0.2s;
}

/* 部门子项缩进 */
.dept-children {
  margin-left: 24px;
}

.dept-tree-row:hover {
  background-color: #f5f7fa;
}

/* 部门名称列：处理层级缩进 */
.dept-name {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 展开/收起图标 */
.expand-icon {
  width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  cursor: pointer;
  color: #606266;
  flex-shrink: 0;
}

.expand-icon-placeholder {
  width: 16px;
  flex-shrink: 0;
}

/* 部门文本：根据层级自动缩进 */
.dept-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 层级样式：通过dept-level类控制缩进，完全对齐 */
.dept-level-1 .dept-text {
  padding-left: 0;
} /* 1级 */
.dept-level-2 .dept-text {
  padding-left: 24px;
} /* 2级 */
.dept-level-3 .dept-text {
  padding-left: 48px;
} /* 3级 */

/* 列宽类：和表头严格对应 */
.col-dept-name {
  grid-column: 1;
}
.col-manager {
  grid-column: 2;
  color: #606266;
}
.col-contact {
  grid-column: 3;
  color: #606266;
}
.col-create-time {
  grid-column: 4;
  color: #606266;
}
.col-action {
  grid-column: 5;
}

/* 操作按钮 */
.action-btns {
  display: flex;
  gap: 15px;
  flex-shrink: 0;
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

/* 层级样式区分 */
.dept-level-1 .dept-name {
  font-weight: 600;
  padding-left: 0;
}

.dept-level-2 .dept-name {
  padding-left: 30px;
}

.dept-level-3 .dept-name {
  padding-left: 60px;
  color: #606266;
}
</style>
