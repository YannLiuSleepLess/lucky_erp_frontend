<template>
  <div class="layout">
    <!-- 侧边栏 -->
    <Sidebar :collapsed="collapsed" @toggle-collapse="handleToggleCollapse" />

    <!-- 主内容区 -->
    <div class="main-content" :class="{ collapsed: collapsed }">
      <!-- 顶部导航栏 -->
      <Header :collapsed="collapsed" @toggle-collapse="handleToggleCollapse" />

      <!-- 面包屑 -->
      <Breadcrumb />

      <!-- 内容区 -->
      <div class="content">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Sidebar from './Sidebar.vue';
import Header from './Header.vue';
import Breadcrumb from './Breadcrumb.vue';

// 侧边栏折叠状态
const collapsed = ref(false);

// 处理侧边栏折叠/展开
const handleToggleCollapse = () => {
  collapsed.value = !collapsed.value;
};
</script>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  transition: all 0.3s;
}

.main-content.collapsed {
  margin-left: 64px;
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>
