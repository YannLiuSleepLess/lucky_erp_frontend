<template>
  <div class="receipt-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="收款单号">
          <el-input
            v-model="searchForm.receiptNo"
            placeholder="请输入收款单号"
          />
        </el-form-item>
        <el-form-item label="客户">
          <el-select v-model="searchForm.customerId" placeholder="全部客户" style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="华南科技集团" value="1" />
            <el-option label="华东贸易公司" value="2" />
            <el-option label="华北电子商城" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="收款方式">
          <el-select
            v-model="searchForm.receiptMethod"
            placeholder="全部收款方式"
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="银行转账" value="bank" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
            <el-option label="微信" value="wechat" />
            <el-option label="支付宝" value="alipay" />
          </el-select>
        </el-form-item>
        <el-form-item label="收款日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 260px"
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
        <el-button type="primary" @click="handleAdd">+ 新增收款单</el-button>
      </div>
      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button type="default" @click="handleExport">导出</el-button>
      </div>

      <!-- 数据表格 -->
      <BaseTable :data="receiptList" :show-action="true" action-width="200">
        <el-table-column prop="receiptNo" label="收款单号" />
        <el-table-column prop="receivableNo" label="应收单号" />
        <el-table-column prop="customerName" label="客户" />
        <el-table-column prop="amount" label="收款金额" />
        <el-table-column prop="receiptMethod" label="收款方式" width="120">
          <template #default="scope">
            <el-tag :type="getReceiptMethodType(scope.row.receiptMethod)">
              {{ getReceiptMethodText(scope.row.receiptMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="receiptDate" label="收款日期" width="180" />
        <el-table-column prop="remark" label="备注" />
        <template #action="{ row }">
          <div class="action-btns">
            <el-button size="small" @click="handleView(row)">详情</el-button>
            <el-button size="small" @click="handlePrint(row)">打印</el-button>
            <el-button
              size="small"
              @click="handleApprove(row)"
              v-if="row.status === '0'"
              >审核</el-button
            >
            <el-button
              size="small"
              @click="handleEdit(row)"
              v-if="row.status === '0'"
              >编辑</el-button
            >
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(row.id)"
              v-if="row.status === '0'"
              >删除</el-button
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="收款编号" prop="receiptNo">
          <el-input
            v-model="form.receiptNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="客户" prop="customerId">
          <el-select v-model="form.customerId" placeholder="请选择客户" style="width: 80px">
            <el-option
              v-for="customer in customerList"
              :key="customer.id"
              :label="customer.name"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="收款金额" prop="amount">
          <el-input
            v-model.number="form.amount"
            type="number"
            placeholder="请输入收款金额"
          />
        </el-form-item>
        <el-form-item label="收款日期" prop="receiptDate">
          <el-date-picker
            v-model="form.receiptDate"
            type="date"
            placeholder="请选择收款日期"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="收款方式" prop="receiptMethod">
          <el-select v-model="form.receiptMethod" placeholder="请选择收款方式">
            <el-option label="银行转账" value="bank" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入备注"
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
  receiptNo: '',
  customerId: '',
  receiptMethod: '',
  collectionDateStart: '',
  collectionDateEnd: '',
});

// 日期范围
const dateRange = ref([]);

// 表格数据
const receiptList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增收款单');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  receiptNo: '',
  customerId: '',
  amount: 0,
  receiptDate: '',
  receiptMethod: '',
  account: '',
  remark: '',
});

// 客户列表
const customerList = ref([
  { id: 1, name: '华南科技集团' },
  { id: 2, name: '华东贸易公司' },
  { id: 3, name: '华北电子商城' },
  { id: 4, name: '西南数码广场' },
  { id: 5, name: '东北连锁超市' },
]);

// 表单验证规则
const rules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入收款金额', trigger: 'blur' }],
  receiptDate: [{ required: true, message: '请选择收款日期', trigger: 'blur' }],
  receiptMethod: [
    { required: true, message: '请选择收款方式', trigger: 'blur' },
  ],
  account: [{ required: true, message: '请输入收款账户', trigger: 'blur' }],
};

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case '0':
      return 'warning';
    case '1':
      return 'success';
    case '2':
      return 'danger';
    default:
      return 'info';
  }
};

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case '0':
      return '待审核';
    case '1':
      return '已审核';
    case '2':
      return '已拒绝';
    default:
      return '';
  }
};

