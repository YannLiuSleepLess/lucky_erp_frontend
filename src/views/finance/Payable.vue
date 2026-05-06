<template>
  <div class="payable-container">
    <el-card>
      <!-- 统计卡片 -->
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-card-title">应付总额</div>
          <div class="stat-card-value">{{ formatAmount(statistics.totalPayableAmount) }}</div>
          <div class="stat-card-footer">
            本月新增 <span class="up">{{ formatAmount(statistics.monthlyNewPayableAmount) }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card-title">已付金额</div>
          <div class="stat-card-value">{{ formatAmount(statistics.totalPaidAmount) }}</div>
          <div class="stat-card-footer">
            本月付款 <span class="up">{{ formatAmount(statistics.monthlyPaymentAmount) }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card-title">未付金额</div>
          <div class="stat-card-value">{{ formatAmount(statistics.totalUnpaidAmount) }}</div>
          <div class="stat-card-footer">占比 {{ statistics.unpaidRatio }}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-title">逾期金额</div>
          <div class="stat-card-value" style="color: #f5222d">{{ formatAmount(statistics.overdueAmount) }}</div>
          <div class="stat-card-footer">
            <span class="down">需要及时付款</span>
          </div>
        </div>
      </div>

      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="供应商">
          <el-select v-model="searchForm.supplierId" placeholder="全部供应商" style="width: 140px" clearable>
            <el-option label="全部" value="" />
            <el-option label="华为技术有限公司" value="1" />
            <el-option label="苹果中国代理" value="2" />
            <el-option label="小米科技有限责任公司" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="单据编号">
          <el-input v-model="searchForm.payableNo" placeholder="请输入单据编号" />
        </el-form-item>
        <el-form-item label="付款状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 120px" clearable>
            <el-option label="全部" value="" />
            <el-option label="未结清" value="1" />
            <el-option label="部分结清" value="2" />
            <el-option label="已结清" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否逾期">
          <el-select v-model="searchForm.isOverdue" placeholder="全部" style="width: 80px" clearable>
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
      <BaseTable :data="payableList" :show-action="true" action-width="200">
        <el-table-column prop="billNo" label="单据编号" />
        <el-table-column prop="supplierName" label="供应商" />
        <el-table-column prop="totalAmount" label="应付金额" />
        <el-table-column prop="paidAmount" label="已付金额" />
        <el-table-column prop="unpaidAmount" label="未付金额">
          <template #default="scope">
            <span
              :style="{
                color: getUnpaidAmountColor(
                  scope.row.unpaidAmount,
                  scope.row.status
                ),
              }"
            >
              {{ scope.row.unpaidAmount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="billDate" label="单据日期" width="180" />
        <el-table-column prop="dueDate" label="到期日期" width="180" />
        <el-table-column prop="status" label="付款状态" width="120">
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
                  type="primary"
                  size="small"
                  @click="handlePay(row)"
                  v-if="row.status !== '3'"
                  >付款</el-button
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

    <!-- 付款对话框 -->
    <el-dialog v-model="payDialogVisible" title="付款" width="600px">
      <el-form
        :model="payForm"
        :rules="payRules"
        ref="payFormRef"
        label-width="100px"
      >
        <el-form-item label="单据编号" prop="billNo">
          <el-input v-model="payForm.billNo" :disabled="true" />
        </el-form-item>
        <el-form-item label="供应商" prop="supplierName">
          <el-input v-model="payForm.supplierName" :disabled="true" />
        </el-form-item>
        <el-form-item label="应付金额" prop="totalAmount">
          <el-input v-model="payForm.totalAmount" :disabled="true" />
        </el-form-item>
        <el-form-item label="已付金额" prop="paidAmount">
          <el-input v-model="payForm.paidAmount" :disabled="true" />
        </el-form-item>
        <el-form-item label="未付金额" prop="unpaidAmount">
          <el-input v-model="payForm.unpaidAmount" :disabled="true" />
        </el-form-item>
        <el-form-item label="本次付款金额" prop="payAmount">
          <el-input
            v-model.number="payForm.payAmount"
            type="number"
            placeholder="请输入付款金额"
          />
        </el-form-item>
        <el-form-item label="付款日期" prop="payDate">
          <el-date-picker
            v-model="payForm.payDate"
            type="date"
            placeholder="请选择付款日期"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="付款方式" prop="payMethod">
          <el-select v-model="payForm.payMethod" placeholder="请选择付款方式">
            <el-option label="银行转账" value="bank" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="payForm.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="payDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handlePaySubmit">确定</el-button>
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
import { payableApi } from '@/api/finance';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  payableNo: '',
  supplierId: null,
  status: null,
  isOverdue: null,
});

// 表格数据
const payableList = ref([]);

// 付款对话框
const payDialogVisible = ref(false);
const payFormRef = ref(null);

// 付款表单
const payForm = reactive({
  id: '',
  billNo: '',
  supplierName: '',
  totalAmount: '',
  paidAmount: '',
  unpaidAmount: '',
  payAmount: 0,
  payDate: '',
  payMethod: '',
  remark: '',
});

// 付款表单验证规则
const payRules = {
  payAmount: [{ required: true, message: '请输入付款金额', trigger: 'blur' }],
  payDate: [{ required: true, message: '请选择付款日期', trigger: 'blur' }],
  payMethod: [{ required: true, message: '请选择付款方式', trigger: 'blur' }],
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

// 获取未付金额颜色
const getUnpaidAmountColor = (unpaidAmount, status) => {
  if (status === '3') return '#52c41a'; // 已结清
  if (unpaidAmount === '¥0.00') return '#52c41a'; // 已结清
  return '#f5222d'; // 未结清或部分结清
};

// 搜索
const handleSearch = () => {
  resetPagination();
  getPayables();
};

// 重置
const resetForm = () => {
  searchForm.payableNo = '';
  searchForm.supplierId = null;
  searchForm.status = null;
  searchForm.isOverdue = null;
  resetPagination();
  getPayables();
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getPayables,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      const queryParams = {
        payableNo: searchForm.payableNo || undefined,
        supplierId: searchForm.supplierId || undefined,
        status: searchForm.status ? parseInt(searchForm.status) : undefined,
        pageNum: params.page,
        pageSize: params.size,
      };

      const response = await payableApi.getPage(queryParams);

      if (response && response.code === 200) {
        const pageData = response.data;
        payableList.value = (pageData.list || []).map((item) => ({
          id: item.id,
          billNo: item.payableNo,
          supplierName: item.supplierName || '未知供应商',
          totalAmount: `¥${item.payableAmount?.toFixed(2) || '0.00'}`,
          paidAmount: `¥${item.paidAmount?.toFixed(2) || '0.00'}`,
          unpaidAmount: `¥${item.unpaidAmount?.toFixed(2) || '0.00'}`,
          billDate: formatDate(item.createTime),
          dueDate: formatDate(item.dueDate),
          status: item.status?.toString() || '1',
          isOverdue: false,
        }));
        return response;
      } else {
        ElMessage.error(response?.msg || '获取应付账款列表失败');
      }
    } catch (error) {
      console.error('获取应付账款列表失败:', error);
      ElMessage.error('获取应付账款列表失败');
    }
  }
);

