<template>
  <div class="apply-container">
    <el-card>
      <!-- 搜索条件 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="申请编号">
          <el-input
            v-model="searchForm.applyCode"
            placeholder="请输入申请编号"
          />
        </el-form-item>
        <el-form-item label="申请人">
          <el-autocomplete
            v-model="searchForm.applicant"
            :fetch-suggestions="queryUsers"
            placeholder="请输入申请人姓名或账号"
            :trigger-on-focus="true"
            @select="handleSelectUser"
          >
            <template #default="{ item }">
            <div class="user-item">
              <div class="user-name">{{ item.name }}</div>
              <div class="user-info">
                <span class="user-account">账号: {{ item.account }}</span>
                <span class="user-dept" v-if="item.deptName">部门: {{ item.deptName }}</span>
              </div>
            </div>
          </template>
          </el-autocomplete>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 80px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="1" />
            <el-option label="已审核" value="2" />
            <el-option label="已拒绝" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="执行状态">
          <el-select v-model="searchForm.executionStatus" placeholder="全部" style="width: 100px">
            <el-option label="全部" value="" />
            <el-option label="未开始" value="1" />
            <el-option label="处理中" value="2" />
            <el-option label="全部完成" value="3" />
            <el-option label="部分拒绝" value="4" />
            <el-option label="全部拒绝" value="5" />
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
        <el-button type="primary" @click="handleAdd">+ 新增申请</el-button>
        <el-button
          type="danger"
          @click="handleBatchDelete"
          :disabled="selectedIds.length === 0"
          >批量删除</el-button
        >
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <BaseTable
          :data="applyList"
          :show-selection="true"
          :show-action="true"
          action-width="140"
          @selection-change="handleSelectionChange"
        >
          <el-table-column prop="applyCode" label="申请编号" width="180">
            <template #default="scope">
              <el-link type="primary" @click="handleDetail(scope.row.id)">
                {{ scope.row.applyCode }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column prop="applicantName" label="申请人" width="220" />
          <el-table-column prop="applyDate" label="申请日期" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.applyDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="totalAmount" label="总金额" width="120" />
          <el-table-column prop="remark" label="备注" min-width="200" />
          <el-table-column prop="status" label="审核状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="executionStatus" label="执行状态" width="100">
            <template #default="scope">
              <el-tag :type="getExecutionStatusType(scope.row.executionStatus)">
                {{ getExecutionStatusText(scope.row.executionStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <template #action="{ row }">
            <div class="action-btns">
              <span class="action-link" @click="handleDetail(row.id)"
                >详情</span
              >
              <span
                class="action-link"
                v-if="String(row.status) === '1'"
                @click="handleEdit(row)"
                >编辑</span
              >
              <span class="action-link danger" @click="handleDelete(row.id)"
                >删除</span
              >
            </div>
          </template>
        </BaseTable>
      </div>

      <!-- 分页 -->
      <BasePagination
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 新增对话框 -->
    <el-dialog v-model="addDialogVisible" title="新增采购申请" width="800px">
      <PurchaseApplyForm v-model="addForm" ref="addFormRef" />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAddSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑采购申请" width="800px">
      <PurchaseApplyForm v-model="editForm" ref="editFormRef" />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleEditSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="审核采购申请" width="500px">
      <div class="form">
        <div class="form-item">
          <label class="form-label required">审核结果</label>
          <div class="form-control">
            <el-radio-group v-model="auditResult">
              <el-radio label="2">通过</el-radio>
              <el-radio label="3">拒绝</el-radio>
            </el-radio-group>
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">审核意见</label>
          <div class="form-control">
            <el-input
              v-model="auditRemark"
              type="textarea"
              placeholder="请输入审核意见"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAuditSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="采购申请详情" width="900px">
      <div class="apply-detail">
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="申请编号">
              {{ detailData?.applyNo || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="申请日期">
              {{ formatDate(detailData?.applyDate) || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="申请人">
              {{ detailData?.applicantName || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="总金额">
              <span class="total-amount">¥{{ detailData?.totalAmount || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="审核状态">
              <el-tag :type="getStatusType(detailData?.auditStatus)">
                {{ getStatusText(detailData?.auditStatus) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="执行状态">
              <el-tag :type="getExecutionStatusType(detailData?.executionStatus)">
                {{ getExecutionStatusText(detailData?.executionStatus) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">
              {{ detailData?.remark || '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4 class="section-title">申请明细</h4>
          <el-table :data="detailData?.items || []" style="width: 100%" border>
            <el-table-column type="index" label="序号" width="80" />
            <el-table-column prop="materialCode" label="物料编码" width="150" />
            <el-table-column prop="materialName" label="物料名称" width="180" />
            <el-table-column prop="specification" label="规格" width="120">
              <template #default="scope">
                {{ scope.row.specification || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="unit" label="单位" width="80">
              <template #default="scope">
                {{ scope.row.unit || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="applyQuantity" label="申请数量" width="120">
              <template #default="scope">
                {{ (scope.row.applyQuantity || 0).toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="purpose" label="用途" min-width="150">
              <template #default="scope">
                {{ scope.row.purpose || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button 
            v-if="String(detailData?.auditStatus) === '1'"
            type="primary" 
            @click="handleAuditFromDetail"
          >审核</el-button>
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
import PurchaseApplyForm from '../../components/business/PurchaseApplyForm.vue';
import { purchaseApplyApi } from '../../api/purchase';
import { userApi } from '../../api/system';
import { materialApi } from '../../api/basic';
import { formatDate } from '../../utils/date';
import { usePurchaseStore } from '../../stores/purchaseStore';
import { useUserStore } from '../../stores/userStore';
import { useApi, usePaginationApi } from '../../composables/useApi';
import { useForm } from '../../composables/useForm';
import { useAuth } from '../../hooks/useAuth';
import {
  PURCHASE_APPLY_STATUS_TEXT,
  PURCHASE_APPLY_STATUS_TYPE,
  PURCHASE_APPLY_EXECUTION_STATUS_TEXT,
  PURCHASE_APPLY_EXECUTION_STATUS_TYPE,
} from '../../constants/status';

// 状态管理
const purchaseStore = usePurchaseStore();
const userStore = useUserStore();
const { requireLogin } = useAuth();

// 搜索表单
const searchForm = reactive({
  applyCode: '',
  applicant: '',
  status: '',
  executionStatus: '',
});

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 表格数据
const applyList = ref([]);

// 选中的ID列表
const selectedIds = ref([]);

// 处理选择变化
const handleSelectionChange = (val) => {
  selectedIds.value = val.map((item) => item.id);
};

// 分页API调用
const { loading: listLoading, execute: getApplies } = usePaginationApi(
  async (params) => {
    const res = await purchaseApplyApi.pageQuery({
      ...params,
      applyCode: searchForm.applyCode,
      applicant: searchForm.applicant,
      auditStatus: searchForm.status,
      executionStatus: searchForm.executionStatus,
    });

    if (res.code === 200) {
      applyList.value = res.data.list.map((item) => ({
        id: item.id,
        applyCode: item.applyNo,
        applyDate: item.applyDate,
        applicant: item.applicant,
        applicantName: item.applicantName,
        totalAmount: item.totalAmount,
        remark: item.remark,
        status: item.auditStatus,
        executionStatus: item.executionStatus,
      }));

      total.value = Number(res.data.total);
      purchaseStore.setApplyList(applyList.value, total.value);
    }

    return res;
  }
);

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm('确定要删除选中的采购申请吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 批量删除需要逐个删除，因为后端没有批量删除接口
        const deletePromises = selectedIds.value.map((id) =>
          purchaseApplyApi.delete(id)
        );
        const results = await Promise.all(deletePromises);

        // 检查是否所有删除都成功
        const allSuccess = results.every((res) => res.code === 200);
        if (allSuccess) {
          ElMessage.success('批量删除成功');
          getApplies();
          selectedIds.value = [];
        } else {
          ElMessage.error('部分删除失败');
        }
      } catch (error) {
        console.error('批量删除采购申请失败:', error);
        ElMessage.error('批量删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 新增对话框
const addDialogVisible = ref(false);
const addFormRef = ref(null);

// 编辑对话框
const editDialogVisible = ref(false);
const editFormRef = ref(null);

// 审核对话框
const auditDialogVisible = ref(false);
const auditResult = ref('2');
const auditRemark = ref('');
const currentAuditRow = ref(null);

// 详情对话框
const detailDialogVisible = ref(false);
const detailData = ref(null);

// 新增表单数据
const addForm = reactive({
  id: '',
  applyNo: '',
  applicantId: '',
  applicantName: '',
  remark: '',
  items: [],
});

// 编辑表单数据
const editForm = reactive({
  id: '',
  applyNo: '',
  applicantId: '',
  applicantName: '',
  remark: '',
  items: [],
});

// 表单处理
const { validate: validateAddForm } = useForm(addForm);
const { validate: validateEditForm } = useForm(editForm);

// 查询用户
const queryUsers = async (queryString, callback) => {
  try {
    const res = await userApi.query({ keyword: queryString });
    if (res.code === 200) {
      const suggestions = res.data.map((item) => ({
        value: item.name,
        label: `${item.name} (${item.account})`,
        id: item.id,
        name: item.name,
        account: item.account,
        deptName: item.deptName || '',
      }));
      callback(suggestions);
    } else {
      callback([]);
    }
  } catch (error) {
    console.error('查询用户失败:', error);
    callback([]);
  }
};

// 选择用户
const handleSelectUser = (item) => {
  // 选择用户后，将用户的姓名显示在输入框中，同时将用户的id存储在隐藏字段中
  form.applicantName = item.name;
  form.applicantId = item.id;
  console.log('选择用户:', item);
};

// 查询物料
const queryMaterials = async (queryString, callback) => {
  try {
    const res = await materialApi.search(queryString);
    if (res.code === 200) {
      const suggestions = res.data.map((item) => ({
        value: item.materialName,
        label: `${item.materialName} (${item.materialCode})`,
        id: item.id,
        materialName: item.materialName,
        materialCode: item.materialCode,
      }));
      callback(suggestions);
    } else {
      callback([]);
    }
  } catch (error) {
    console.error('查询物料失败:', error);
    callback([]);
  }
};

// 获取状态文本
const getStatusText = (status) => {
  return PURCHASE_APPLY_STATUS_TEXT[status] || status;
};

// 获取状态类型
const getStatusType = (status) => {
  return PURCHASE_APPLY_STATUS_TYPE[status] || 'info';
};

// 获取执行状态文本
const getExecutionStatusText = (status) => {
  return PURCHASE_APPLY_EXECUTION_STATUS_TEXT[status] || status;
};

// 获取执行状态类型
const getExecutionStatusType = (status) => {
  return PURCHASE_APPLY_EXECUTION_STATUS_TYPE[status] || 'info';
};

// 搜索
const handleSearch = () => {
  getApplies();
};

// 重置
const resetForm = () => {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = '';
  });
  getApplies();
};

// 新增
const handleAdd = () => {
  Object.keys(addForm).forEach((key) => {
    addForm[key] = '';
  });
  addForm.items = [];
  addDialogVisible.value = true;
};

// 编辑
const handleEdit = async (row) => {
  try {
    const res = await purchaseApplyApi.getById(row.id);
    if (res.code === 200) {
      editForm.id = res.data.id;
      editForm.applyNo = res.data.applyNo;
      editForm.applicantId = res.data.applicant;
      // 这里需要根据申请人id获取申请人姓名，暂时使用id作为姓名
      editForm.applicantName = res.data.applicant;
      editForm.remark = res.data.remark;
      editForm.items = res.data.items.map((item) => ({
        id: item.id,
        materialId: item.materialId,
        materialName: item.materialName, // 使用API返回的materialName回填
        applyQuantity: item.applyQuantity,
        purpose: item.purpose,
      }));
      editDialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取采购申请详情失败');
    }
  } catch (error) {
    console.error('获取采购申请详情失败:', error);
    ElMessage.error('获取采购申请详情失败');
  }
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该采购申请吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await purchaseApplyApi.delete(id);
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getApplies();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      } catch (error) {
        console.error('删除采购申请失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {
      // 取消删除
    });
};

// 查看详情
const handleDetail = async (id) => {
  try {
    const res = await purchaseApplyApi.getById(id);
    if (res.code === 200) {
      detailData.value = res.data;
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取采购申请详情失败');
    }
  } catch (error) {
    console.error('获取采购申请详情失败:', error);
    ElMessage.error('获取采购申请详情失败');
  }
};

// 从详情页打开审核弹窗
const handleAuditFromDetail = () => {
  if (detailData.value) {
    currentAuditRow.value = detailData.value;
    auditResult.value = '2'; // 默认通过
    auditRemark.value = '';
    auditDialogVisible.value = true;
  }
};

// 打开审核对话框
const handleAudit = (row) => {
  currentAuditRow.value = row;
  auditResult.value = '2'; // 默认通过
  auditRemark.value = '';
  auditDialogVisible.value = true;
};

// 提交审核
const handleAuditSubmit = async () => {
  if (!currentAuditRow.value) {
    ElMessage.error('请选择要审核的采购申请');
    return;
  }

  try {
    let res;
    if (auditResult.value === '2') {
      // 通过审核
      res = await purchaseApplyApi.audit(currentAuditRow.value.id);
    } else {
      // 拒绝审核
      res = await purchaseApplyApi.reject(currentAuditRow.value.id);
    }

    if (res.code === 200) {
      ElMessage.success('审核成功');
      auditDialogVisible.value = false;
      // 同时更新详情数据（如果详情弹窗打开）
      if (detailDialogVisible.value && detailData.value?.id === currentAuditRow.value.id) {
        const refreshRes = await purchaseApplyApi.getById(currentAuditRow.value.id);
        if (refreshRes.code === 200) {
          detailData.value = refreshRes.data;
        }
      }
      getApplies();
    } else {
      ElMessage.error(res.message || '审核失败');
    }
  } catch (error) {
    console.error('审核采购申请失败:', error);
    ElMessage.error('审核失败');
  }
};

// 提交新增表单
const handleAddSubmit = async () => {
  try {
    // 验证表单
    if (addFormRef.value) {
      await addFormRef.value.validate();
    }

    const res = await purchaseApplyApi.add({
      applicant: addForm.applicantId,
      applicantName: addForm.applicantName,
      remark: addForm.remark,
      items: addForm.items.map((item) => ({
        materialId: item.materialId,
        applyQuantity: item.applyQuantity,
        purpose: item.purpose,
      })),
    });
    if (res.code === 200) {
      ElMessage.success('新增成功');
      addDialogVisible.value = false;
      getApplies();
    } else {
      ElMessage.error(res.message || '新增失败');
    }
  } catch (error) {
    console.error('新增采购申请失败:', error);
    ElMessage.error('新增失败');
  }
};

// 提交编辑表单
const handleEditSubmit = async () => {
  try {
    // 验证表单
    if (editFormRef.value) {
      await editFormRef.value.validate();
    }

    const res = await purchaseApplyApi.update({
      id: editForm.id,
      applyNo: editForm.applyNo,
      applicant: editForm.applicantId,
      remark: editForm.remark,
      items: editForm.items.map((item) => ({
        id: item.id,
        materialId: item.materialId,
        applyQuantity: item.applyQuantity,
        purpose: item.purpose,
      })),
    });
    if (res.code === 200) {
      ElMessage.success('修改成功');
      editDialogVisible.value = false;
      getApplies();
    } else {
      ElMessage.error(res.message || '修改失败');
    }
  } catch (error) {
    console.error('修改采购申请失败:', error);
    ElMessage.error('修改失败');
  }
};

// 分页
const handleSizeChange = (size) => {
  pageSize.value = size;
  getApplies();
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
  getApplies();
};

// 初始化
onMounted(() => {
  if (requireLogin()) {
    getApplies();
  }
});
</script>

<style scoped>
.apply-container {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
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

.table-container {
  width: 100%;
  overflow-x: auto;
  margin-bottom: 20px;
  white-space: nowrap;
}

.table-container .el-table {
  width: 100% !important;
}

.table-container::-webkit-scrollbar {
  height: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}

.form {
  margin: 0;
}

.form-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-start;
}

.form-label {
  width: 100px;
  font-size: 14px;
  color: #666;
  white-space: nowrap;
  margin-right: 16px;
  padding-top: 6px;
}

.form-label.required::before {
  content: '*';
  color: #ff4d4f;
  margin-right: 4px;
}

.form-control {
  flex: 1;
}

.form-control textarea {
  width: 100%;
  min-height: 80px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.detail-form {
  margin: 0;
}

.detail-form .form-item {
  margin-bottom: 16px;
}

.detail-form .form-item.full-width {
  flex-direction: column;
  align-items: flex-start;
}

.detail-form .form-item.full-width .form-label {
  margin-bottom: 8px;
}

.detail-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
}

.detail-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.detail-form .form-control {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

.apply-detail {
  padding: 10px 0;
}

.detail-section {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  border-left: 4px solid #409eff;
  padding-left: 12px;
}

.total-amount {
  font-size: 18px;
  font-weight: 600;
  color: #f56c6c;
}

.remark-content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  color: #606266;
  line-height: 1.6;
}

/* 用户选择下拉项样式 */
.user-item {
  padding: 8px 0;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-account {
  font-size: 12px;
  color: #999;
}

.user-dept {
  font-size: 12px;
  color: #999;
}

/* 物料选择下拉项样式 */
.material-item {
  padding: 8px 0;
}

.material-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.material-code {
  font-size: 12px;
  color: #999;
}
</style>
