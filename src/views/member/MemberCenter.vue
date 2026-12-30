<template>
  <div class="ft-container member-page">
    <section class="ft-panel profile" aria-labelledby="member-title">
      <span class="avatar" aria-hidden="true">{{ initial }}</span>
      <div class="flex-fill">
        <h1 id="member-title" class="profile__name">{{ member.name }}</h1>
        <p class="profile__email">{{ member.email }}</p>
      </div>
      <button
        type="button"
        class="btn btn-outline-secondary btn-sm text-nowrap"
        @click="logout"
      >
        登出
      </button>
    </section>

    <section class="ft-panel orders" aria-labelledby="orders-title">
      <h2 id="orders-title" class="ft-section-title mb-3">我的訂單</h2>
      <div v-if="!member.orders.length" class="ft-state py-4">
        <i class="bi bi-receipt" aria-hidden="true"></i>
        <p>還沒有訂單</p>
        <router-link to="/products" class="btn btn-primary">去逛逛</router-link>
      </div>
      <ul v-else class="order-list">
        <li v-for="o in member.orders" :key="o.id">
          <router-link :to="`/checkout/${o.id}`">
            <span>
              <strong>訂單 {{ o.id.slice(-8) }}</strong>
              <small>{{ new Date(o.at).toLocaleString('zh-TW') }}</small>
            </span>
            <i class="bi bi-chevron-right" aria-hidden="true"></i>
          </router-link>
        </li>
      </ul>
      <p v-if="isDemo" class="small text-secondary mt-3 mb-0">
        示範模式：這裡只列出在這台裝置登入時下的訂單。
      </p>
    </section>

    <nav class="ft-panel links" aria-label="其他">
      <router-link to="/cart"
        ><i class="bi bi-cart3" aria-hidden="true"></i> 購物車</router-link
      >
      <router-link to="/faq"
        ><i class="bi bi-question-circle" aria-hidden="true"></i>
        常見問題</router-link
      >
      <router-link to="/login"
        ><i class="bi bi-shop" aria-hidden="true"></i> 管理後台</router-link
      >
    </nav>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { IS_DEMO as isDemo } from '@/methods/memberAuth'
import { useMemberStore } from '@/stores/member'
import { useToastStore } from '@/stores/toast'

const router = useRouter()
const memberStore = useMemberStore()
const toast = useToastStore()

// 進入頁面時的資料。登出後到離開頁面前，畫面內容維持不變
const member = memberStore.member || { name: '', email: '', orders: [] }
const initial = (member.name || '?').slice(0, 1).toUpperCase()

function logout() {
  memberStore.logout()
  toast.push({ style: 'success', title: '已登出' })
  router.push('/')
}
</script>

<style scoped lang="scss">
.member-page {
  display: grid;
  gap: var(--ft-space-4);
  max-width: 720px;
  padding-top: var(--ft-space-4);
}
.profile {
  display: flex;
  align-items: center;
  gap: var(--ft-space-4);
  padding: var(--ft-space-5);
}
.avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--ft-green);
  color: #fff;
  font-size: 1.5rem;
  font-weight: 700;
}
.profile__name {
  margin: 0;
  font-size: 1.25rem;
}
.profile__email {
  margin: 0;
  color: var(--ft-muted);
  word-break: break-all;
}
.orders {
  padding: var(--ft-space-4);
}
.order-list {
  margin: 0;
  padding: 0;
  list-style: none;

  a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--ft-space-3) 0;
    border-bottom: 1px solid var(--ft-line);
    color: var(--ft-ink);
    text-decoration: none;
  }
  small {
    display: block;
    color: var(--ft-muted);
  }
}
.links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);

  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ft-space-1);
    padding: var(--ft-space-4) var(--ft-space-2);
    color: var(--ft-ink);
    font-size: 0.875rem;
    text-decoration: none;

    .bi {
      font-size: 1.5rem;
      color: var(--ft-green);
    }
  }
}
</style>
