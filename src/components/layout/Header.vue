<template>
  <div class="header">
    <!-- 左侧菜单按钮 -->
    <div class="header-left">
      <el-button type="text" class="menu-toggle" @click="handleToggleCollapse">
        <el-icon v-if="!collapsed"><i-ep-menu /></el-icon>
        <el-icon v-else><i-ep-menu /></el-icon>
      </el-button>
    </div>

    <!-- 右侧操作区 -->
    <div class="header-right">
      <!-- 搜索 -->
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索"
          prefix-icon="i-ep-search"
          size="small"
          class="search-input"
        />
      </div>

      <!-- 通知 -->
      <el-dropdown>
        <el-button type="text" class="header-btn">
          <el-icon><i-ep-bell /></el-icon>
          <span class="badge" v-if="notificationCount > 0">{{
            notificationCount
          }}</span>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>通知1</el-dropdown-item>
            <el-dropdown-item>通知2</el-dropdown-item>
            <el-dropdown-item>通知3</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <!-- 用户信息 -->
      <el-dropdown>
        <el-button type="text" class="header-btn user-btn">
          <span class="user-avatar">{{ userInitial }}</span>
          <span class="user-name">{{ userName }}</span>
          <el-icon class="el-icon--right"><i-ep-arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>个人中心</el-dropdown-item>
            <el-dropdown-item>设置</el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout"
              >退出登录</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../stores/userStore';

// 定义属性
const props = defineProps({
  // 侧边栏折叠状态
  collapsed: {
    type: Boolean,
    default: false,
  },
});

// 定义事件
const emit = defineEmits(['toggle-collapse']);

// 路由
const router = useRouter();

// 用户状态
const userStore = useUserStore();

// 搜索查询
const searchQuery = ref('');

// 通知数量
const notificationCount = ref(3);

// 用户名
const userName = computed(() => {
  return userStore.userInfo?.name || '用户';
});

// 用户头像初始化
const userInitial = computed(() => {
  if (userStore.userInfo?.name) {
    return userStore.userInfo.name.charAt(0).toUpperCase();
  }
  return 'U';
});

// 处理侧边栏折叠/展开
const handleToggleCollapse = () => {
  emit('toggle-collapse');
};

// 处理退出登录
const handleLogout = () => {
  userStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.menu-toggle {
  font-size: 18px;
  margin-right: 20px;
  color: #606266;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.search-box {
  position: relative;
}

.search-input {
  width: 200px;
}

.header-btn {
  font-size: 18px;
  color: #606266;
  position: relative;
}

.badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  font-size: 12px;
  background-color: #f56c6c;
  color: #fff;
  border-radius: 9px;
  text-align: center;
  padding: 0 5px;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #1890ff;
  color: #fff;
  text-align: center;
  line-height: 32px;
  font-size: 14px;
  font-weight: 500;
}

.user-name {
  font-size: 14px;
  color: #303133;
}
</style>
