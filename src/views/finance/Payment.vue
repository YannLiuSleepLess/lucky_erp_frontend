<template>
  <div class="payment-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="付款单号">
          <el-input
            v-model="searchForm.paymentNo"
            placeholder="请输入付款单号"
          />
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="searchForm.supplierId" placeholder="全部供应商" style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="华为技术有限公司" value="1" />
            <el-option label="苹果中国代理" value="2" />
            <el-option label="小米科技有限责任公司" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="付款方式">
          <el-select
            v-model="searchForm.paymentMethod"
            placeholder="全部付款方式"
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="银行转账" value="bank" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
            <el-option label="承兑汇票" value="acceptance" />
          </el-select>
        </el-form-item>
        <el-form-item label="付款日期">
          <el-date-picker
            v-model="searchForm.paymentDate"
            type="date"
            placeholder="请选择付款日期"
            style="width: 200px"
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
        <el-button type="primary" @click="handleAdd">+ 新增付款单</el-button>
      </div>

      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button type="default" @click="handleExport">导出</el-button>
      </div>

      <!-- 数据表格 -->
      <BaseTable :data="paymentList" :show-action="true" action-width="200">
        <el-table-column prop="paymentNo" label="付款单号" />
        <el-table-column prop="payableNo" label="应付单号" />
        <el-table-column prop="supplierName" label="供应商" />
        <el-table-column prop="amount" label="付款金额" />
        <el-table-column prop="paymentMethod" label="付款方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodType(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="paymentDate" label="付款日期" width="180" />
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
        <el-form-item label="付款编号" prop="paymentNo">
          <el-input
            v-model="form.paymentNo"
            placeholder="系统自动生成"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="供应商" prop="supplierId">
          <el-select v-model="form.supplierId" placeholder="全部供应商" style="width: 140px">
            <el-option
              v-for="supplier in supplierList"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="付款金额" prop="amount">
          <el-input
            v-model.number="form.amount"
            type="number"
            placeholder="请输入付款金额"
          />
        </el-form-item>
        <el-form-item label="付款日期" prop="paymentDate">
          <el-date-picker
            v-model="form.paymentDate"
            type="date"
            placeholder="请选择付款日期"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="付款方式" prop="paymentMethod">
          <el-select v-model="form.paymentMethod" placeholder="请选择付款方式">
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
import { payableApi } from '@/api/finance';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDateOnly } from '../../utils/date';

// 认证检查
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  paymentNo: '',
  supplierId: '',
  paymentMethod: '',
  paymentDate: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(4);

// 表格数据
const paymentList = ref([]);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('新增付款单');
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: '',
  paymentNo: '',
  supplierId: '',
  amount: 0,
  paymentDate: '',
  paymentMethod: '',
  account: '',
  remark: '',
});

// 供应商列表
const supplierList = ref([
  { id: 1, name: '华为技术有限公司' },
  { id: 2, name: '苹果中国代理' },
  { id: 3, name: '小米科技有限责任公司' },
  { id: 4, name: '得力集团' },
]);

// 表单验证规则
const rules = {
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入付款金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择付款日期', trigger: 'blur' }],
  paymentMethod: [
    { required: true, message: '请选择付款方式', trigger: 'blur' },
  ],
  account: [{ required: true, message: '请输入付款账户', trigger: 'blur' }],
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

// 获取付款方式类型
const getPaymentMethodType = (method) => {
  switch (method) {
    case 'bank':
      return 'info';
    case 'cash':
      return 'warning';
    case 'check':
      return 'primary';
    case 'acceptance':
      return 'success';
    default:
      return 'info';
  }
};

// 获取付款方式文本
const getPaymentMethodText = (method) => {
  switch (method) {
    case 'bank':
      return '银行转账';
    case 'cash':
      return '现金';
    case 'check':
      return '支票';
    case 'acceptance':
      return '承兑汇票';
    default:
      return '';
  }
};

// 搜索
const handleSearch = () => {
  getPayments();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getPayments();
};

// 分页API调用
const { loading: listLoading, execute: getPayments } = usePaginationApi(
  async (params) => {
    try {
      // 构建查询参数
      const queryParams = {
        paymentNo: searchForm.paymentNo,
        supplierId: searchForm.supplierId ? Number(searchForm.supplierId) : '',
        paymentMethod: searchForm.paymentMethod,
        paymentDateStart: searchForm.paymentDate ? `${searchForm.paymentDate}T00:00:00` : '',
        paymentDateEnd: searchForm.paymentDate ? `${searchForm.paymentDate}T23:59:59` : '',
        pageNum: currentPage.value,
        pageSize: pageSize.value
      };

      // 调用新的分页查询接口
      const response = await payableApi.getPaymentRecordPage(queryParams);

      if (response && response.code === 200) {
        const data = response.data;
        if (data) {
          // 处理返回的付款记录
          paymentList.value = data.list.map((record) => ({
            id: record.id,
            paymentNo: record.paymentNo,
            payableNo: record.payableNo,
            supplierName: record.supplierName || '未知供应商',
            amount: `¥${record.paymentAmount?.toFixed(2) || '0.00'}`,
            paymentMethod: record.paymentMethod,
            paymentDate: formatDateOnly(record.paymentDate),
            remark: record.remark || '',
            status: '1', // 假设付款记录都是已审核状态
            creator: '系统',
          }));
          total.value = data.total;
        }
      } else {
        ElMessage.error(response?.msg || '获取付款列表失败');
      }
      return response;
    } catch (error) {
      console.error('获取付款列表失败:', error);
      ElMessage.error('获取付款列表失败');
    }
  }
);

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增付款单';
  Object.keys(form).forEach((key) => {
    form[key] = '';
  });
  form.amount = 0;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑付款单';
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 查看
const handleView = (row) => {
  // 查看详情逻辑
  console.log('查看付款单详情:', row);
  ElMessage.info('查看详情功能待实现');
};

// 打印
const handlePrint = (row) => {
  // 打印逻辑
  console.log('打印付款单:', row);
  ElMessage.info('打印功能待实现');
};

// 审核
const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审核该付款单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('审核付款单:', row);
        ElMessage.success('审核成功');
        getPayments();
      } catch (error) {
        console.error('审核付款单失败:', error);
        ElMessage.error('审核失败');
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该付款单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('删除付款单:', id);
        ElMessage.success('删除成功');
        getPayments();
      } catch (error) {
        console.error('删除付款单失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 导出
const handleExport = () => {
  ElMessageBox.confirm('确定要导出付款单数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(async () => {
      try {
        // 模拟API调用
        console.log('导出付款单数据');
        ElMessage.success('导出成功');
      } catch (error) {
        console.error('导出付款单数据失败:', error);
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
        console.log('提交付款单:', form);
        ElMessage.success(form.id ? '修改成功' : '新增成功');
        dialogVisible.value = false;
        getPayments();
      } catch (error) {
        console.error(form.id ? '修改付款单失败:' : '新增付款单失败:', error);
        ElMessage.error(form.id ? '修改失败' : '新增失败');
      }
    }
  });
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getPayments();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getPayments();
};

onMounted(() => {
  // 检查登录状态，只有登录后才获取数据
  if (requireLogin()) {
    getPayments();
  }
});
</script>

<style scoped>
.payment-container {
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

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
