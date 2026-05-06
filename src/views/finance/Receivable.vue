<template>
  <div class="receivable-container">
    <el-card>
      <!-- 统计卡片 -->
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-card-title">应收总额</div>
          <div class="stat-card-value">{{ formatAmount(statistics.totalReceivableAmount) }}</div>
          <div class="stat-card-footer">
            本月新增 <span class="up">{{ formatAmount(statistics.monthlyNewReceivableAmount) }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card-title">已收金额</div>
          <div class="stat-card-value">{{ formatAmount(statistics.totalCollectedAmount) }}</div>
          <div class="stat-card-footer">
            本月收款 <span class="up">{{ formatAmount(statistics.monthlyCollectedAmount) }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card-title">未收金额</div>
          <div class="stat-card-value">{{ formatAmount(statistics.totalUncollectedAmount) }}</div>
          <div class="stat-card-footer">占比 {{ statistics.uncollectedRatio }}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-title">逾期金额</div>
          <div class="stat-card-value" style="color: #f5222d">{{ formatAmount(statistics.overdueAmount) }}</div>
          <div class="stat-card-footer">
            <span class="down">需要及时催收</span>
          </div>
        </div>
      </div>

      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="客户">
          <el-select v-model="searchForm.customerId" placeholder="全部客户" style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="华南科技集团" value="1" />
            <el-option label="华东贸易公司" value="2" />
            <el-option label="华北电子商城" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="单据编号">
          <el-input v-model="searchForm.billNo" placeholder="请输入单据编号" />
        </el-form-item>
        <el-form-item label="收款状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="未结清" value="1" />
            <el-option label="部分结清" value="2" />
            <el-option label="已结清" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否逾期">
          <el-select v-model="searchForm.isOverdue" placeholder="全部" style="width: 80px">
            <el-option label="全部" value="" />
            <el-option label="是" value="1" />
            <el-option label="否" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button type="default" @click="handleExport">导出</el-button>
      </div>

      <!-- 数据表格 -->
      <BaseTable :data="receivableList" :show-action="true" action-width="200">
        <el-table-column prop="billNo" label="单据编号" />
        <el-table-column prop="customerName" label="客户" />
        <el-table-column prop="totalAmount" label="应收金额" />
        <el-table-column prop="receivedAmount" label="已收金额" />
        <el-table-column prop="unreceivedAmount" label="未收金额">
          <template #default="scope">
            <span
              :style="{
                color: getUnreceivedAmountColor(
                  scope.row.unreceivedAmount,
                  scope.row.status
                ),
              }"
            >
              {{ scope.row.unreceivedAmount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="billDate" label="单据日期" width="180" />
        <el-table-column prop="dueDate" label="到期日期" width="180" />
        <el-table-column prop="status" label="收款状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isOverdue" label="是否逾期" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.isOverdue ? 'danger' : 'success'">
              {{ scope.row.isOverdue ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <template #action="{ row }">
              <div class="action-btns">
                <el-button
                  size="small"
                  @click="handleCollect(row)"
                  v-if="row.isOverdue && row.status !== '3'"
                  >催收</el-button
                >
                <el-button
                  type="primary"
                  size="small"
                  @click="handleReceive(row)"
                  v-if="row.status !== '3'"
                  >收款</el-button
                >
                <el-button size="small" @click="handleView(row)">详情</el-button>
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

    <!-- 收款对话框 -->
    <el-dialog v-model="receiveDialogVisible" title="收款" width="600px">
      <el-form
        :model="receiveForm"
        :rules="receiveRules"
        ref="receiveFormRef"
        label-width="100px"
      >
        <el-form-item label="单据编号" prop="billNo">
          <el-input v-model="receiveForm.billNo" :disabled="true" />
        </el-form-item>
        <el-form-item label="客户" prop="customerName">
          <el-input v-model="receiveForm.customerName" :disabled="true" />
        </el-form-item>
        <el-form-item label="应收金额" prop="totalAmount">
          <el-input v-model="receiveForm.totalAmount" :disabled="true" />
        </el-form-item>
        <el-form-item label="已收金额" prop="receivedAmount">
          <el-input v-model="receiveForm.receivedAmount" :disabled="true" />
        </el-form-item>
        <el-form-item label="未收金额" prop="unreceivedAmount">
          <el-input v-model="receiveForm.unreceivedAmount" :disabled="true" />
        </el-form-item>
        <el-form-item label="本次收款金额" prop="receiveAmount">
          <el-input
            v-model.number="receiveForm.receiveAmount"
            type="number"
            placeholder="请输入收款金额"
          />
        </el-form-item>
        <el-form-item label="收款日期" prop="receiveDate">
          <el-date-picker
            v-model="receiveForm.receiveDate"
            type="date"
            placeholder="请选择收款日期"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="收款方式" prop="receiveMethod">
          <el-select
            v-model="receiveForm.receiveMethod"
            placeholder="请选择收款方式"
          >
            <el-option label="银行转账" value="bank" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="receiveForm.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="receiveDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleReceiveSubmit"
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
import { receivableApi } from '@/api/finance';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  customerId: '',
  billNo: '',
  status: '',
  isOverdue: '',
});

// 表格数据
const receivableList = ref([]);

// 收款对话框
const receiveDialogVisible = ref(false);
const receiveFormRef = ref(null);

// 收款表单
const receiveForm = reactive({
  id: '',
  billNo: '',
  customerName: '',
  totalAmount: '',
  receivedAmount: '',
  unreceivedAmount: '',
  receiveAmount: 0,
  receiveDate: '',
  receiveMethod: '',
  remark: '',
});

// 收款表单验证规则
const receiveRules = {
  receiveAmount: [
    { required: true, message: '请输入收款金额', trigger: 'blur' },
  ],
  receiveDate: [{ required: true, message: '请选择收款日期', trigger: 'blur' }],
  receiveMethod: [
    { required: true, message: '请选择收款方式', trigger: 'blur' },
  ],
};

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case '1':
      return 'warning';
    case '2':
      return 'info';
    case '3':
      return 'success';
    default:
      return 'info';
  }
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case '1':
      return '未结清';
    case '2':
      return '部分结清';
    case '3':
      return '已结清';
    default:
      return '';
  }
};

