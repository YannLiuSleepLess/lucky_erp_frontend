<template>
  <div class="menu-container">
    <el-card>
      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">+ 新增菜单</el-button>
        <el-button @click="expandAll">展开全部</el-button>
        <el-button @click="collapseAll">收起全部</el-button>
      </div>

      <!-- 菜单树 -->
      <div class="menu-tree">
        <!-- 表头：固定列宽，和数据行严格对应 -->
        <div class="menu-tree-header">
          <span class="col-menu-name">菜单名称</span>
          <span class="col-menu-type">菜单类型</span>
          <span class="col-path">路由路径</span>
          <span class="col-permission">权限标识</span>
          <span class="col-sort">排序</span>
          <span class="col-action">操作</span>
        </div>
        <div class="menu-tree-content">
          <!-- 使用递归函数渲染菜单树 -->
          <template v-for="menu in menuTreeData" :key="menu.id">
            <!-- 菜单行 -->
            <div class="menu-tree-row" :class="`menu-level-${menu.level}`">
              <!-- 菜单名称列：处理层级缩进、展开图标、菜单图标 -->
              <div class="menu-name col-menu-name">
                <!-- 展开/收起图标：仅目录/菜单显示，按钮隐藏 -->
                <span
                  v-if="menu.children && menu.children.length > 0"
                  class="expand-icon"
                  @click="toggleExpand(menu.id)"
                >
                  {{ expandedKeys.includes(menu.id) ? '▼' : '▶' }}
                </span>
                <span v-else class="expand-icon-placeholder"></span>

                <!-- 菜单图标：仅1/2级显示，3级占位 -->
                <span class="menu-icon" v-if="menu.level <= 2">{{
                  menu.icon
                }}</span>
                <span class="menu-icon-placeholder" v-else></span>

                <!-- 菜单名称 -->
                <span class="menu-text">{{ menu.menuName }}</span>
              </div>

              <!-- 菜单类型列 -->
              <span class="col-menu-type">{{
                getMenuTypeText(menu.menuType)
              }}</span>

              <!-- 路由路径列 -->
              <span class="col-path">{{ menu.path || '-' }}</span>

              <!-- 权限标识列 -->
              <span class="col-permission">{{
                menu.permissionFlag || '-'
              }}</span>

              <!-- 排序列 -->
              <span class="col-sort">{{ menu.sort }}</span>

              <!-- 操作列 -->
              <div class="action-btns col-action">
                <span
                  v-if="menu.menuType !== 3"
                  class="action-link"
                  @click="handleAdd(menu.id)"
                  >新增</span
                >
                <span class="action-link" @click="handleEdit(menu)">编辑</span>
                <span class="action-link danger" @click="handleDelete(menu.id)"
                  >删除</span
                >
              </div>
            </div>

            <!-- 递归渲染子菜单 -->
            <div
              v-if="
                menu.children &&
                menu.children.length > 0 &&
                expandedKeys.includes(menu.id)
              "
              class="menu-children"
            >
              <template v-for="child in menu.children" :key="child.id">
                <!-- 子菜单行 -->
                <div class="menu-tree-row" :class="`menu-level-${child.level}`">
                  <!-- 菜单名称列：处理层级缩进、展开图标、菜单图标 -->
                  <div class="menu-name col-menu-name">
                    <!-- 展开/收起图标：仅目录/菜单显示，按钮隐藏 -->
                    <span
                      v-if="child.children && child.children.length > 0"
                      class="expand-icon"
                      @click="toggleExpand(child.id)"
                    >
                      {{ expandedKeys.includes(child.id) ? '▼' : '▶' }}
                    </span>
                    <span v-else class="expand-icon-placeholder"></span>

                    <!-- 菜单图标：仅1/2级显示，3级占位 -->
                    <span class="menu-icon" v-if="child.level <= 2">{{
                      child.icon
                    }}</span>
                    <span class="menu-icon-placeholder" v-else></span>

                    <!-- 菜单名称 -->
                    <span class="menu-text">{{ child.menuName }}</span>
                  </div>

                  <!-- 菜单类型列 -->
                  <span class="col-menu-type">{{
                    getMenuTypeText(child.menuType)
                  }}</span>

                  <!-- 路由路径列 -->
                  <span class="col-path">{{ child.path || '-' }}</span>

                  <!-- 权限标识列 -->
                  <span class="col-permission">{{
                    child.permissionFlag || '-'
                  }}</span>

                  <!-- 排序列 -->
                  <span class="col-sort">{{ child.sort }}</span>

                  <!-- 操作列 -->
                  <div class="action-btns col-action">
                    <span
                      v-if="child.menuType !== 3"
                      class="action-link"
                      @click="handleAdd(child.id)"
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

                <!-- 递归渲染孙子菜单 -->
                <div
                  v-if="
                    child.children &&
                    child.children.length > 0 &&
                    expandedKeys.includes(child.id)
                  "
                  class="menu-children"
                >
                  <template
                    v-for="grandchild in child.children"
                    :key="grandchild.id"
                  >
                    <!-- 孙子菜单行 -->
                    <div
                      class="menu-tree-row"
                      :class="`menu-level-${grandchild.level}`"
                    >
                      <!-- 菜单名称列：处理层级缩进、展开图标、菜单图标 -->
                      <div class="menu-name col-menu-name">
                        <!-- 展开/收起图标：仅目录/菜单显示，按钮隐藏 -->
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

                        <!-- 菜单图标：仅1/2级显示，3级占位 -->
                        <span class="menu-icon" v-if="grandchild.level <= 2">{{
                          grandchild.icon
                        }}</span>
                        <span class="menu-icon-placeholder" v-else></span>

                        <!-- 菜单名称 -->
                        <span class="menu-text">{{ grandchild.menuName }}</span>
                      </div>

                      <!-- 菜单类型列 -->
                      <span class="col-menu-type">{{
                        getMenuTypeText(grandchild.menuType)
                      }}</span>

                      <!-- 路由路径列 -->
                      <span class="col-path">{{ grandchild.path || '-' }}</span>

                      <!-- 权限标识列 -->
                      <span class="col-permission">{{
                        grandchild.permissionFlag || '-'
                      }}</span>

                      <!-- 排序列 -->
                      <span class="col-sort">{{ grandchild.sort }}</span>

                      <!-- 操作列 -->
                      <div class="action-btns col-action">
                        <span
                          v-if="grandchild.menuType !== 3"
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

    <!-- 新增/编辑对话框（原逻辑不变，仅优化样式） -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="上级菜单" prop="parentId">
          <el-cascader
            v-model="form.parentId"
            :options="menuOptions"
            :props="{
              value: 'id',
              label: 'menuName',
              children: 'children',
              checkStrictly: true,
            }"
            placeholder="请选择上级菜单"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="form.menuName" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="菜单类型">
          <el-select v-model="form.menuType" style="width: 120px">
            <el-option label="目录" :value="0" />
            <el-option label="菜单" :value="1" />
            <el-option label="按钮" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="权限标识">
          <el-input
            v-model="form.permissionFlag"
            placeholder="请输入权限标识（如：system:user:list）"
          />
        </el-form-item>
        <el-form-item label="菜单图标">
          <div class="icon-selector">
            <div class="current-icon" v-if="form.icon">
              {{ form.icon }}
            </div>
            <div class="current-icon empty" v-else>无</div>
            <el-button type="primary" size="small" @click="openIconDialog"
              >选择图标</el-button
            >
          </div>
        </el-form-item>
        <el-form-item label="路由路径">
          <el-input
            v-model="form.path"
            placeholder="请输入路由路径（如：/auth/user）"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input v-model="form.sort" type="number" style="width: 100px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 图标选择对话框 -->
    <el-dialog v-model="iconDialogVisible" title="选择图标" width="400px">
      <div class="icon-list">
        <div class="icon-item" @click="selectIcon('')">无</div>
        <div
          v-for="icon in iconList"
          :key="icon"
          class="icon-item"
          @click="selectIcon(icon)"
        >
          {{ icon }}
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="iconDialogVisible = false">取消</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, defineComponent, h } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { menuApi } from '@/api/system';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';

