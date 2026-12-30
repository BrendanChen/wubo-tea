<template>
  <header class="shop-header">
    <!-- 桌機頂部細條 -->
    <div class="topbar d-none d-lg-block">
      <div class="ft-container topbar__inner">
        <nav class="topbar__links" aria-label="輔助連結">
          <router-link to="/about">關於霧泊茶間</router-link>
          <router-link to="/faq">常見問題</router-link>
        </nav>
        <nav class="topbar__links" aria-label="帳號">
          <template v-if="member">
            <router-link to="/member">
              <i class="bi bi-person-circle" aria-hidden="true"></i>
              {{ member.name }}
            </router-link>
            <button type="button" class="topbar__btn" @click="logoutMember">
              登出
            </button>
          </template>
          <template v-else>
            <router-link to="/member/register">註冊</router-link>
            <router-link to="/member/login">登入</router-link>
          </template>
          <router-link to="/login" class="topbar__admin">
            <i class="bi bi-shop" aria-hidden="true"></i> 管理後台
          </router-link>
        </nav>
      </div>
    </div>

    <!-- 主列：Logo、搜尋、購物車 -->
    <div class="mainbar">
      <div class="ft-container mainbar__inner">
        <router-link to="/" class="brand" aria-label="霧泊茶間 首頁">
          <i class="bi bi-cup-hot-fill brand__icon" aria-hidden="true"></i>
          <span class="brand__text">霧泊茶間</span>
        </router-link>

        <form class="search" role="search" @submit.prevent="search">
          <label for="shop-search" class="visually-hidden">搜尋商品</label>
          <input
            id="shop-search"
            v-model.trim="keyword"
            type="search"
            class="search__input"
            placeholder="搜尋茶品，例如：烏龍"
            autocomplete="off"
          />
          <button type="submit" class="search__btn" aria-label="搜尋">
            <i class="bi bi-search" aria-hidden="true"></i>
          </button>
        </form>

        <router-link
          to="/cart"
          class="cart"
          :aria-label="cartCount ? `購物車，${cartCount} 項商品` : '購物車'"
        >
          <i class="bi bi-cart3" aria-hidden="true"></i>
          <span v-if="cartCount > 0" class="cart__badge" aria-hidden="true">{{
            cartCount > 99 ? '99+' : cartCount
          }}</span>
        </router-link>
      </div>

      <!-- 桌機：搜尋列下方的熱門分類 -->
      <div class="ft-container d-none d-lg-block">
        <nav class="quick-cats" aria-label="熱門分類">
          <router-link
            v-for="c in categories"
            :key="c.value"
            :to="{ path: '/products', query: { category: c.value } }"
            >{{ c.label }}</router-link
          >
          <router-link to="/products">全部商品</router-link>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { categories } from '@/methods/categories'
import { useCartStore } from '@/stores/cart'
import { useMemberStore } from '@/stores/member'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const memberStore = useMemberStore()
const toast = useToastStore()

const keyword = ref('')
const cartCount = computed(() => cart.count)
const member = computed(() => memberStore.member)

watch(
  () => route.query.q,
  (q) => {
    keyword.value = q || ''
  },
  { immediate: true },
)

function search() {
  const query = keyword.value ? { q: keyword.value } : {}
  router.push({ path: '/products', query })
}

function logoutMember() {
  memberStore.logout()
  toast.push({ style: 'success', title: '已登出' })
}
</script>

<style scoped lang="scss">
.shop-header {
  position: sticky;
  top: 0;
  z-index: 1030;
  background: var(--ft-green);
  color: #fff;
}

a {
  color: inherit;
  text-decoration: none;
}

// ---- 頂部細條 ----
.topbar {
  font-size: 0.8125rem;
  background: var(--ft-green-dark);
}
.topbar__inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 28px;
}
.topbar__links {
  display: flex;
  align-items: center;
  gap: var(--ft-space-4);

  a:hover {
    text-decoration: underline;
  }
}
.topbar__btn {
  border: 0;
  background: none;
  color: inherit;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
}
.topbar__admin {
  padding-left: var(--ft-space-4);
  border-left: 1px solid rgba(255, 255, 255, 0.35);
}

// ---- 主列 ----
.mainbar__inner {
  display: flex;
  align-items: center;
  gap: var(--ft-space-3);
  height: 64px;
}

.brand {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--ft-space-2);
  flex-shrink: 0;
  white-space: nowrap;

  @media (max-width: 991.98px) {
    &::after {
      position: absolute;
      inset: 50% auto auto 50%;
      width: 44px;
      height: 44px;
      transform: translate(-50%, -50%);
      content: '';
    }
  }
}
.brand__icon {
  font-size: 1.5rem;
}
.brand__text {
  display: none;
  font-family: Georgia, 'Noto Serif TC', serif;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.search {
  flex: 1;
  display: flex;
  min-width: 0;
  padding: 3px;
  border-radius: var(--ft-radius-sm);
  background: #fff;
}
.search__input {
  flex: 1;
  min-width: 0;
  border: 0;
  padding: 0 var(--ft-space-3);
  font-size: 0.9375rem;
  color: var(--ft-ink);

  &::placeholder {
    color: var(--ft-muted);
    opacity: 1;
  }

  &:focus {
    outline: none;
  }
}
.search:focus-within {
  outline: 3px solid rgba(255, 255, 255, 0.5);
}
.search__btn {
  position: relative;
  width: 48px;
  min-height: 36px;
  border: 0;
  border-radius: var(--ft-radius-sm);
  background: var(--ft-green);
  color: #fff;

  &::after {
    position: absolute;
    inset: 50% 0 auto;
    height: 44px;
    transform: translateY(-50%);
    content: '';
  }

  &:hover {
    background: var(--ft-green-dark);
  }
}

.cart {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  font-size: 1.625rem;
}
.cart__badge {
  position: absolute;
  top: 2px;
  right: -2px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border: 2px solid var(--ft-green);
  border-radius: 999px;
  background: #fff;
  color: var(--ft-red);
  font-size: 0.6875rem;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}

.quick-cats {
  display: flex;
  align-items: center;
  gap: var(--ft-space-4);
  height: 28px;
  padding-left: calc(170px + var(--ft-space-6));
  font-size: 0.8125rem;
  opacity: 0.9;

  a:hover {
    text-decoration: underline;
  }
}

@media (min-width: 992px) {
  .mainbar__inner {
    gap: var(--ft-space-6);
    height: 56px;
  }
  .brand {
    width: 170px;
    min-height: 44px;
  }
  .brand__text {
    display: inline;
  }
  .brand__icon {
    font-size: 2rem;
  }
  .search {
    max-width: 840px;
  }
  .search__input {
    font-size: 1rem;
  }
  .search__btn {
    width: 64px;
    min-height: 34px;
  }
}
</style>
