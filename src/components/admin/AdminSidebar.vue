<template>
  <nav class="side" aria-label="後台選單">
    <router-link to="/dashboard" class="side__brand">
      <i class="bi bi-cup-hot-fill" aria-hidden="true"></i>
      <span>霧泊茶間 <small>管理後台</small></span>
    </router-link>

    <ul class="side__menu">
      <li v-for="m in menu" :key="m.to">
        <router-link :to="m.to" class="side__link" @click="$emit('navigate')">
          <i class="bi" :class="m.icon" aria-hidden="true"></i> {{ m.label }}
        </router-link>
      </li>
    </ul>

    <div class="side__foot">
      <router-link to="/" class="side__link" target="_blank" rel="noopener">
        <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> 查看商店
      </router-link>
      <button type="button" class="side__link" @click="$emit('logout')">
        <i class="bi bi-box-arrow-left" aria-hidden="true"></i> 登出
      </button>
    </div>
  </nav>
</template>

<script setup>
defineEmits(['logout', 'navigate'])

const menu = [
  { to: '/dashboard/products', label: '產品管理', icon: 'bi-box-seam' },
  { to: '/dashboard/orders', label: '訂單管理', icon: 'bi-receipt' },
  { to: '/dashboard/coupons', label: '優惠券', icon: 'bi-ticket-perforated' },
]
</script>

<style scoped lang="scss">
.side {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--ft-space-4) var(--ft-space-3);
  background: #18201c;
  color: #cfd6d1;
}
.side__brand {
  display: flex;
  align-items: center;
  gap: var(--ft-space-2);
  margin-bottom: var(--ft-space-5);
  padding: 0 var(--ft-space-2);
  color: #fff;
  font-family: Georgia, 'Noto Serif TC', serif;
  font-size: 1.25rem;
  font-weight: 700;
  text-decoration: none;

  .bi {
    font-size: 1.5rem;
    color: #7fc4a0;
  }
  small {
    display: block;
    font-family: var(--bs-body-font-family);
    font-size: 0.75rem;
    font-weight: 400;
    color: #9aa59e;
  }
}
.side__menu {
  flex: 1;
  margin: 0;
  padding: 0;
  list-style: none;
}
.side__link {
  display: flex;
  align-items: center;
  gap: var(--ft-space-3);
  width: 100%;
  min-height: 44px;
  margin-bottom: var(--ft-space-1);
  padding: 0 var(--ft-space-3);
  border: 0;
  border-radius: var(--ft-radius);
  background: none;
  color: inherit;
  font-size: 0.9375rem;
  text-align: left;
  text-decoration: none;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
  }
  &.router-link-active {
    background: var(--ft-green);
    color: #fff;
    font-weight: 500;
  }
}
.side__foot {
  padding-top: var(--ft-space-3);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}
</style>
