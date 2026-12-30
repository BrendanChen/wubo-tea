<template>
  <main class="admin-login">
    <div class="card-login">
      <router-link to="/" class="brand">
        <i class="bi bi-cup-hot-fill" aria-hidden="true"></i> 霧泊茶間
      </router-link>
      <h1 class="title">管理後台登入</h1>

      <form novalidate @submit.prevent="signIn">
        <div class="mb-3">
          <label for="inputEmail" class="form-label">管理員 Email</label>
          <input
            id="inputEmail"
            v-model.trim="user.username"
            type="email"
            class="form-control form-control-lg"
            autocomplete="username"
            required
          />
        </div>
        <div class="mb-4">
          <label for="inputPassword" class="form-label">密碼</label>
          <input
            id="inputPassword"
            v-model="user.password"
            type="password"
            class="form-control form-control-lg"
            autocomplete="current-password"
            required
          />
        </div>

        <p v-if="error" class="alert alert-danger py-2" role="alert">
          {{ error }}
        </p>

        <button
          class="btn btn-primary btn-lg w-100"
          type="submit"
          :disabled="isLoading || !user.username || !user.password"
        >
          <span
            v-if="isLoading"
            class="spinner-border spinner-border-sm me-1"
            aria-hidden="true"
          ></span>
          登入
        </button>
      </form>

      <router-link to="/" class="back">
        <i class="bi bi-arrow-left" aria-hidden="true"></i> 回到商店
      </router-link>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { rootUrl } from '@/methods/api'

const router = useRouter()

const user = ref({ username: '', password: '' })
const isLoading = ref(false)
const error = ref('')

function signIn() {
  isLoading.value = true
  error.value = ''
  axios
    .post(rootUrl('admin/signin'), user.value)
    .then((res) => {
      if (res.data.success) {
        const { token, expired } = res.data
        document.cookie = `hexToken=${token}; expires=${new Date(expired)}`
        router.push('/dashboard/products')
      } else {
        error.value = res.data.message || '帳號或密碼錯誤'
      }
    })
    .catch(() => {
      error.value = '登入失敗，請檢查帳號密碼或網路連線'
    })
    .finally(() => {
      isLoading.value = false
    })
}
</script>

<style scoped lang="scss">
.admin-login {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: var(--ft-space-4);
  background: linear-gradient(
    160deg,
    var(--ft-green-dark),
    var(--ft-green) 60%,
    #4d8a6c
  );
}
.card-login {
  width: 100%;
  max-width: 400px;
  padding: var(--ft-space-6) var(--ft-space-5);
  border-radius: var(--ft-radius-lg);
  background: #fff;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
}
.brand {
  display: inline-flex;
  gap: var(--ft-space-2);
  color: var(--ft-green);
  font-family: Georgia, 'Noto Serif TC', serif;
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-decoration: none;
}
.title {
  margin: var(--ft-space-2) 0 var(--ft-space-5);
  font-size: 1.25rem;
  color: var(--ft-muted);
  font-weight: 500;
}
.back {
  display: block;
  margin-top: var(--ft-space-4);
  text-align: center;
  font-size: 0.875rem;
}
</style>
