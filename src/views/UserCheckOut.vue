<template>
  <div class="ft-container checkout-page">
    <CheckoutSteps :current="order.is_paid ? 3 : 2" />

    <div v-if="status === 'loading'" class="ft-panel p-4" aria-busy="true">
      <div class="ft-skeleton mb-3" style="height: 24px; width: 40%"></div>
      <div class="ft-skeleton" style="height: 240px"></div>
      <span class="visually-hidden">訂單載入中</span>
    </div>

    <div v-else-if="status === 'error'" class="ft-panel ft-state">
      <i class="bi bi-receipt" aria-hidden="true"></i>
      <p>找不到這筆訂單。</p>
      <router-link to="/products" class="btn btn-primary"
        >回到商品列表</router-link
      >
    </div>

    <div v-else class="layout">
      <!-- 狀態橫幅 -->
      <section
        class="ft-panel banner"
        :class="order.is_paid ? 'banner--paid' : 'banner--unpaid'"
        aria-live="polite"
      >
        <i
          class="bi banner__icon"
          :class="order.is_paid ? 'bi-check-circle-fill' : 'bi-clock-history'"
          aria-hidden="true"
        ></i>
        <div>
          <h1 class="banner__title">
            {{
              order.is_paid
                ? '付款完成，感謝你的訂購！'
                : '訂單已成立，等待付款'
            }}
          </h1>
          <p class="banner__text">
            訂單編號 <code>{{ order.id }}</code>
            <span v-if="order.create_at">
              · 成立於 {{ formatDate(order.create_at) }}</span
            >
          </p>
        </div>
      </section>

      <!-- 商品明細 -->
      <section class="ft-panel box" aria-labelledby="items-title">
        <h2 id="items-title" class="ft-section-title mb-3">訂購商品</h2>
        <ul class="items">
          <li v-for="item in order.products" :key="item.id">
            <img
              v-if="item.product.imageUrl"
              :src="getProductImage(item.product)"
              :alt="item.product.title"
              width="56"
              height="56"
            />
            <span class="items__name">
              {{ item.product.title }}
              <small>{{ item.qty }} {{ item.product.unit }}</small>
            </span>
            <span class="items__price"
              >${{ $filters.currency(item.final_total) }}</span
            >
          </li>
        </ul>
        <div class="grand">
          <span>應付金額</span>
          <span class="ft-price">NT${{ $filters.currency(order.total) }}</span>
        </div>
      </section>

      <!-- 收件資訊 -->
      <section class="ft-panel box" aria-labelledby="user-title">
        <h2 id="user-title" class="ft-section-title mb-3">收件資訊</h2>
        <dl class="info">
          <div>
            <dt>姓名</dt>
            <dd>{{ order.user.name }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{{ order.user.email }}</dd>
          </div>
          <div>
            <dt>電話</dt>
            <dd>{{ order.user.tel }}</dd>
          </div>
          <div>
            <dt>地址</dt>
            <dd>{{ order.user.address }}</dd>
          </div>
          <div v-if="order.message">
            <dt>備註</dt>
            <dd>{{ order.message }}</dd>
          </div>
          <div>
            <dt>付款狀態</dt>
            <dd>
              <span v-if="order.is_paid" class="badge text-bg-success"
                >已付款</span
              >
              <span v-else class="badge text-bg-warning">尚未付款</span>
            </dd>
          </div>
        </dl>
      </section>

      <div class="actions">
        <template v-if="!order.is_paid">
          <p v-if="payError" class="text-danger mb-2" role="alert">
            {{ payError }}
          </p>
          <button
            type="button"
            class="btn btn-primary btn-lg w-100"
            :disabled="paying"
            @click="payOrder"
          >
            <span
              v-if="paying"
              class="spinner-border spinner-border-sm me-1"
              aria-hidden="true"
            ></span>
            確認付款 NT${{ $filters.currency(order.total) }}
          </button>
        </template>
        <router-link v-else to="/products" class="btn btn-primary btn-lg w-100"
          >繼續購物</router-link
        >
      </div>
    </div>
  </div>
</template>

<script>
import { getProductImage } from '@/methods/productImage'
import CheckoutSteps from '@/components/shop/CheckoutSteps.vue'
import { apiUrl } from '@/methods/api'

export default {
  components: { CheckoutSteps },
  data() {
    return {
      order: { user: {}, products: {} },
      orderId: '',
      status: 'loading',
      paying: false,
      payError: '',
    }
  },
  created() {
    this.orderId = this.$route.params.orderId
    this.getOrder()
  },
  methods: {
    getProductImage,
    getOrder() {
      return this.$http
        .get(apiUrl(`order/${this.orderId}`))
        .then((res) => {
          if (!res.data.success || !res.data.order) throw new Error('not found')
          this.order = res.data.order
          this.status = 'done'
        })
        .catch(() => {
          this.status = 'error'
        })
    },
    payOrder() {
      this.paying = true
      this.payError = ''
      this.$http
        .post(apiUrl(`pay/${this.orderId}`))
        .then((res) => {
          if (!res.data.success) throw new Error('api')
          return this.getOrder()
        })
        .catch(() => {
          this.payError = '付款失敗，請稍後再試'
        })
        .finally(() => {
          this.paying = false
        })
    },
    formatDate(unix) {
      return new Date(unix * 1000).toLocaleString('zh-TW', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    },
  },
}
</script>

<style scoped lang="scss">
.checkout-page {
  padding-top: var(--ft-space-4);
}

.layout {
  display: grid;
  gap: var(--ft-space-4);
  max-width: 720px;
  margin: 0 auto;
}

.banner {
  display: flex;
  gap: var(--ft-space-4);
  align-items: center;
  padding: var(--ft-space-5);
  border-left: 6px solid;
}
.banner--paid {
  border-color: var(--ft-green);
  .banner__icon {
    color: var(--ft-green);
  }
}
.banner--unpaid {
  border-color: var(--ft-gold);
  .banner__icon {
    color: var(--ft-gold);
  }
}
.banner__icon {
  font-size: 2.5rem;
}
.banner__title {
  margin: 0 0 var(--ft-space-1);
  font-size: 1.25rem;
}
.banner__text {
  margin: 0;
  color: var(--ft-muted);
  font-size: 0.875rem;
  word-break: break-all;
}

.box {
  padding: var(--ft-space-4);

  @media (min-width: 768px) {
    padding: var(--ft-space-5);
  }
}

.items {
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: var(--ft-space-3);
    padding: var(--ft-space-2) 0;
    border-bottom: 1px solid var(--ft-line);
  }
  img {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: var(--ft-radius-sm);
  }
}
.items__name {
  flex: 1;
  min-width: 0;

  small {
    display: block;
    color: var(--ft-muted);
  }
}
.items__price {
  font-variant-numeric: tabular-nums;
}
.grand {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-top: var(--ft-space-3);
  font-weight: 700;

  .ft-price {
    font-size: 1.375rem;
  }
}

.info {
  margin: 0;

  div {
    display: grid;
    grid-template-columns: 80px 1fr;
    gap: var(--ft-space-3);
    padding: var(--ft-space-2) 0;
    border-bottom: 1px solid var(--ft-line);

    &:last-child {
      border-bottom: 0;
    }
  }
  dt {
    color: var(--ft-muted);
    font-weight: 400;
  }
  dd {
    margin: 0;
    word-break: break-word;
  }
}

.actions {
  position: sticky;
  bottom: 0;
  padding: var(--ft-space-3) 0
    calc(var(--ft-space-3) + env(safe-area-inset-bottom));
  background: linear-gradient(0deg, var(--ft-page) 70%, transparent);
}
</style>
