<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <div class="login-logo">ERP</div>
        <h1 class="login-title">分布式进销存ERP</h1>
        <p class="login-subtitle">企业管理解决方案</p>
      </div>

      <form class="login-form">
        <div class="form-group tenant-select">
          <label>租户</label>
          <select v-model="loginForm.tenantCustomId">
            <option value="">请选择租户</option>
            <option
              v-for="tenant in tenantList"
              :key="tenant.id"
              :value="tenant.tenantCustomId"
            >
              {{ tenant.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>用户名</label>
          <div class="input-with-icon">
            <i>👤</i>
            <input
              type="text"
              v-model="loginForm.username"
              placeholder="请输入用户名"
              value="SysAdmin"
            />
          </div>
        </div>

        <div class="form-group">
          <label>密码</label>
          <div class="input-with-icon">
            <i>🔒</i>
            <input
              type="password"
              v-model="loginForm.password"
              placeholder="请输入密码"
              value="123456"
            />
          </div>
        </div>

        <div class="form-group">
          <label>验证码</label>
          <div class="verification-code">
            <div class="input-with-icon" style="flex: 1">
              <i>🔢</i>
              <input
                type="text"
                v-model="loginForm.captcha"
                placeholder="请输入验证码"
              />
            </div>
            <img
              :src="captchaUrl"
              alt="验证码"
              title="点击刷新"
              @click="refreshCaptcha"
            />
          </div>
        </div>

        <div class="form-options">
          <label class="remember-me">
            <input type="checkbox" v-model="loginForm.remember" checked />
            <span>记住我</span>
          </label>
          <span class="forgot-password">忘记密码？</span>
        </div>

        <button type="button" class="login-btn" @click="handleLogin">
          登 录
        </button>

        <div class="other-login">
          <div class="other-login-title">其他登录方式</div>
          <div class="other-login-icons">
            <div
              class="other-login-icon"
              title="企业微信"
              @click="handleOtherLogin('企业微信')"
            >
              📱
            </div>
            <div
              class="other-login-icon"
              title="钉钉"
              @click="handleOtherLogin('钉钉')"
            >
              💬
            </div>
            <div
              class="other-login-icon"
              title="飞书"
              @click="handleOtherLogin('飞书')"
            >
              📧
            </div>
          </div>
        </div>
      </form>

      <div class="login-footer">
        <p class="login-footer-text">还没有账号？<a href="#">立即注册</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { authApi, tenantApi } from '../api/system';
import { initTenant, setTenantCustomId } from '../utils/tenant';

const router = useRouter();

const loginForm = reactive({
  tenantCustomId: '',
  username: 'SysAdmin',
  password: '123456',
  captcha: '',
  remember: true,
});

const captchaUrl = ref('');
const captchaId = ref('');
const loading = ref(false);
const tenantList = ref([]);

const loadTenantList = async () => {
  try {
    const response = await tenantApi.getAll();
    if (response.code === 200) {
      // 适配新的返回值格式，保存租户完整信息
      const tenants = (response.data || []).map((tenant) => ({
        ...tenant,
        id: String(tenant.id),
        name: tenant.tenantName,
      }));

      // 保存到缓存
      localStorage.setItem(
        'tenantList_cache',
        JSON.stringify({
          data: tenants,
          timestamp: Date.now(),
        })
      );

      tenantList.value = tenants;
    }
  } catch (error) {
    console.error('获取租户列表失败:', error);
  }
};

// 初始化验证码
const initCaptcha = async () => {
  try {
    const response = await authApi.getCaptcha();
    if (response.code === 200 && response.data) {
      captchaId.value = response.data.captchaId;
      captchaUrl.value = response.data.image;
    }
  } catch (error) {
    console.error('获取验证码失败:', error);
  }
};

const refreshCaptcha = async () => {
  try {
    const response = await authApi.getCaptcha();
    if (response.code === 200 && response.data) {
      captchaId.value = response.data.captchaId;
      captchaUrl.value = response.data.image;
    }
  } catch (error) {
    console.error('刷新验证码失败:', error);
  }
};

const handleLogin = async () => {
  // 表单验证
  if (!loginForm.tenantCustomId) {
    alert('请选择租户');
    return;
  }
  if (!loginForm.username) {
    alert('请输入用户名');
    return;
  }
  if (!loginForm.password) {
    alert('请输入密码');
    return;
  }
  if (!loginForm.captcha) {
    alert('请输入验证码');
    return;
  }

  try {
    loading.value = true;

    // 调用登录接口，使用新的参数格式
    const response = await authApi.login({
      account: loginForm.username,
      password: loginForm.password,
      tenantCustomId: loginForm.tenantCustomId,
      captchaId: captchaId.value,
      captchaCode: loginForm.captcha,
    });

    // 处理响应
    if (response.code === 200) {
      const { accessToken, user, refreshToken } = response.data;

      // 存储token和用户信息
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));

      // 从登录返回中获取 tenantCustomId，如果不存在则使用选择的租户ID
      const tenantCustomId = user.tenantCustomId || loginForm.tenantCustomId;

      // 初始化租户信息
      initTenant({
        ...user,
        tenantCustomId: tenantCustomId,
      });

      // 跳转到首页
      router.push('/home');
    } else {
      alert(response.msg || '登录失败');
      refreshCaptcha();
    }
  } catch (error) {
    console.error('登录错误:', error);
    refreshCaptcha();
    // 更详细的错误处理
    if (error.response) {
      // 服务器返回错误状态码
      const errorMessage =
        error.response.data?.msg || '登录失败，请检查用户名和密码';
      alert(errorMessage);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      alert('网络错误，请检查网络连接');
    } else {
      // 请求配置出错
      alert('登录失败，请联系管理员');
    }
  } finally {
    loading.value = false;
  }
};

