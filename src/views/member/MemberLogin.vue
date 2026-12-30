<template>
  <div class="ft-container auth-page">
    <div class="ft-panel auth-card">
      <h1 class="auth-title">會員登入</h1>

      <p v-if="isDemo" class="alert alert-warning small" role="note">
        <i class="bi bi-info-circle" aria-hidden="true"></i>
        示範模式：會員帳號只存在這台裝置的瀏覽器，換裝置就看不到。請不要使用你在其他網站的密碼。
      </p>

      <div v-if="isDemo" class="demo-box">
        <div>
          <strong>示範帳號</strong>
          <span class="demo-box__cred"
            >帳號 <code>{{ demo.account }}</code> ／ 密碼
            <code>{{ demo.password }}</code></span
          >
        </div>
        <button
          type="button"
          class="btn btn-sm btn-outline-primary text-nowrap"
          @click="fillDemo"
        >
          帶入
        </button>
      </div>

      <v-form v-slot="{ errors }" @submit="submit">
        <div class="mb-3">
          <label for="login-email" class="form-label">帳號或 Email</label>
          <v-field
            id="login-email"
            v-model="form.email"
            name="email"
            type="text"
            class="form-control form-control-lg"
            rules="required"
            autocomplete="username"
            :class="{ 'is-invalid': errors.email }"
            :label="'帳號或 Email'"
          />
          <error-message name="email" class="invalid-feedback" />
        </div>
        <div class="mb-3">
          <label for="login-password" class="form-label">密碼</label>
          <div class="input-group has-validation">
            <v-field
              id="login-password"
              v-model="form.password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              class="form-control form-control-lg"
              rules="required"
              autocomplete="current-password"
              :class="{ 'is-invalid': errors.password }"
              :label="'密碼'"
            />
            <button
              type="button"
              class="btn btn-outline-secondary"
              :aria-label="showPassword ? '隱藏密碼' : '顯示密碼'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <i
                class="bi"
                :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"
                aria-hidden="true"
              ></i>
            </button>
            <error-message name="password" class="invalid-feedback" />
          </div>
        </div>

        <p v-if="error" class="text-danger" role="alert">{{ error }}</p>

        <button
          type="submit"
          class="btn btn-primary btn-lg w-100"
          :disabled="loading"
        >
          <span
            v-if="loading"
            class="spinner-border spinner-border-sm me-1"
            aria-hidden="true"
          ></span>
          登入
        </button>
      </v-form>

      <p class="auth-foot">
        還沒有帳號？
        <router-link :to="{ path: '/member/register', query: $route.query }"
          >立即註冊</router-link
        >
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IS_DEMO as isDemo, DEMO_ACCOUNT as demo } from '@/methods/memberAuth'
import { useMemberStore } from '@/stores/member'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const memberStore = useMemberStore()
const toast = useToastStore()

const form = ref({ email: '', password: '' })
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

function fillDemo() {
  form.value.email = demo.account
  form.value.password = demo.password
  error.value = ''
}

async function submit() {
  loading.value = true
  error.value = ''
  try {
    const member = await memberStore.login(form.value)
    router.replace(route.query.redirect || '/member')
    toast.push({ style: 'success', title: `歡迎回來，${member.name}` })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
@import './auth';

.demo-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-4);
  padding: var(--ft-space-3) var(--ft-space-4);
  border: 1px dashed var(--ft-green);
  border-radius: var(--ft-radius);
  background: var(--ft-green-soft);
  font-size: 0.875rem;
}
.demo-box__cred {
  display: block;
  margin-top: 2px;

  code {
    color: var(--ft-green-dark);
    font-size: 0.9375rem;
    font-weight: 700;
  }
}
</style>
