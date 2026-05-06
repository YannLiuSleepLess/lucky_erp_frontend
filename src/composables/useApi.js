// API调用组合式函数
import { ref, reactive, onUnmounted } from 'vue';
import { ElMessage } from 'element-plus';

/**
 * API调用组合式函数
 * @param {Function} apiFn - API函数
 * @returns {Object} - 包含loading、error、data和execute方法的对象
 */
export function useApi(apiFn) {
  const loading = ref(false);
  const error = ref(null);
  const data = ref(null);
  const isMounted = ref(true);

  // 组件卸载时设置isMounted为false
  onUnmounted(() => {
    isMounted.value = false;
  });

  /**
   * 执行API调用
   * @param {Object} params - API参数
   * @returns {Promise} - API调用结果
   */
  const execute = async (params = {}) => {
    if (!isMounted.value) return;

    loading.value = true;
    error.value = null;

    try {
      const result = await apiFn(params);
      if (isMounted.value) {
        data.value = result;
      }
      return result;
    } catch (err) {
      if (isMounted.value) {
        error.value = err;
        ElMessage.error(err.message || '请求失败');
      }
      throw err;
    } finally {
      if (isMounted.value) {
        loading.value = false;
      }
    }
  };

  return {
    loading,
    error,
    data,
    execute,
  };
}

/**
 * 分页API调用组合式函数
 * @param {Function} apiFn - 分页API函数
 * @returns {Object} - 包含分页相关状态和方法的对象
 */
export function usePaginationApi(apiFn) {
  const loading = ref(false);
  const error = ref(null);
  const data = ref(null);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(10);
  const isMounted = ref(true);

  // 组件卸载时设置isMounted为false
  onUnmounted(() => {
    isMounted.value = false;
  });

  /**
   * 执行分页API调用
   * @param {Object} params - 额外参数
   * @returns {Promise} - API调用结果
   */
  const execute = async (params = {}) => {
    if (!isMounted.value) return;

    loading.value = true;
    error.value = null;

    try {
      const result = await apiFn({
        page: currentPage.value,
        size: pageSize.value,
        ...params,
      });
      
      if (isMounted.value) {
        data.value = result;
        if (result?.data?.total !== undefined) {
          total.value = Number(result.data.total);
        }
      }
      return result;
    } catch (err) {
      if (isMounted.value) {
        error.value = err;
        ElMessage.error(err.message || '请求失败');
      }
      throw err;
    } finally {
      if (isMounted.value) {
        loading.value = false;
      }
    }
  };

  /**
   * 页码变化处理
   * @param {Number} page - 新页码
   */
  const handleCurrentChange = (page) => {
    if (!isMounted.value) return;
    currentPage.value = page;
    execute();
  };

  /**
   * 每页条数变化处理
   * @param {Number} size - 新每页条数
   */
  const handleSizeChange = (size) => {
    if (!isMounted.value) return;
    pageSize.value = size;
    currentPage.value = 1;
    execute();
  };

  /**
   * 重置分页
   */
  const resetPagination = () => {
    if (!isMounted.value) return;
    currentPage.value = 1;
    pageSize.value = 10;
  };

  return {
    loading,
    error,
    data,
    total,
    currentPage,
    pageSize,
    execute,
    handleCurrentChange,
    handleSizeChange,
    resetPagination,
  };
}
