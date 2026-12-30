<template>
  <div class="ft-container cart-page">
    <CheckoutSteps :current="0" />

    <!-- 載入中 -->
    <div v-if="status === 'loading'" class="ft-panel p-4" aria-busy="true">
      <div v-for="n in 3" :key="n" class="d-flex gap-3 mb-3">
        <div class="ft-skeleton" style="width: 80px; height: 80px"></div>
        <div class="flex-fill">
          <div class="ft-skeleton mb-2" style="height: 16px; width: 60%"></div>
          <div class="ft-skeleton" style="height: 16px; width: 30%"></div>
        </div>
      </div>
      <span class="visually-hidden">購物車載入中</span>
    </div>

    <!-- 錯誤 -->
    <div v-else-if="status === 'error'" class="ft-panel ft-state">
      <i class="bi bi-wifi-off" aria-hidden="true"></i>
      <p>購物車載入失敗，請檢查網路連線。</p>
      <button type="button" class="btn btn-outline-primary" @click="getCart()">
        重新載入
      </button>
    </div>

    <!-- 空的 -->
    <div v-else-if="!carts.length" class="ft-panel ft-state cart-page__empty">
      <i class="bi bi-cart-x" aria-hidden="true"></i>
      <p>購物車還是空的</p>
      <router-link to="/products" class="btn btn-primary px-5"
        >去逛逛</router-link
      >
    </div>

    <template v-else>
      <h1 class="visually-hidden">購物車</h1>

      <!-- 桌機表頭 -->
      <div class="ft-panel row-head d-none d-md-grid" aria-hidden="true">
        <span style="grid-column: span 2">商品</span>
        <span class="text-center">單價</span>
        <span class="text-center">數量</span>
        <span class="text-center">小計</span>
        <span class="text-center">操作</span>
      </div>

      <ul class="ft-panel items">
        <li
          v-for="item in carts"
          :key="item.id"
          class="item"
          :class="{ busy: busyId === item.id }"
        >
          <router-link :to="`/product/${item.product_id}`" class="item__img">
            <img
              :src="getProductImage(item.product)"
              :alt="item.product.title"
              width="80"
              height="80"
              loading="lazy"
            />
          </router-link>
          <div class="item__name">
            <router-link :to="`/product/${item.product_id}`">{{
              item.product.title
            }}</router-link>
            <span v-if="item.product.unit" class="item__unit"
              >規格：{{ item.product.unit }}</span
            >
          </div>
          <div class="item__price">
            <span
              v-if="item.product.origin_price > item.product.price"
              class="ft-price-origin"
              >${{ $filters.currency(item.product.origin_price) }}</span
            >
            <span>${{ $filters.currency(item.product.price) }}</span>
          </div>
          <div class="item__qty">
            <QtyStepper
              :model-value="item.qty"
              :disabled="updating"
              :label="`${item.product.title} 的數量`"
              @update:model-value="(qty) => updateCart(item, qty)"
            />
          </div>
          <div class="item__total ft-price">
            ${{ $filters.currency(item.total) }}
          </div>
          <div class="item__del">
            <button
              type="button"
              class="btn btn-link text-secondary"
              :disabled="updating"
              :aria-label="`刪除 ${item.product.title}`"
              @click="delCartItem(item)"
            >
              <i class="bi bi-trash3" aria-hidden="true"></i>
              <span class="d-none d-md-inline">刪除</span>
            </button>
          </div>
        </li>
      </ul>

      <!-- 優惠券 -->
      <form class="ft-panel coupon" @submit.prevent="applyCoupon">
        <label for="coupon-code" class="coupon__label">
          <i class="bi bi-ticket-perforated" aria-hidden="true"></i> 優惠券
        </label>
        <div class="input-group coupon__input">
          <input
            id="coupon-code"
            v-model.trim="couponCode"
            type="text"
            class="form-control"
            placeholder="輸入優惠碼"
            autocomplete="off"
          />
          <button
            type="submit"
            class="btn btn-outline-primary"
            :disabled="!couponCode || updating"
          >
            <span
              v-if="couponLoading"
              class="spinner-border spinner-border-sm"
              aria-hidden="true"
            ></span>
            套用
          </button>
        </div>
        <p
          v-if="couponMessage"
          class="coupon__msg"
          :class="couponOk ? 'text-success' : 'text-danger'"
          role="status"
        >
          {{ couponMessage }}
        </p>
      </form>

      <!-- 底部結帳列 -->
      <div class="ft-panel checkout-bar">
        <div class="checkout-bar__sum">
          <span class="text-secondary"
            >共 {{ carts.length }} 項商品，合計：</span
          >
          <span v-if="hasDiscount" class="ft-price-origin"
            >${{ $filters.currency(total) }}</span
          >
          <span class="ft-price checkout-bar__total"
            >NT${{ $filters.currency(finalTotal) }}</span
          >
          <span v-if="hasDiscount" class="checkout-bar__save">
            已折抵 ${{ $filters.currency(total - finalTotal) }}
          </span>
        </div>
        <!-- 更新完成前不能結帳，避免訂單頁顯示舊的數量與金額 -->
        <button
          v-if="updating"
          type="button"
          class="btn btn-primary btn-lg checkout-bar__btn"
          disabled
        >
          更新中…
        </button>
        <router-link
          v-else
          to="/order"
          class="btn btn-primary btn-lg checkout-bar__btn"
          >去結帳</router-link
        >
      </div>
    </template>
  </div>
