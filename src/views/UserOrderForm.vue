<template>
  <div class="ft-container order-page">
    <CheckoutSteps :current="1" />

    <div v-if="status === 'loading'" class="ft-panel p-4" aria-busy="true">
      <div class="ft-skeleton mb-3" style="height: 24px; width: 40%"></div>
      <div class="ft-skeleton" style="height: 200px"></div>
      <span class="visually-hidden">載入中</span>
    </div>

    <div v-else-if="!carts.length" class="ft-panel ft-state">
      <i class="bi bi-cart-x" aria-hidden="true"></i>
      <p>購物車是空的，沒有可以結帳的商品。</p>
      <router-link to="/products" class="btn btn-primary px-5"
        >去逛逛</router-link
      >
    </div>

    <div v-else class="layout">
      <!-- 訂購人資料 -->
      <v-form
        v-slot="{ errors }"
        class="ft-panel form-box"
        @submit="createOrder"
      >
        <h1 class="ft-section-title mb-3">收件資訊</h1>
        <p class="practice-note">
          這是前端練習作品，不會實際收款或出貨，請勿填寫真實個人資料。
        </p>

        <div class="row g-3">
          <div class="col-md-6">
            <label for="name" class="form-label"
              >收件人姓名 <span class="req">*</span></label
            >
            <v-field
              id="name"
              v-model="form.user.name"
              name="name"
              type="text"
              class="form-control"
              rules="required"
              placeholder="請輸入姓名"
              autocomplete="name"
              :class="{ 'is-invalid': errors['name'] }"
              :label="'收件人姓名'"
            />
            <error-message name="name" class="invalid-feedback" />
          </div>
          <div class="col-md-6">
            <label for="phone" class="form-label"
              >手機號碼 <span class="req">*</span></label
            >
            <v-field
              id="phone"
              v-model="form.user.tel"
              name="phone"
              type="tel"
              class="form-control"
              rules="required"
              placeholder="例如 0912345678"
              autocomplete="tel"
              :class="{ 'is-invalid': errors['phone'] }"
              :label="'手機號碼'"
            />
            <error-message name="phone" class="invalid-feedback" />
          </div>
          <div class="col-12">
            <label for="email" class="form-label"
              >Email <span class="req">*</span></label
            >
            <v-field
              id="email"
              v-model="form.user.email"
              name="email"
              type="email"
              class="form-control"
              rules="required|email"
              placeholder="訂單確認信會寄到這裡"
              autocomplete="email"
              :class="{ 'is-invalid': errors['email'] }"
              :label="'Email'"
            />
            <error-message name="email" class="invalid-feedback" />
          </div>
          <div class="col-12">
            <label for="address" class="form-label"
              >收件地址 <span class="req">*</span></label
            >
            <v-field
              id="address"
              v-model="form.user.address"
              name="address"
              type="text"
              class="form-control"
              rules="required"
              placeholder="縣市、區、路名、門牌"
              autocomplete="street-address"
              :class="{ 'is-invalid': errors['address'] }"
              :label="'收件地址'"
            />
            <error-message name="address" class="invalid-feedback" />
          </div>
          <div class="col-12">
            <label for="message" class="form-label">備註</label>
            <textarea
              id="message"
              v-model="form.message"
              name="message"
              rows="3"
              class="form-control"
              placeholder="想對我們說的話（選填）"
            ></textarea>
          </div>
        </div>

        <p v-if="submitError" class="alert alert-danger mt-4 mb-0" role="alert">
          {{ submitError }}
        </p>

        <div class="form-actions">
          <router-link to="/cart" class="btn btn-link px-0">
            <i class="bi bi-chevron-left" aria-hidden="true"></i> 回購物車
          </router-link>
          <button
            type="submit"
            class="btn btn-primary btn-lg px-5"
            :disabled="submitting"
          >
            <span
              v-if="submitting"
              class="spinner-border spinner-border-sm me-1"
              aria-hidden="true"
            ></span>
            送出訂單
          </button>
        </div>
      </v-form>

      <!-- 訂單摘要 -->
      <aside class="ft-panel summary" aria-labelledby="summary-title">
        <h2 id="summary-title" class="ft-section-title mb-3">訂單摘要</h2>
        <ul class="summary__list">
          <li v-for="item in carts" :key="item.id">
            <img
              :src="getProductImage(item.product)"
              :alt="item.product.title"
              width="56"
              height="56"
            />
            <span class="summary__name">
              {{ item.product.title }}
              <small>x {{ item.qty }}</small>
            </span>
            <span class="summary__price"
              >${{ $filters.currency(item.total) }}</span
            >
          </li>
        </ul>
        <dl class="summary__totals">
          <div>
            <dt>商品小計</dt>
            <dd>${{ $filters.currency(total) }}</dd>
          </div>
          <div v-if="Math.round(finalTotal) < Math.round(total)">
            <dt>優惠折抵</dt>
            <dd class="text-danger">
              -${{ $filters.currency(total - finalTotal) }}
            </dd>
          </div>
          <div class="grand">
            <dt>應付金額</dt>
            <dd class="ft-price">NT${{ $filters.currency(finalTotal) }}</dd>
          </div>
        </dl>
      </aside>
    </div>
  </div>