// 获取收款方式类型
const getReceiptMethodType = (method) => {
  switch (method) {
    case 'bank':
      return 'info';
    case 'cash':
      return 'warning';
    case 'check':
      return 'primary';
    case 'wechat':
      return 'warning';
    case 'alipay':
      return 'primary';
    default:
      return 'info';
  }
};

// 获取收款方式文本
const getReceiptMethodText = (method) => {
  switch (method) {
    case 'bank':
      return '银行转账';
    case 'cash':
      return '现金';
    case 'check':
      return '支票';
    case 'wechat':
      return '微信';
    case 'alipay':
      return '支付宝';
    default:
      return '';
  }
};

// 搜索
const handleSearch = () => {
  getReceipts();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  dateRange.value = [];
  getReceipts();
};

// 分页API调用
const {
  loading: listLoading,
  total,
  currentPage,
  pageSize,
  execute: getReceipts,
  handleCurrentChange,
  handleSizeChange,
  resetPagination,
} = usePaginationApi(
  async (params) => {
    try {
      const queryParams = {
        collectionNo: searchForm.receiptNo || undefined,
        customerId: searchForm.customerId ? parseInt(searchForm.customerId) : undefined,
        collectionMethod: searchForm.receiptMethod || undefined,
        collectionDateStart: dateRange.value && dateRange.value[0] ? formatDate(dateRange.value[0]).split(' ')[0] : undefined,
        collectionDateEnd: dateRange.value && dateRange.value[1] ? formatDate(dateRange.value[1]).split(' ')[0] : undefined,
        pageNum: params.page,
        pageSize: params.size,
      };

      const response = await receivableApi.getCollectionRecordPage(queryParams);

      if (response && response.code === 200) {
        const pageData = response.data;
        receiptList.value = (pageData.list || []).map((item) => ({
          id: item.id,
          receiptNo: item.collectionNo,
          receivableNo: item.receivableNo || '',
          customerName: item.customerName || '未知客户',
          amount: `¥${item.collectionAmount?.toFixed(2) || '0.00'}`,
          receiptMethod: item.collectionMethod,
          receiptDate: formatDate(item.collectionDate),
          remark: item.remark || '',
        }));
      } else {
        ElMessage.error(response?.msg || '获取收款列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取收款列表失败:', error);
      ElMessage.error('获取收款列表失败');
    }
  }
);

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增收款单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.amount = 0;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑收款单';
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 查看
const handleView = (row) => {
  // 查看详情逻辑
  console.log('查看收款单详情:', row);
  ElMessage.info('查看详情功能待实现');
};

// 打印
const handlePrint = (row) => {
  // 打印逻辑
  console.log('打印收款单:', row);
  ElMessage.info('打印功能待实现');
};

// 审核
const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审核该收款单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('审核收款单:', row);
        ElMessage.success('审核成功');
        getReceipts();
      } catch (error) {
        console.error('审核收款单失败:', error);
        ElMessage.error('审核失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该收款单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('删除收款单:', id);
        ElMessage.success('删除成功');
        getReceipts();
      } catch (error) {
        console.error('删除收款单失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 导出
const handleExport = () => {
  ElMessageBox.confirm('确定要导出收款单数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('导出收款单数据');
        ElMessage.success('导出成功');
      } catch (error) {
        console.error('导出收款单数据失败:', error);
        ElMessage.error('导出失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 提交表单
const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 模拟API调用
        console.log('提交收款单:', form);
        ElMessage.success(form.id ? '修改成功' : '新增成功');
        dialogVisible.value = false;
        getReceipts();
      } catch (error) {
        console.error(form.id ? '修改收款单失败:' : '新增收款单失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};



onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getReceipts();
  }
});
</script>

<style scoped>
.receipt-container {
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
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
