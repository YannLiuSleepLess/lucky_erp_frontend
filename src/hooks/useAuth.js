// 认证相关的自定义钩子
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/userStore';

/**
 * 认证相关的自定义钩子
 * @returns {Object} - 包含认证相关状态和方法的对象
 */
export function useAuth() {
  const router = useRouter();
  const userStore = useUserStore();

  // 是否已登录
  const isLoggedIn = computed(() => userStore.isLoggedIn);

  // 用户信息
  const userInfo = computed(() => userStore.userInfo);

  // token
  const token = computed(() => userStore.token);

  /**
   * 登录
   * @param {String} token - 认证token
   * @param {Object} userInfo - 用户信息
   */
  const login = (token, userInfo) => {
    userStore.login(token, userInfo);
  };

  /**
   * 登出
   */
  const logout = () => {
    userStore.logout();
    router.push('/login');
  };

  /**
   * 检查是否已登录
   * @returns {Boolean} - 是否已登录
   */
  const checkLogin = () => {
    return userStore.isLoggedIn;
  };

  /**
   * 要求登录
   * @returns {Boolean} - 是否已登录
   */
  const requireLogin = () => {
    if (!userStore.isLoggedIn) {
      router.push('/login');
      return false;
    }
    return true;
  };

  return {
    isLoggedIn,
    userInfo,
    token,
    login,
    logout,
    checkLogin,
    requireLogin,
  };
}