</template>

<script>
import { getProductImage } from '@/methods/productImage'
import CheckoutSteps from '@/components/shop/CheckoutSteps.vue'
import cartHelper from '@/methods/cartHelper'
import emitter from '@/methods/emitter'
import memberAuth from '@/methods/memberAuth'
import { apiUrl } from '@/methods/api'

export default {
  components: { CheckoutSteps },
  data() {
    const member = memberAuth.current()
    return {
      carts: [],
      total: 0,
      finalTotal: 0,
      status: 'loading',
      submitting: false,
      submitError: '',
      form: {
        user: {
          // 有登入會員就先帶入姓名、Email
          name: member ? member.name : '',
          // 示範帳號 user 不是 Email，就不帶入
          email: member && member.email.includes('@') ? member.email : '',
          tel: '',
          address: '',
        },
        message: '',
      },
    }
  },
  created() {
    this.loadCart()
  },
  mounted() {
    // 填寫資料時購物車有變動，送出前要看得到最新的商品與金額
    emitter.on('cartUpdated', this.loadCart)
  },
  beforeUnmount() {
    emitter.off('cartUpdated', this.loadCart)
  },
  methods: {
    getProductImage,
    loadCart() {
      return this.$http
        .get(apiUrl('cart'))
        .then((res) => {
          if (res.data.success) {
            this.carts = res.data.data.carts
            this.total = res.data.data.total
            this.finalTotal = res.data.data.final_total ?? res.data.data.total
          }
        })
        .finally(() => {
          this.status = 'done'
        })
    },
    createOrder() {
      this.submitting = true
      this.submitError = ''
      this.$http
        .post(apiUrl('order'), { data: this.form })
        .then((res) => {
          if (!res.data.success) {
            this.submitError = res.data.message || '訂單建立失敗，請再試一次'
            return
          }
          // 訂單成立後伺服器會清空購物車，本機紀錄一起清掉
          cartHelper.clearCart()
          memberAuth.addOrder(res.data.orderId)
          this.$router.push(`/checkout/${res.data.orderId}`)
        })
        .catch(() => {
          this.submitError = '訂單建立失敗，請檢查網路連線後再試一次'
        })
        .finally(() => {
          this.submitting = false
        })
    },
  },
}
</script>

<style scoped lang="scss">
.order-page {
  padding-top: var(--ft-space-4);
}

.layout {
  display: grid;
  gap: var(--ft-space-4);
  align-items: start;

  @media (min-width: 992px) {
    grid-template-columns: 1fr 360px;
  }
}

.form-box {
  padding: var(--ft-space-4);

  @media (min-width: 768px) {
    padding: var(--ft-space-6);
  }
}
.practice-note {
  margin-bottom: var(--ft-space-5);
  padding: var(--ft-space-3) var(--ft-space-4);
  border-radius: 8px;
  background: var(--ft-green-soft);
}
.req {
  color: var(--ft-red);
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--ft-space-3);
  margin-top: var(--ft-space-5);
  padding-top: var(--ft-space-4);
  border-top: 1px solid var(--ft-line);

  @media (max-width: 575.98px) {
    flex-direction: column-reverse;

    .btn-primary {
      width: 100%;
    }
  }
}

.summary {
  padding: var(--ft-space-4);

  @media (min-width: 992px) {
    position: sticky;
    top: calc(var(--ft-header-h) + var(--ft-space-4));
  }
}
.summary__list {
  margin: 0 0 var(--ft-space-3);
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: var(--ft-space-3);
    padding: var(--ft-space-2) 0;
  }
  img {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: var(--ft-radius-sm);
    border: 1px solid var(--ft-line);
  }
}
.summary__name {
  flex: 1;
  min-width: 0;
  font-size: 0.875rem;

  small {
    display: block;
    color: var(--ft-muted);
  }
}
.summary__price {
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}
.summary__totals {
  margin: 0;
  padding-top: var(--ft-space-3);
  border-top: 1px dashed var(--ft-line);

  div {
    display: flex;
    justify-content: space-between;
    padding: var(--ft-space-1) 0;
    font-size: 0.875rem;
  }
  dt {
    font-weight: 400;
    color: var(--ft-muted);
  }
  dd {
    margin: 0;
  }
  .grand {
    align-items: baseline;
    margin-top: var(--ft-space-2);

    dt {
      color: var(--ft-ink);
      font-weight: 700;
    }
    dd {
      font-size: 1.375rem;
    }
  }
}
</style>