// 认证检查
const { requireLogin } = useAuth();

// 展开的节点
const expandedKeys = ref([]);

// 菜单树数据
const menuTreeData = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增菜单');
const formRef = ref(null);

// 图标列表
const iconList = [
  '📊',
  '📋',
  '📁',
  '⚙️',
  '👤',
  '🔒',
  '📈',
  '📉',
  '📅',
  '📎',
  '📄',
  '📑',
  '📝',
  '💾',
  '🔍',
  '🚀',
  '🌟',
  '💡',
  '🎯',
  '🎨',
];

// 图标选择对话框
const iconDialogVisible = ref(false);

// 表单数据
const form = reactive({
  id: '',
  menuName: '',
  menuType: 0,
  permissionFlag: '',
  path: '',
  icon: '',
  sort: 1,
  parentId: 0,
});

// 表单验证规则
const rules = {
  menuName: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  parentId: [{ required: true, message: '请选择上级菜单', trigger: 'change' }],
};

// 获取菜单类型文本
const getMenuTypeText = (type) => {
  const typeMap = {
    0: '目录',
    1: '菜单',
    2: '按钮',
  };
  return typeMap[type] || '-'; // 为null或undefined提供默认值
};

// 构建菜单树结构
const buildMenuTree = (menus) => {
  // 创建菜单映射，方便通过ID查找菜单
  const menuMap = new Map();
  menus.forEach((menu) => {
    const menuId = String(menu.id);
    const menuParentId = String(menu.parentId);
    menuMap.set(menuId, {
      ...menu,
      id: menuId,
      parentId: menuParentId,
      children: [],
    });
  });

  // 构建树结构
  const rootMenus = [];
  menuMap.forEach((menu) => {
    if (menu.parentId === '0') {
      // 根菜单
      rootMenus.push(menu);
    } else {
      // 子菜单，添加到父菜单的children中
      const parentMenu = menuMap.get(menu.parentId);
      if (parentMenu) {
        parentMenu.children.push(menu);
      }
    }
  });

  // 为每个菜单添加level属性
  const addLevel = (menus, level = 1) => {
    menus.forEach((menu) => {
      menu.level = level;
      if (menu.children && menu.children.length > 0) {
        addLevel(menu.children, level + 1);
      }
    });
  };

  addLevel(rootMenus);

  return rootMenus;
};