// 获取未收金额颜色
const getUnreceivedAmountColor = (unreceivedAmount, status) => {
  if (status === '3') return '#52c41a'; // 已结清
  if (unreceivedAmount === '¥0.00') return '#52c41a'; // 已结清
  return '#f5222d'; // 未结清或部分结清
};

// 搜索
const handleSearch = () => {
  getReceivables();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getReceivables();
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getReceivables,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      const queryParams = {
        receivableNo: searchForm.billNo || undefined,
        customerId: searchForm.customerId ? parseInt(searchForm.customerId) : undefined,
        status: searchForm.status ? parseInt(searchForm.status) : undefined,
        pageNum: params.page,
        pageSize: params.size,
      };

      const response = await receivableApi.getPage(queryParams);

      if (response && response.code === 200) {
        const pageData = response.data;
        receivableList.value = (pageData.list || []).map((item) => ({
          id: item.id,
          billNo: item.receivableNo,
          customerName: item.customerName || '未知客户',
          totalAmount: `¥${item.receivableAmount?.toFixed(2) || '0.00'}`,
          receivedAmount: `¥${item.collectedAmount?.toFixed(2) || '0.00'}`,
          unreceivedAmount: `¥${item.uncollectedAmount?.toFixed(2) || '0.00'}`,
          billDate: formatDate(item.createTime),
          dueDate: formatDate(item.dueDate),
          status: item.status.toString(),
          isOverdue: false,
        }));
      } else {
        ElMessage.error(response?.msg || '获取应收账款列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取应收账款列表失败:', error);
      ElMessage.error('获取应收账款列表失败');
    }
  }
);

// 导出
const handleExport = () => {
  ElMessageBox.confirm('确定要导出应收账款数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('导出应收账款数据');
        ElMessage.success('导出成功');
      } catch (error) {
        console.error('导出应收账款数据失败:', error);
        ElMessage.error('导出失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 收款
const handleReceive = (row) => {
  receiveForm.id = row.id;
  receiveForm.billNo = row.billNo;
  receiveForm.customerName = row.customerName;
  receiveForm.totalAmount = row.totalAmount;
  receiveForm.receivedAmount = row.receivedAmount;
  receiveForm.unreceivedAmount = row.unreceivedAmount;
  receiveForm.receiveAmount = 0;
  receiveForm.receiveDate = '';
  receiveForm.receiveMethod = '';
  receiveForm.remark = '';
  receiveDialogVisible.value = true;
};

// 查看详情
const handleView = (row) => {
  // 查看详情逻辑
  console.log('查看应收账款详情:', row);
  ElMessage.info('查看详情功能待实现');
};

// 催收
const handleCollect = (row) => {
  // 催收逻辑
  console.log('催收应收账款:', row);
  ElMessage.info('催收功能待实现');
};

// 提交收款
const handleReceiveSubmit = async () => {
  receiveFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 构建收款记录DTO
        const collectionRecordDTO = {
          collectionDate: receiveForm.receiveDate,
          collectionAmount: receiveForm.receiveAmount,
          collectionMethod: receiveForm.receiveMethod,
          remark: receiveForm.remark,
        };

        // 调用确认收款接口
        const response = await receivableApi.confirmCollection(
          receiveForm.id,
          collectionRecordDTO
        );

        if (response.code === 200) {
          ElMessage.success('收款成功');
          receiveDialogVisible.value = false;
          getReceivables();
          fetchStatistics();
        } else {
          ElMessage.error(response.msg || '收款失败');
        }
      } catch (error) {
        console.error('收款失败:', error);
        ElMessage.error('收款失败');
      }
    }
  });
};



// 统计数据
const statistics = reactive({
  totalReceivableAmount: 0,
  monthlyNewReceivableAmount: 0,
  totalCollectedAmount: 0,
  monthlyCollectedAmount: 0,
  totalUncollectedAmount: 0,
  uncollectedRatio: 0,
  overdueAmount: 0,
});

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const response = await receivableApi.getStatistics();
    if (response && response.code === 200 && response.data) {
      statistics.totalReceivableAmount = response.data.totalReceivableAmount || 0;
      statistics.monthlyNewReceivableAmount = response.data.monthlyNewReceivableAmount || 0;
      statistics.totalCollectedAmount = response.data.totalCollectedAmount || 0;
      statistics.monthlyCollectedAmount = response.data.monthlyCollectedAmount || 0;
      statistics.totalUncollectedAmount = response.data.totalUncollectedAmount || 0;
      statistics.uncollectedRatio = response.data.uncollectedRatio || 0;
      statistics.overdueAmount = response.data.overdueAmount || 0;
    }
  } catch (error) {
    console.error('获取应收账款统计数据失败:', error);
  }
};

// 格式化金额
const formatAmount = (amount) => {
  return `¥${(amount || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    fetchStatistics();
    getReceivables();
  }
});
</script>

<style scoped>
.receivable-container {
  padding: 20px;
}

.stat-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 200px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-card-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.stat-card-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
}

.stat-card-footer {
  font-size: 12px;
  color: #999;
}

.up {
  color: #52c41a;
}

.down {
  color: #f5222d;
}

.search-form {
  margin-bottom: 20px;
}

.toolbar {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