const handleOtherLogin = (type) => {
  console.log(`使用${type}登录`);
  // 这里可以实现具体的第三方登录逻辑
  alert(`使用${type}登录`);
};

// 初始化验证码
initCaptcha();

// 加载租户列表
onMounted(() => {
  loadTenantList();
});
</script>

<style scoped>
body {
  margin: 0;
  padding: 0;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial, sans-serif;
}

.login-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: var(--spacing-md);
  box-sizing: border-box;
  overflow: auto;
}

.login-box {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-lg);
  padding: var(--spacing-xl);
  width: 100%;
  max-width: 400px;
  box-sizing: border-box;
  max-height: 90vh;
  overflow-y: auto;
}

.login-header {
  text-align: center;
  margin-bottom: var(--spacing-lg);
}

.login-logo {
  width: 50px;
  height: 50px;
  background: linear-gradient(
    135deg,
    var(--primary-color) 0%,
    var(--primary-hover) 100%
  );
  border-radius: var(--border-radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--spacing-sm);
  color: var(--white);
  font-size: 24px;
  font-weight: bold;
}

.login-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: var(--spacing-xs);
}

.login-subtitle {
  font-size: var(--font-size-sm);
  color: var(--text-light);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.form-group label {
  font-size: var(--font-size-base);
  color: var(--text-color);
  font-weight: 500;
}

.form-group input,
.form-group select {
  width: 100%;
  height: 40px;
  padding: 0 var(--spacing-md);
  font-size: var(--font-size-base);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  transition: var(--transition);
  background-color: var(--bg-white);
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.input-with-icon {
  position: relative;
}

.input-with-icon input {
  padding-left: 40px;
}

.input-with-icon i {
  position: absolute;
  left: var(--spacing-md);
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
  font-size: 16px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  font-size: var(--font-size-base);
  color: var(--text-secondary);
}

.remember-me input {
  width: 16px;
  height: 16px;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
}

.forgot-password {
  font-size: var(--font-size-base);
  color: var(--primary-color);
  cursor: pointer;
  transition: var(--transition);
}

.forgot-password:hover {
  color: var(--primary-hover);
}

.login-btn {
  width: 100%;
  height: 44px;
  background: linear-gradient(
    135deg,
    var(--primary-color) 0%,
    var(--primary-hover) 100%
  );
  color: var(--white);
  border: none;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-lg);
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
}

.login-btn:active {
  transform: translateY(0);
}

.login-footer {
  text-align: center;
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.login-footer-text {
  font-size: var(--font-size-sm);
  color: var(--text-light);
}

.login-footer-text a {
  color: var(--primary-color);
  margin-left: var(--spacing-xs);
  text-decoration: none;
  transition: var(--transition);
}

.login-footer-text a:hover {
  color: var(--primary-hover);
}

.other-login {
  margin-top: var(--spacing-md);
  text-align: center;
}

.other-login-title {
  font-size: var(--font-size-sm);
  color: var(--text-light);
  margin-bottom: var(--spacing-sm);
  position: relative;
}

.other-login-title::before,
.other-login-title::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 60px;
  height: 1px;
  background-color: var(--border-color);
}

.other-login-title::before {
  left: 20px;
}

.other-login-title::after {
  right: 20px;
}

.other-login-icons {
  display: flex;
  justify-content: center;
  gap: var(--spacing-lg);
}

.other-login-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--bg-color);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition);
  font-size: 18px;
  color: var(--text-secondary);
}

.other-login-icon:hover {
  background-color: var(--primary-color);
  color: var(--white);
}

.verification-code {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
}

.verification-code input {
  flex: 1;
}

.verification-code img {
  width: 100px;
  height: 40px;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  background-color: var(--bg-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-light);
  font-size: var(--font-size-sm);
  border: 1px solid var(--border-color);
  box-sizing: border-box;
}

.verification-code img:hover {
  border-color: var(--primary-color);
}

.tenant-select {
  margin-bottom: 0;
}

.tenant-select select {
  width: 100%;
  height: 40px;
  padding: 0 var(--spacing-md);
  font-size: var(--font-size-base);
  background-color: var(--bg-white);
  cursor: pointer;
}

/* 响应式设计 - 适配不同屏幕尺寸 */
@media (max-width: 768px) {
  .login-container {
    max-width: 90%;
  }

  .login-box {
    padding: var(--spacing-lg);
  }

  .login-title {
    font-size: var(--font-size-xl);
  }

  .login-form {
    gap: var(--spacing-md);
  }

  .other-login-icons {
    gap: var(--spacing-md);
  }

  .other-login-icon {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }

  .verification-code img {
    width: 90px;
    height: 36px;
  }
}

@media (max-width: 576px) {
  .login-container {
    max-width: 95%;
    padding: var(--spacing-sm);
  }

  .login-box {
    padding: var(--spacing-md);
  }

  .login-logo {
    width: 50px;
    height: 50px;
    font-size: 24px;
  }

  .login-title {
    font-size: var(--font-size-lg);
  }

  .login-btn {
    height: 40px;
    font-size: var(--font-size-base);
  }

  .form-group input,
  .form-group select {
    height: 36px;
  }

  .verification-code img {
    width: 80px;
    height: 36px;
  }
}
</style>