// API调用
const { loading: listLoading, execute: getMenuList } = useApi(async () => {
  try {
    const response = await menuApi.getAll();
    if (response && response.data) {
      const menus = response.data;

      menuTreeData.value = buildMenuTree(menus);

      // 构建菜单选项
      buildMenuOptions();

      // 展开所有节点
      expandAll();
    }
    return response;
  } catch (error) {
    ElMessage.error('获取菜单列表失败');
    console.error('获取菜单列表失败:', error);
  }
});

// 上级菜单级联选择器选项
const menuOptions = ref([]);

// 构建菜单选项
const buildMenuOptions = () => {
  // 递归方式构建菜单选项，确保正确处理层级结构
  const process = (list) => {
    return list.map((item) => {
      const newItem = { ...item, label: item.menuName, value: item.id };
      if (item.children && item.children.length > 0) {
        newItem.children = process(item.children);
      }
      return newItem;
    });
  };

  menuOptions.value = [
    { id: 0, menuName: '主类目', children: process(menuTreeData.value) },
  ];
};

// 新增
const handleAdd = (parentId = 0) => {
  dialogTitle.value = '新增菜单';
  Object.keys(form).forEach((key) => {
    form[key] =
      key === 'parentId'
        ? parentId
        : key === 'sort'
          ? 1
          : key === 'menuType'
            ? 0
            : '';
  });
  dialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑菜单';
  try {
    const response = await menuApi.getById(row.id);
    Object.assign(form, response.data);
    dialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取菜单信息失败');
    console.error('获取菜单信息失败:', error);
  }
};

// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除该菜单吗？删除后子菜单也会被删除', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        await menuApi.delete(id);
        ElMessage.success('删除成功');
        getMenuList();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('删除菜单失败:', error);
      }
    })
    .catch(() => {});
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
          menuName: form.menuName,
          menuType: form.menuType,
          permissionFlag: form.permissionFlag,
          path: form.path,
          icon: form.icon,
          sort: form.sort,
          parentId: form.parentId,
        };

        // 修改时添加id字段
        if (form.id) {
          submitData.id = form.id;
        }

        await menuApi.createOrUpdate(submitData);
        ElMessage.success(form.id ? '修改成功' : '新增成功');
        dialogVisible.value = false;
        getMenuList();
      } catch (error) {
        ElMessage.error(form.id ? '修改失败' : '新增失败');
        console.error('保存菜单失败:', error);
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
  const keys = getParentKeys(menuTreeData.value);
  console.log('展开的节点ID:', keys);
  expandedKeys.value = keys;
};

// 收起全部
const collapseAll = () => {
  expandedKeys.value = [];
};

// 节点展开
const handleNodeExpand = (node) => {
  console.log('展开节点:', node);
};

// 节点收起
const handleNodeCollapse = (node) => {
  console.log('收起节点:', node);
};

// 切换展开状态
const toggleExpand = (menuId) => {
  const index = expandedKeys.value.indexOf(menuId);
  if (index > -1) {
    expandedKeys.value.splice(index, 1);
  } else {
    expandedKeys.value.push(menuId);
  }
};