// 导出
const handleExport = () => {
  ElMessageBox.confirm('确定要导出应付账款数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('导出应付账款数据');
        ElMessage.success('导出成功');
      } catch (error) {
        console.error('导出应付账款数据失败:', error);
        ElMessage.error('导出失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 付款
const handlePay = (row) => {
  payForm.id = row.id;
  payForm.billNo = row.billNo;
  payForm.supplierName = row.supplierName;
  payForm.totalAmount = row.totalAmount;
  payForm.paidAmount = row.paidAmount;
  payForm.unpaidAmount = row.unpaidAmount;
  payForm.payAmount = 0;
  payForm.payDate = '';
  payForm.payMethod = '';
  payForm.remark = '';
  payDialogVisible.value = true;
};

// 查看详情
const handleView = (row) => {
  // 查看详情逻辑
  console.log('查看应付账款详情:', row);
  ElMessage.info('查看详情功能待实现');
};

// 提交付款
const handlePaySubmit = async () => {
  payFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 构建付款记录DTO
        const paymentRecordDTO = {
          paymentDate: payForm.payDate,
          paymentAmount: payForm.payAmount,
          paymentMethod: payForm.payMethod,
          remark: payForm.remark,
        };

        // 调用确认付款接口
        const response = await payableApi.confirmPayment(
          payForm.id,
          paymentRecordDTO
        );

        if (response.code === 200) {
          ElMessage.success('付款成功');
          payDialogVisible.value = false;
          getPayables();
          fetchStatistics();
        } else {
          ElMessage.error(response.msg || '付款失败');
        }
      } catch (error) {
        console.error('付款失败:', error);
        ElMessage.error('付款失败');
      }
    }
  });
};



// 统计数据
const statistics = reactive({
  totalPayableAmount: 0,
  monthlyNewPayableAmount: 0,
  totalPaidAmount: 0,
  monthlyPaymentAmount: 0,
  totalUnpaidAmount: 0,
  unpaidRatio: 0,
  overdueAmount: 0,
});

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const response = await payableApi.getStatistics();
    if (response && response.code === 200 && response.data) {
      statistics.totalPayableAmount = response.data.totalPayableAmount || 0;
      statistics.monthlyNewPayableAmount = response.data.monthlyNewPayableAmount || 0;
      statistics.totalPaidAmount = response.data.totalPaidAmount || 0;
      statistics.monthlyPaymentAmount = response.data.monthlyPaymentAmount || 0;
      statistics.totalUnpaidAmount = response.data.totalUnpaidAmount || 0;
      statistics.unpaidRatio = response.data.unpaidRatio || 0;
      statistics.overdueAmount = response.data.overdueAmount || 0;
    }
  } catch (error) {
    console.error('获取应付账款统计数据失败:', error);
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
    getPayables();
  }
});
</script>

<style scoped>
.payable-container {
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
