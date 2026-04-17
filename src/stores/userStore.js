import { defineStore } from 'pinia';

// 用户状态管理
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('user')) || null,
    isLoggedIn: !!localStorage.getItem('token'),
  }),

  getters: {
    getToken: (state) => state.token,
    getUserInfo: (state) => state.userInfo,
    getIsLoggedIn: (state) => state.isLoggedIn,
  },

  actions: {
    // 设置用户信息
    setUserInfo(userInfo) {
      this.userInfo = userInfo;
      localStorage.setItem('user', JSON.stringify(userInfo));
    },

    // 设置token
    setToken(token) {
      this.token = token;
      this.isLoggedIn = true;
      localStorage.setItem('token', token);
    },

    // 清除用户信息
    clearUserInfo() {
      this.userInfo = null;
      this.token = '';
      this.isLoggedIn = false;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },

    // 登录
    login(token, userInfo) {
      this.setToken(token);
      this.setUserInfo(userInfo);
    },

    // 登出
    logout() {
      this.clearUserInfo();
    },
  },
});
