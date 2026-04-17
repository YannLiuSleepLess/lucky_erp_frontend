<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-card-title">今日销售额</div>
        <div class="stat-card-value">¥128,560</div>
        <div class="stat-card-footer">
          较昨日 <span class="up">↑ 12.5%</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-card-title">今日采购额</div>
        <div class="stat-card-value">¥86,320</div>
        <div class="stat-card-footer">
          较昨日 <span class="down">↓ 3.2%</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-card-title">待处理订单</div>
        <div class="stat-card-value">23</div>
        <div class="stat-card-footer">采购订单 8 | 销售订单 15</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-title">库存预警</div>
        <div class="stat-card-value">12</div>
        <div class="stat-card-footer">
          <span class="down">需要及时处理</span>
        </div>
      </div>
    </div>

    <!-- 快捷操作 -->
    <div class="quick-actions">
      <div class="quick-action" @click="navigateTo('/purchase/order')">
        <div class="quick-action-icon blue">📥</div>
        <div class="quick-action-content">
          <h4>新建采购订单</h4>
          <p>快速创建采购订单</p>
        </div>
      </div>
      <div class="quick-action" @click="navigateTo('/sale/order')">
        <div class="quick-action-icon green">📤</div>
        <div class="quick-action-content">
          <h4>新建销售订单</h4>
          <p>快速创建销售订单</p>
        </div>
      </div>
      <div class="quick-action" @click="navigateTo('/inventory/transfer')">
        <div class="quick-action-icon orange">🔄</div>
        <div class="quick-action-content">
          <h4>库存调拨</h4>
          <p>仓库间库存调拨</p>
        </div>
      </div>
      <div class="quick-action" @click="navigateTo('/inventory/check')">
        <div class="quick-action-icon purple">📋</div>
        <div class="quick-action-content">
          <h4>库存盘点</h4>
          <p>库存盘点作业</p>
        </div>
      </div>
    </div>

    <!-- 销售趋势和待办事项 -->
    <div class="dashboard-row">
      <el-card class="card">
        <template #header>
          <div class="card-header">
            <span class="card-title">销售趋势</span>
            <div class="tabs">
              <div class="tab-item active">本周</div>
              <div class="tab-item">本月</div>
              <div class="tab-item">本年</div>
            </div>
          </div>
        </template>
        <div class="chart-placeholder">
          <div class="bars">
            <div class="bar" style="height: 60%"></div>
            <div class="bar" style="height: 80%"></div>
            <div class="bar" style="height: 45%"></div>
            <div class="bar" style="height: 90%"></div>
            <div class="bar" style="height: 70%"></div>
            <div class="bar" style="height: 85%"></div>
            <div class="bar" style="height: 95%"></div>
          </div>
          <div class="chart-labels">
            <span>周一</span>
            <span>周二</span>
            <span>周三</span>
            <span>周四</span>
            <span>周五</span>
            <span>周六</span>
            <span>周日</span>
          </div>
        </div>
      </el-card>

      <el-card class="card">
        <template #header>
          <div class="card-header">
            <span class="card-title">待办事项</span>
            <span class="action-link">查看全部</span>
          </div>
        </template>
        <div class="todo-list">
          <div class="todo-item">
            <div class="todo-icon red">!</div>
            <div class="todo-content">
              <div class="todo-title">采购订单 PO20240401001 待审核</div>
              <div class="todo-desc">供应商：华东供应商A</div>
            </div>
            <div class="todo-time">10分钟前</div>
          </div>
          <div class="todo-item">
            <div class="todo-icon orange">📦</div>
            <div class="todo-content">
              <div class="todo-title">销售订单 SO20240401001 待发货</div>
              <div class="todo-desc">客户：华南客户B</div>
            </div>
            <div class="todo-time">30分钟前</div>
          </div>
          <div class="todo-item">
            <div class="todo-icon blue">💰</div>
            <div class="todo-content">
              <div class="todo-title">应收账款逾期提醒</div>
              <div class="todo-desc">客户：华北客户C 逾期金额：¥58,000</div>
            </div>
            <div class="todo-time">1小时前</div>
          </div>
          <div class="todo-item">
            <div class="todo-icon green">📊</div>
            <div class="todo-content">
              <div class="todo-title">库存盘点任务待完成</div>
              <div class="todo-desc">仓库：主仓库 盘点单号：PD20240401001</div>
            </div>
            <div class="todo-time">2小时前</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 销售排行和系统公告 -->
    <div class="dashboard-row">
      <el-card class="card">
        <template #header>
          <div class="card-header">
            <span class="card-title">销售排行</span>
            <el-select style="width: 120px; height: 32px">
              <el-option label="本月" value="month"></el-option>
              <el-option label="本季度" value="quarter"></el-option>
              <el-option label="本年" value="year"></el-option>
            </el-select>
          </div>
        </template>
        <div class="rank-list">
          <div class="rank-item">
            <span class="rank-num top1">1</span>
            <span class="rank-name">华为Mate 60 Pro</span>
            <span class="rank-value">¥358,600</span>
          </div>
          <div class="rank-item">
            <span class="rank-num top2">2</span>
            <span class="rank-name">iPhone 15 Pro Max</span>
            <span class="rank-value">¥286,400</span>
          </div>
          <div class="rank-item">
            <span class="rank-num top3">3</span>
            <span class="rank-name">小米14 Ultra</span>
            <span class="rank-value">¥198,500</span>
          </div>
          <div class="rank-item">
            <span class="rank-num">4</span>
            <span class="rank-name">OPPO Find X7</span>
            <span class="rank-value">¥156,800</span>
          </div>
          <div class="rank-item">
            <span class="rank-num">5</span>
            <span class="rank-name">vivo X100 Pro</span>
            <span class="rank-value">¥142,300</span>
          </div>
        </div>
      </el-card>

      <el-card class="card">
        <template #header>
          <div class="card-header">
            <span class="card-title">系统公告</span>
            <span class="action-link">更多</span>
          </div>
        </template>
        <div class="notice-list">
          <div class="notice-item">
            <span class="notice-dot"></span>
            <div class="notice-content">
              <div class="notice-title">
                系统升级通知：4月15日凌晨进行系统维护
              </div>
              <div class="notice-time">2024-04-10 10:30</div>
            </div>
          </div>
          <div class="notice-item">
            <span class="notice-dot"></span>
            <div class="notice-content">
              <div class="notice-title">新功能上线：支持批量导入商品数据</div>
              <div class="notice-time">2024-04-08 14:20</div>
            </div>
          </div>
          <div class="notice-item">
            <span class="notice-dot"></span>
            <div class="notice-content">
              <div class="notice-title">关于调整采购审批流程的通知</div>
              <div class="notice-time">2024-04-05 09:15</div>
            </div>
          </div>
          <div class="notice-item">
            <span class="notice-dot"></span>
            <div class="notice-content">
              <div class="notice-title">清明节放假通知</div>
              <div class="notice-time">2024-04-01 16:00</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 快捷入口 -->
    <el-card class="card">
      <template #header>
        <div class="card-header">
          <span class="card-title">快捷入口</span>
        </div>
      </template>
      <div class="shortcuts">
        <div class="shortcut-item" @click="navigateTo('/basic/product')">
          <span class="shortcut-icon">📦</span>
          <span class="shortcut-name">物料管理</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/basic/customer')">
          <span class="shortcut-icon">👥</span>
          <span class="shortcut-name">客户管理</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/basic/supplier')">
          <span class="shortcut-icon">🏭</span>
          <span class="shortcut-name">供应商管理</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/inventory/query')">
          <span class="shortcut-icon">📊</span>
          <span class="shortcut-name">库存查询</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/finance/receivable')">
          <span class="shortcut-icon">💰</span>
          <span class="shortcut-name">应收账款</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/finance/payable')">
          <span class="shortcut-icon">💳</span>
          <span class="shortcut-name">应付账款</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/auth/user')">
          <span class="shortcut-icon">👤</span>
          <span class="shortcut-name">用户管理</span>
        </div>
        <div class="shortcut-item" @click="navigateTo('/system/role')">
          <span class="shortcut-icon">🔐</span>
          <span class="shortcut-name">角色管理</span>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const navigateTo = (path) => {
  router.push(path);
};
</script>

