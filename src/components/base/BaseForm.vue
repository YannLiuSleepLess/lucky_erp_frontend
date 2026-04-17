<template>
  <div class="base-form">
    <el-form
      :model="model"
      :rules="rules"
      ref="formRef"
      :label-position="labelPosition"
      :label-width="labelWidth"
      :inline="inline"
      :size="size"
      :disabled="disabled"
      :validate-on-rule-change="validateOnRuleChange"
      :status-icon="statusIcon"
    >
      <slot></slot>
    </el-form>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// 定义属性
const props = defineProps({
  // 表单数据
  model: {
    type: Object,
    default: () => {},
  },
  // 表单验证规则
  rules: {
    type: Object,
    default: () => {},
  },
  // 表单引用
  formRef: {
    type: String,
    default: 'form',
  },
  // 标签位置
  labelPosition: {
    type: String,
    default: 'right',
    validator: (value) => ['left', 'right', 'top'].includes(value),
  },
  // 标签宽度
  labelWidth: {
    type: [String, Number],
    default: '100px',
  },
  // 是否行内表单
  inline: {
    type: Boolean,
    default: false,
  },
  // 表单大小
  size: {
    type: String,
    default: 'default',
    validator: (value) => ['large', 'default', 'small'].includes(value),
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false,
  },
  // 验证规则改变时是否重新验证
  validateOnRuleChange: {
    type: Boolean,
    default: true,
  },
  // 是否显示校验状态图标
  statusIcon: {
    type: Boolean,
    default: false,
  },
});

// 定义暴露的方法
const formRef = ref(null);

defineExpose({
  // 验证表单
  validate: (callback) => {
    return formRef.value.validate(callback);
  },
  // 重置表单
  resetFields: () => {
    formRef.value.resetFields();
  },
  // 清除表单验证状态
  clearValidate: (props) => {
    formRef.value.clearValidate(props);
  },
});
</script>

<style scoped>
.base-form {
  width: 100%;
}
</style>