</template>

<script>
import { getProductImage } from '@/methods/productImage'
import QtyStepper from '@/components/shop/QtyStepper.vue'
import CheckoutSteps from '@/components/shop/CheckoutSteps.vue'
import cartHelper from '@/methods/cartHelper'
import emitter from '@/methods/emitter'
import { apiUrl } from '@/methods/api'

// 更新期間會鎖住按鈕，連線卡住時最多等 10 秒
const options = { timeout: 10000 }

export default {
  components: { QtyStepper, CheckoutSteps },
  data() {
    return {
      carts: [],
      total: 0,
      finalTotal: 0,
      status: 'loading', // loading | done | error
      busyId: '',
      couponCode: '',
      couponLoading: false,
      couponMessage: '',
      couponOk: false,
    }
  },
  computed: {
    // 數量、刪除、優惠券一次只處理一項
    updating() {
      return this.busyId !== '' || this.couponLoading
    },
    hasDiscount() {
      return Math.round(this.finalTotal) < Math.round(this.total)
    },
  },
  created() {
    this.cartRequest = 0
    this.getCart()
  },
  mounted() {
    // 停在這頁時，茶茶或 WebMCP 工具加入的商品也要顯示
    emitter.on('cartUpdated', this.refreshCart)
  },
  beforeUnmount() {
    emitter.off('cartUpdated', this.refreshCart)
  },
  methods: {
    getProductImage,
    refreshCart() {
      return this.getCart(true)
    },
    getCart(silent = false) {
      if (!silent) this.status = 'loading'
      const since = cartHelper.getVersion()
      const request = ++this.cartRequest
      return this.$http
        .get(apiUrl('cart'), options)
        .then((res) => {
          // 只採用最新一次查詢，避免較晚回來的舊結果蓋掉畫面
          if (request !== this.cartRequest) return
          if (!res.data.success) throw new Error('api')
          this.carts = res.data.data.carts
          this.total = res.data.data.total
          this.finalTotal = res.data.data.final_total ?? res.data.data.total
          this.status = 'done'

          // 本機紀錄以伺服器為準，紅點與「已在購物車」才會正確
          cartHelper.syncCartItems(this.carts, since)
        })
        .catch(() => {
          if (request !== this.cartRequest) return
          if (!silent || this.status === 'loading') this.status = 'error'
        })
    },
    updateCart(item, qty) {
      this.busyId = item.id
      this.$http
        .put(
          apiUrl(`cart/${item.id}`),
          { data: { product_id: item.product_id, qty } },
          options,
        )
        .then((res) => {
          if (!res.data.success) throw new Error('api')
          return this.getCart(true)
        })
        .catch(() => {
          emitter.emit('push-message', {
            style: 'danger',
            title: '更新數量失敗',
            content: '請確認購物車的內容',
          })
          // 逾時不代表沒寫入，重新讀取實際的數量
          return this.getCart(true)
        })
        .finally(() => {
          this.busyId = ''
        })
    },
    delCartItem(item) {
      this.busyId = item.id
      this.$http
        .delete(apiUrl(`cart/${item.id}`), options)
        .then((res) => {
          if (!res.data.success) throw new Error('api')
          // 本機紀錄的是「商品 id」，不是購物車項目 id
          cartHelper.removeCartItem(item.product_id)
          emitter.emit('push-message', {
            style: 'success',
            title: '已從購物車移除',
          })
          return this.getCart(true)
        })
        .catch(() => {
          emitter.emit('push-message', {
            style: 'danger',
            title: '刪除失敗',
            content: '請確認購物車的內容',
          })
          return this.getCart(true)
        })
        .finally(() => {
          this.busyId = ''
        })
    },
    applyCoupon() {
      this.couponLoading = true
      this.couponMessage = ''
      this.$http
        .post(apiUrl('coupon'), { data: { code: this.couponCode } }, options)
        .then((res) => {
          this.couponOk = res.data.success
          this.couponMessage = res.data.success
            ? '已套用優惠券'
            : res.data.message || '優惠碼無效'
          if (res.data.success) return this.getCart(true)
        })
        .catch(() => {
          this.couponOk = false
          this.couponMessage = '套用失敗，請稍後再試'
        })
        .finally(() => {
          this.couponLoading = false
        })
    },
  },
}
</script>

