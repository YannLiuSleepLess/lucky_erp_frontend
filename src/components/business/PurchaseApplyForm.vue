<template>
  <div class="purchase-apply-form">
    <BaseForm :model="form" :rules="rules" ref="formRef">
      <el-form-item label="申请编号" prop="applyNo">
        <el-input v-model="form.applyNo" placeholder="系统自动生成" disabled />
      </el-form-item>

      <el-form-item label="申请人" prop="applicantId">
        <el-autocomplete
          v-model="form.applicantName"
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
        <input type="hidden" v-model="form.applicantId" />
      </el-form-item>

      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          placeholder="请输入备注"
        />
      </el-form-item>

      <el-form-item label="申请明细" prop="items">
        <el-table :data="form.items" style="width: 100%">
          <el-table-column prop="materialId" label="物料">
            <template #default="scope">
              <el-autocomplete
                v-model="scope.row.materialName"
                :fetch-suggestions="queryMaterials"
                placeholder="请输入物料名称或编码"
                :trigger-on-focus="true"
                @select="(item) => handleSelectMaterial(item, scope)"
              >
                <template #default="{ item }">
                  <div class="material-item">
                    <div class="material-name">{{ item.materialName }}</div>
                    <div class="material-code">
                      编码: {{ item.materialCode }}
                    </div>
                  </div>
                </template>
              </el-autocomplete>
            </template>
          </el-table-column>
          <el-table-column prop="applyQuantity" label="申请数量">
            <template #default="scope">
              <el-input
                v-model.number="scope.row.applyQuantity"
                type="number"
                placeholder="请输入数量"
                min="0"
                @input="handleQuantityInput(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="purpose" label="用途">
            <template #default="scope">
              <el-input v-model="scope.row.purpose" placeholder="请输入用途" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="scope">
              <el-button link class="danger" @click="removeItem(scope.$index)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <el-button
          type="primary"
          size="small"
          @click="addItem"
          style="margin-top: 10px"
          >+ 添加明细</el-button
        >
      </el-form-item>
    </BaseForm>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import BaseForm from '../base/BaseForm.vue';
import { userApi } from '../../api';
import { materialApi } from '../../api';

// 定义属性
const props = defineProps({
  // 表单数据
  modelValue: {
    type: Object,
    default: () => ({
      id: '',
      applyNo: '',
      applicantId: '',
      applicantName: '',
      remark: '',
      items: [],
    }),
  },
});

// 定义事件
const emit = defineEmits(['update:modelValue']);

// 表单引用
const formRef = ref(null);

// 表单数据
const form = ref({
  id: props.modelValue?.id || '',
  applyNo: props.modelValue?.applyNo || '',
  applicantId: props.modelValue?.applicantId || '',
  applicantName: props.modelValue?.applicantName || '',
  remark: props.modelValue?.remark || '',
  items: [...(props.modelValue?.items || [])],
});

// 监听modelValue变化
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      form.value = {
        ...newValue,
        items: [...(newValue.items || [])]
      };
    }
  }
);

// 表单验证规则
const rules = {
  applicantId: [{ required: true, message: '请选择申请人', trigger: 'blur' }],
  items: [
    {
      required: true,
      message: '请添加申请明细',
      trigger: 'blur',
    },
  ],
};

// 处理数量输入
const handleQuantityInput = (item) => {
  if (item.applyQuantity < 0) {
    item.applyQuantity = 0;
  }
};

// 验证明细项
const validateItems = () => {
  for (const item of form.value.items) {
    if (!item.materialId) {
      ElMessage.error('请选择物料');
      return false;
    }
    if (!item.applyQuantity || item.applyQuantity <= 0) {
      ElMessage.error('申请数量必须大于0');
      return false;
    }
  }
  return true;
};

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
  form.value.applicantName = item.name;
  form.value.applicantId = item.id;
  emit('update:modelValue', form.value);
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

// 选择物料
const handleSelectMaterial = (item, scope) => {
  scope.row.materialId = item.id;
  scope.row.materialName = item.materialName;
  emit('update:modelValue', form.value);
};

// 添加明细
const addItem = () => {
  form.value.items.push({
    materialId: '',
    materialName: '',
    applyQuantity: '',
    purpose: '',
  });
  emit('update:modelValue', form.value);
};

// 删除明细
const removeItem = (index) => {
  form.value.items.splice(index, 1);
  emit('update:modelValue', form.value);
};

// 验证表单
defineExpose({
  validate: (callback) => {
    if (typeof callback === 'function') {
      formRef.value.validate((valid) => {
        if (valid) {
          const itemsValid = validateItems();
          callback(itemsValid);
        } else {
          callback(false);
        }
      });
    } else {
      return new Promise((resolve) => {
        formRef.value.validate((valid) => {
          if (valid) {
            const itemsValid = validateItems();
            resolve(itemsValid);
          } else {
            resolve(false);
          }
        });
      });
    }
  },
  resetFields: () => {
    formRef.value.resetFields();
  },
  getFormData: () => {
    return form.value;
  },
});
</script>

<style scoped>
.purchase-apply-form {
  width: 100%;
}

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
