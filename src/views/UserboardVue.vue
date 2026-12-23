<template>
  <a href="#main" class="skip-link" @click.prevent="focusMain">跳到主要內容</a>
  <ShopHeader />
  <ToastMessages />

  <main
    id="main"
    ref="main"
    tabindex="-1"
    class="shop-main"
    :class="{ 'has-tabbar': showTabBar }"
  >
    <router-view />
  </main>

  <ShopFooter />
  <TeaChat />
  <MobileTabBar v-if="showTabBar" />
</template>

<script>
import emitter from '@/methods/emitter'
import { registerShopTools } from '@/methods/webmcpTools'
import ShopHeader from '@/components/shop/ShopHeader.vue'
import TeaChat from '@/components/shop/TeaChat.vue'
import ShopFooter from '@/components/shop/ShopFooter.vue'
import MobileTabBar from '@/components/shop/MobileTabBar.vue'
import ToastMessages from '@/components/ToastMessages.vue'

// 前台版型：頂部列 + 內容 + 頁尾 + 手機底部選單
export default {
  components: { ShopHeader, ShopFooter, MobileTabBar, ToastMessages, TeaChat },
  provide() {
    return { emitter }
  },
  computed: {
    // 商品頁、購物車、結帳頁底部有自己的固定按鈕列，就不顯示底部選單
    showTabBar() {
      return !this.$route.meta.ownBottomBar
    },
  },
  created() {
    // 只在前台提供 WebMCP 工具，進入後台或管理員登入頁就撤銷
    this.removeShopTools = registerShopTools()
  },
  beforeUnmount() {
    this.removeShopTools()
  },
  methods: {
    focusMain() {
      this.$refs.main.focus()
    },
  },
}
</script>

<style lang="scss">
// 非 scoped：讓手機底部選單 / 固定按鈕列不會蓋住頁尾內容
.shop-main {
  min-height: 60vh;
  outline: none;
}
.shop-main.has-tabbar ~ .shop-footer {
  padding-bottom: calc(var(--ft-tabbar-h) + 1.5rem);

  @media (min-width: 992px) {
    padding-bottom: 1.5rem;
  }
}

// 有固定按鈕列的頁面（商品頁、購物車），手機版頁尾要多留空間
.shop-main:not(.has-tabbar) ~ .shop-footer {
  @media (max-width: 991.98px) {
    padding-bottom: calc(80px + env(safe-area-inset-bottom));
  }
}

.skip-link {
  position: absolute;
  top: -100px;
  left: 0.5rem;
  z-index: 2000;
  padding: 0.5rem 1rem;
  border-radius: 0 0 0.5rem 0.5rem;
  background: #fff;
  color: var(--ft-green);
  font-weight: 700;

  &:focus {
    top: 0;
  }
}
</style>
