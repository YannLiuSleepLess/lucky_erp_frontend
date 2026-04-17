// 表单处理组合式函数
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';

/**
 * 表单处理组合式函数
 * @param {Object} initialForm - 初始表单数据
 * @param {Object} rules - 表单验证规则
 * @returns {Object} - 包含表单相关状态和方法的对象
 */
export function useForm(initialForm = {}, rules = {}) {
  const form = reactive({ ...initialForm });
  const formRef = ref(null);
  const loading = ref(false);

  /**
   * 验证表单
   * @returns {Promise} - 验证结果
   */
  const validate = () => {
    return new Promise((resolve, reject) => {
      if (!formRef.value) {
        reject(new Error('表单引用未设置'));
        return;
      }

      formRef.value.validate((valid, fields) => {
        if (valid) {
          resolve(true);
        } else {
          reject(fields);
        }
      });
    });
  };

  /**
   * 重置表单
   */
  const resetFields = () => {
    if (formRef.value) {
      formRef.value.resetFields();
    }
  };

  /**
   * 清除表单验证状态
   * @param {Array} props - 要清除的字段
   */
  const clearValidate = (props) => {
    if (formRef.value) {
      formRef.value.clearValidate(props);
    }
  };

  /**
   * 提交表单
   * @param {Function} submitFn - 提交函数
   * @param {Object} extraData - 额外数据
   * @returns {Promise} - 提交结果
   */
  const submit = async (submitFn, extraData = {}) => {
    try {
      await validate();
      loading.value = true;

      const result = await submitFn({ ...form, ...extraData });
      ElMessage.success('操作成功');
      return result;
    } catch (error) {
      if (error !== false) {
        ElMessage.error('操作失败');
      }
      throw error;
    } finally {
      loading.value = false;
    }
  };

  /**
   * 设置表单数据
   * @param {Object} data - 表单数据
   */
  const setFormData = (data) => {
    Object.assign(form, data);
  };

  /**
   * 重置表单数据
   */
  const resetFormData = () => {
    Object.assign(form, initialForm);
  };

  return {
    form,
    formRef,
    loading,
    validate,
    resetFields,
    clearValidate,
    submit,
    setFormData,
    resetFormData,
  };
}