// 打开图标选择对话框
const openIconDialog = () => {
  iconDialogVisible.value = true;
};

// 选择图标
const selectIcon = (icon) => {
  form.icon = icon;
  iconDialogVisible.value = false;
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getMenuList();
  }
});
</script>

<style scoped>
.menu-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  gap: 10px;
}

/* 菜单树容器 */
.menu-tree {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

/* 表头：固定列宽，和数据行1:1对应 */
.menu-tree-header {
  display: grid;
  /* 严格对应数据行列宽，保证对齐 - 移除状态列 */
  grid-template-columns: 2fr 100px 1fr 1fr 80px 120px;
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
.menu-tree-header .col-menu-name {
  text-align: left;
  grid-column: 1;
}

.menu-tree-header .col-menu-type {
  text-align: left;
  grid-column: 2;
  color: #606266;
}

.menu-tree-header .col-path {
  text-align: left;
  grid-column: 3;
  color: #606266;
}

.menu-tree-header .col-permission {
  text-align: left;
  grid-column: 4;
  color: #606266;
}

.menu-tree-header .col-sort {
  text-align: left;
  grid-column: 5;
  color: #606266;
}

.menu-tree-header .col-action {
  text-align: left;
  grid-column: 6;
}

/* 数据行容器 */
.menu-tree-content {
  max-height: 600px;
  overflow-y: auto;
  padding: 0 16px;
}

/* 数据行：和表头完全一致的grid布局 */
.menu-tree-row {
  display: grid;
  grid-template-columns: 2fr 100px 1fr 1fr 80px 120px;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  min-height: 48px;
  box-sizing: border-box;
  transition: background-color 0.2s;
}

/* 菜单子项缩进 */
.menu-children {
  margin-left: 24px;
}

.menu-tree-row:hover {
  background-color: #f5f7fa;
}

/* 菜单名称列：处理层级缩进 */
.menu-name {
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

/* 菜单图标 */
.menu-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.menu-icon-placeholder {
  width: 16px;
  flex-shrink: 0;
}

/* 菜单文本：根据层级自动缩进 */
.menu-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 层级样式：通过menu-level类控制缩进，完全对齐 */
.menu-level-1 .menu-text {
  padding-left: 0;
} /* 1级 */
.menu-level-2 .menu-text {
  padding-left: 24px;
} /* 2级 */
.menu-level-3 .menu-text {
  padding-left: 48px;
} /* 3级 */

/* 列宽类：和表头严格对应 */
.col-menu-name {
  grid-column: 1;
}
.col-menu-type {
  grid-column: 2;
  color: #606266;
}
.col-path {
  grid-column: 3;
  color: #606266;
}
.col-permission {
  grid-column: 4;
  color: #606266;
}
.col-sort {
  grid-column: 5;
  color: #606266;
}
.col-action {
  grid-column: 6;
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

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

/* 图标选择器 */
.icon-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.current-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 20px;
  background-color: #f5f7fa;
}

.current-icon.empty {
  color: #909399;
  font-size: 14px;
}

/* 图标列表 */
.icon-list {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 15px;
  padding: 20px 0;
}

.icon-item {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.2s;
}

.icon-item:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
  transform: scale(1.1);
}

/* 菜单树行布局 */
.menu-tree-row {
  display: grid;
  grid-template-columns: 2fr 100px 1fr 1fr 80px 120px;
  gap: 16px;
  padding: 12px 16px;
  align-items: center;
  width: 100%;
}

/* 层级样式区分 */
.menu-level-1 .menu-name {
  font-weight: 600;
  padding-left: 0;
}

.menu-level-2 .menu-name {
  padding-left: 30px;
}

.menu-level-3 .menu-name {
  padding-left: 60px;
  color: #606266;
}

/* 彻底覆盖el-tree默认样式，消除干扰 */
:deep(.el-tree-node__content) {
  height: auto !important;
  min-height: 48px !important;
  padding: 0 !important;
  background: transparent !important;
  width: 100% !important;
}

:deep(.el-tree-node) {
  border-bottom: 1px solid #f0f0f0;
  width: 100% !important;
}

:deep(.el-tree-node:last-child) {
  border-bottom: none;
}

:deep(.el-tree-node__expand-icon) {
  display: none !important; /* 隐藏默认展开图标，用自定义的 */
}

:deep(.el-tree) {
  --el-tree-node-height: 48px;
  width: 100% !important;
}

:deep(.el-tree-node__children) {
  padding-left: 0 !important;
}
</style>