<style scoped>
:root {
  --white: #ffffff;
  --text-color: #303133;
  --text-secondary: #606266;
  --text-light: #909399;
  --primary-color: #1890ff;
  --primary-hover: #409eff;
  --border-color: #e4e7ed;
  --shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.15);
  --success-color: #52c41a;
}

.dashboard {
  width: 100%;
}

/* 统计卡片 */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background-color: var(--white);
  border-radius: 4px;
  padding: 20px;
  box-shadow: var(--shadow);
}

.stat-card-title {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.stat-card-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 8px;
}

.stat-card-footer {
  font-size: 12px;
  color: var(--text-light);
}

.stat-card-footer .up {
  color: var(--success-color);
}

.stat-card-footer .down {
  color: #ff4d4f;
}

/* 快捷操作 */
.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.quick-action {
  background-color: var(--white);
  border-radius: 4px;
  padding: 20px;
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
}

.quick-action:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.quick-action-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 24px;
}

.quick-action-icon.blue {
  background-color: #e6f7ff;
  color: var(--primary-color);
}

.quick-action-icon.green {
  background-color: #f6ffed;
  color: var(--success-color);
}

.quick-action-icon.orange {
  background-color: #fff7e6;
  color: #fa8c16;
}

.quick-action-icon.purple {
  background-color: #f9f0ff;
  color: #722ed1;
}

