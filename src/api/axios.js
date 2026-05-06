import axios from 'axios';
import { getTenantCustomId } from '../utils/tenant';
import router from '../router';
import { ElMessage } from 'element-plus';

// 递归处理对象中的大数字
function processBigNumbers(obj) {
  if (typeof obj === 'number' && Math.abs(obj) > 9007199254740991) {
    return String(obj);
  } else if (Array.isArray(obj)) {
    return obj.map((item) => processBigNumbers(item));
  } else if (typeof obj === 'object' && obj !== null) {
    const result = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        result[key] = processBigNumbers(obj[key]);
      }
    }
    return result;
  }
  return obj;
}

// 创建axios实例
const service = axios.create({
  baseURL: '/', // API基础路径
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json',
  },
  // 自定义响应转换，处理大数字精度问题
  transformResponse: [
    function (data) {
      // 检查是否为字符串
      if (typeof data === 'string') {
        try {
          // 使用正则表达式将大数字转换为字符串，避免JSON.parse时精度丢失
          // 处理id字段的大数字
          let processedData = data.replace(/"id":(\d{17,})/g, '"id":"$1"');
          // 处理tenantId字段的大数字
          processedData = processedData.replace(
            /"tenantId":(\d{17,})/g,
            '"tenantId":"$1"'
          );
          // 处理parentId字段的大数字
          processedData = processedData.replace(
            /"parentId":(\d{17,})/g,
            '"parentId":"$1"'
          );

          // 解析处理后的JSON
          const parsedData = JSON.parse(processedData);
          return parsedData;
        } catch (e) {
          // 解析失败，返回原始数据
          return data;
        }
      }
      return data;
    },
  ],
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 获取token
    const token = localStorage.getItem('token');

    // 判断是否为获取租户列表（公共接口，不需要token和租户ID）
    const isGetTenantList =
      config.url === '/api/auth/tenant' &&
      config.method.toLowerCase() === 'get';

    // 判断是否为租户写操作（新增/修改/删除租户）
    const isTenantWriteOperation =
      config.url.includes('/api/auth/tenant') &&
      ['post', 'put', 'delete'].includes(config.method.toLowerCase());

    // 公共接口（获取租户列表）：不传递租户ID和token
    if (isGetTenantList) {
      return config;
    }

    // 租户写操作：只传递token，不传递租户ID
    if (isTenantWriteOperation) {
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      return config;
    }

    // 其他接口：添加租户ID请求头（值为tenantCustomId）
    const tenantCustomId = getTenantCustomId();
    if (tenantCustomId) {
      config.headers['X-Tenant-Id'] = tenantCustomId;
    }

    // 添加token到请求头
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    const res = response.data;

    // 统一处理业务错误
    if (res.code !== 200) {
      // 处理特定错误码
      switch (res.code) {
        case 401:
          // 未授权，清除登录状态并跳转登录页
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          router.push('/login');
          // 创建错误对象并设置消息
          const authError = new Error(res.msg || '登录已过期，请重新登录');
          authError.code = res.code;
          throw authError;
        case 403:
          // 无权限
          const forbiddenError = new Error(res.msg || '无权限访问该资源');
          forbiddenError.code = res.code;
          throw forbiddenError;
        case 404:
          // 租户不存在
          let errorMsg;
          if (res.msg && res.msg.includes('租户')) {
            errorMsg = '租户不存在或已禁用';
          } else {
            errorMsg = '请求的资源不存在';
          }
          const notFoundError = new Error(res.msg || errorMsg);
          notFoundError.code = res.code;
          throw notFoundError;
        default:
          const businessError = new Error(res.msg || '业务处理失败');
          businessError.code = res.code;
          throw businessError;
      }
    }

    return res;
  },
  (error) => {
    console.error('响应错误:', error);

    // 处理HTTP错误
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Token过期或无效
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          router.push('/login');
          // 创建错误对象并设置消息
          const authError = new Error('登录已过期，请重新登录');
          authError.status = status;
          return Promise.reject(authError);
        case 403:
          const forbiddenError = new Error('禁止访问');
          forbiddenError.status = status;
          return Promise.reject(forbiddenError);
        case 404:
          const notFoundError = new Error('请求的资源不存在');
          notFoundError.status = status;
          return Promise.reject(notFoundError);
        case 500:
          const serverError = new Error('服务器内部错误');
          serverError.status = status;
          return Promise.reject(serverError);
        default:
          const httpError = new Error(`HTTP错误: ${status}`);
          httpError.status = status;
          return Promise.reject(httpError);
      }
    } else if (error.request) {
      const networkError = new Error('网络错误，请检查网络连接');
      return Promise.reject(networkError);
    } else {
      const requestError = new Error('请求失败，请稍后重试');
      return Promise.reject(requestError);
    }
  }
);

export default service;