<style scoped lang="scss">
.cart-page {
  padding-top: var(--ft-space-4);
}

.cart-page__empty {
  padding-block: 48px;
  margin-bottom: var(--ft-space-5);

  .btn {
    min-height: 44px;
  }
}

:global(.shop-main:has(.cart-page__empty)) {
  min-height: 0;
  display: flow-root;
}

$cols: 80px 1fr 130px 150px 130px 90px;

.row-head {
  grid-template-columns: $cols;
  gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-3);
  padding: var(--ft-space-3) var(--ft-space-4);
  color: var(--ft-muted);
  font-size: 0.875rem;
}

.items {
  margin: 0 0 var(--ft-space-3);
  padding: 0;
  list-style: none;
}

// 手機：圖片在左，其他資訊疊在右邊
.item {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  grid-template-areas:
    'img name del'
    'img price price'
    'img qty total';
  gap: var(--ft-space-1) var(--ft-space-3);
  align-items: center;
  padding: var(--ft-space-4);
  border-bottom: 1px solid var(--ft-line);
  transition: opacity 0.2s;

  &:last-child {
    border-bottom: 0;
  }
  &.busy {
    opacity: 0.55;
  }

  @media (min-width: 768px) {
    grid-template-columns: $cols;
    grid-template-areas: 'img name price qty total del';
    gap: var(--ft-space-3);
  }
}
.item__img {
  grid-area: img;
  align-self: start;

  img {
    display: block;
    width: 80px;
    height: 80px;
    object-fit: cover;
    border: 1px solid var(--ft-line);
    border-radius: var(--ft-radius-sm);
  }
}
.item__name {
  grid-area: name;
  min-width: 0;

  a {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    color: var(--ft-ink);
    font-size: 0.9375rem;
  }
}
.item__unit {
  display: block;
  color: var(--ft-muted);
  font-size: 0.75rem;
}
.item__price {
  grid-area: price;
  display: flex;
  gap: var(--ft-space-2);
  font-size: 0.875rem;

  @media (min-width: 768px) {
    flex-direction: column;
    align-items: center;
    gap: 0;
  }
}
.item__qty {
  grid-area: qty;

  @media (min-width: 768px) {
    justify-self: center;
  }
}
.item__total {
  grid-area: total;
  justify-self: end;

  @media (min-width: 768px) {
    justify-self: center;
  }
}
.item__del {
  grid-area: del;
  justify-self: end;
  align-self: start;

  .btn {
    min-width: 44px;
    min-height: 44px;
    padding: 0;
  }

  @media (min-width: 768px) {
    justify-self: center;
    align-self: center;

    .btn:hover {
      color: var(--ft-red) !important;
    }
  }
}

.coupon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-3);
  padding: var(--ft-space-4);
}
.coupon__label {
  margin: 0;
  color: var(--ft-green);
  font-weight: 700;
}
.coupon__input {
  flex: 1;
  max-width: 360px;
}
.coupon__msg {
  flex-basis: 100%;
  margin: 0;
  font-size: 0.875rem;
}

// 底部結帳列：捲動時貼在畫面底部
.checkout-bar {
  position: sticky;
  bottom: 0;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--ft-space-3);
  padding: var(--ft-space-3) var(--ft-space-4)
    calc(var(--ft-space-3) + env(safe-area-inset-bottom));
  border-top: 1px solid var(--ft-line);
  border-radius: var(--ft-radius) var(--ft-radius) 0 0;
  box-shadow: 0 -4px 12px rgba(31, 36, 33, 0.06);
}
.checkout-bar__sum {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: flex-end;
  gap: var(--ft-space-2);
  font-size: 0.875rem;
}
.checkout-bar__total {
  font-size: 1.5rem;
}
.checkout-bar__save {
  flex-basis: 100%;
  text-align: right;
  color: var(--ft-red);
  font-size: 0.8125rem;
}
.checkout-bar__btn {
  min-width: 160px;

  @media (max-width: 575.98px) {
    flex: 1;
  }
}
</style>