.quick-action-content h4 {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
  margin-top: 0;
}

.quick-action-content p {
  font-size: 12px;
  color: var(--text-light);
  margin: 0;
}

/* 仪表板行 */
.dashboard-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.card {
  border-radius: 4px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
}

.action-link {
  font-size: 14px;
  color: var(--primary-color);
  cursor: pointer;
}

.action-link:hover {
  color: var(--primary-hover);
}

/* 图表占位符 */
.chart-placeholder {
  height: 250px;
  background: linear-gradient(180deg, #e6f7ff 0%, #f0f2f5 100%);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-light);
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  height: 150px;
  margin-bottom: 16px;
}

.bar {
  width: 30px;
  background: linear-gradient(
    180deg,
    var(--primary-color) 0%,
    var(--primary-hover) 100%
  );
  border-radius: 4px 4px 0 0;
}

.chart-labels {
  display: flex;
  gap: 40px;
  font-size: 12px;
}

/* 标签页 */
.tabs {
  display: flex;
  gap: 16px;
  margin-bottom: 0;
  border-bottom: none;
}

.tab-item {
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
}

.tab-item.active {
  color: var(--primary-color);
  border-bottom-color: var(--primary-color);
}

/* 待办事项 */
.todo-list {
  padding: 0;
  box-shadow: none;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-icon {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  margin-right: 12px;
  flex-shrink: 0;
}

.todo-icon.red {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.todo-icon.orange {
  background-color: #fff7e6;
  color: #fa8c16;
}

.todo-icon.blue {
  background-color: #e6f7ff;
  color: var(--primary-color);
}

.todo-icon.green {
  background-color: #f6ffed;
  color: var(--success-color);
}

.todo-content {
  flex: 1;
}

.todo-title {
  font-size: 14px;
  color: var(--text-color);
  margin-bottom: 4px;
}

.todo-desc {
  font-size: 12px;
  color: var(--text-light);
}

.todo-time {
  font-size: 12px;
  color: var(--text-light);
  flex-shrink: 0;
}

/* 销售排行 */
.rank-list {
  margin-top: 16px;
  padding: 0;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.rank-item:last-child {
  border-bottom: none;
}

.rank-num {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 12px;
  background-color: #f5f5f5;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.rank-num.top1 {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.rank-num.top2 {
  background-color: #fff7e6;
  color: #fa8c16;
}

.rank-num.top3 {
  background-color: #fffbe6;
  color: #faad14;
}

.rank-name {
  flex: 1;
  font-size: 14px;
  color: var(--text-color);
}

.rank-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-color);
  flex-shrink: 0;
}

/* 系统公告 */
.notice-list {
  margin-top: 16px;
  padding: 0;
}

.notice-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.notice-item:last-child {
  border-bottom: none;
}

.notice-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--primary-color);
  margin-top: 6px;
  margin-right: 12px;
  flex-shrink: 0;
}

.notice-content {
  flex: 1;
}

.notice-title {
  font-size: 14px;
  color: var(--text-color);
  margin-bottom: 4px;
  cursor: pointer;
}

.notice-title:hover {
  color: var(--primary-color);
}

.notice-time {
  font-size: 12px;
  color: var(--text-light);
}

/* 快捷入口 */
.shortcuts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 16px;
  padding: 0;
}

.shortcut-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.shortcut-item:hover {
  background-color: #e6f7ff;
}

.shortcut-icon {
  font-size: 24px;
  margin-bottom: 8px;
  color: var(--text-secondary);
}

.shortcut-name {
  font-size: 13px;
  color: var(--text-secondary);
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .quick-actions {
    grid-template-columns: repeat(2, 1fr);
  }

  .shortcuts {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 1200px) {
  .dashboard-row {
    grid-template-columns: 1fr;
  }

  .stat-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }

  .quick-actions {
    grid-template-columns: 1fr;
  }

  .shortcuts {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
