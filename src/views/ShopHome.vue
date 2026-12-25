<template>
  <TeaHut :products="allProducts" />

  <div class="ft-container home">
    <!-- 依喝法選茶 -->
    <div v-if="status === 'loading'" class="wait" aria-busy="true">
      <div class="ft-skeleton wait__img"></div>
      <div>
        <div class="ft-skeleton wait__line"></div>
        <div class="ft-skeleton wait__line short"></div>
      </div>
      <span class="visually-hidden">商品載入中</span>
    </div>

    <div v-else-if="status === 'error'" class="ft-state" role="alert">
      <i class="bi bi-wifi-off" aria-hidden="true"></i>
      <p>商品載入失敗，請檢查網路連線。</p>
      <button
        type="button"
        class="btn btn-outline-primary"
        @click="getProducts"
      >
        重新載入
      </button>
    </div>

    <TeaPicker
      v-else
      :products="allProducts"
      :loading-item="loadingItem"
      @add="add"
    />

    <!-- 優惠清單：折扣比例高的排前面 -->
    <section v-if="onSale.length" class="sale" aria-labelledby="sale-title">
      <h2 id="sale-title">趁優惠，選一款慢慢喝</h2>
      <ul>
        <li v-for="item in onSale.slice(0, 8)" :key="item.id">
          <router-link :to="`/product/${item.id}`">
            <b>{{ item.title }}</b>
            <span class="sale__price">
              NT${{ $filters.currency(item.price) }}
              <s
                ><span class="visually-hidden">原價</span>NT${{
                  $filters.currency(item.origin_price)
                }}</s
              >
            </span>
          </router-link>
        </li>
      </ul>
      <router-link
        v-if="onSale.length > 8"
        to="/products?sort=discount"
        class="quiet-link"
        >看全部 {{ onSale.length }} 款優惠</router-link
      >
    </section>

    <p v-if="status === 'done'" class="all">
      <router-link to="/products" class="quiet-link"
        >慢慢看全部 {{ allProducts.length }} 款茶</router-link
      >
    </p>
  </div>
</template>

<script>
import TeaHut from '@/components/shop/TeaHut.vue'
import TeaPicker from '@/components/shop/TeaPicker.vue'
import { apiUrl } from '@/methods/api'
import { addToCart } from '@/methods/cartActions'

export default {
  name: 'ShopHome',
  components: { TeaHut, TeaPicker },
  data() {
    return {
      allProducts: [],
      status: 'loading', // loading | done | error
      loadingItem: '',
    }
  },
  computed: {
    onSale() {
      return this.allProducts
        .filter((p) => p.origin_price > p.price)
        .sort((a, b) => b.origin_price / b.price - a.origin_price / a.price)
    },
  },
  created() {
    this.getProducts()
  },
  methods: {
    getProducts() {
      this.status = 'loading'
      this.$http
        .get(apiUrl('products/all'))
        .then((res) => {
          if (!res.data.success) throw new Error('api')
          this.allProducts = res.data.products
          this.status = 'done'
        })
        .catch(() => {
          this.status = 'error'
        })
    },
    add(id) {
      this.loadingItem = id
      addToCart(id).finally(() => {
        this.loadingItem = ''
      })
    },
  },
}
</script>

<style scoped lang="scss">
.home {
  padding-top: var(--ft-space-4);
}

// ---- 優惠清單 ----
.sale {
  max-width: 1040px;
  margin-inline: auto;
  padding: var(--ft-space-6) var(--ft-space-2) 0;

  h2 {
    margin: 0;
    color: var(--ft-green-dark);
    font-family: 'Noto Serif TC', Georgia, serif;
    font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2rem);
    font-weight: 600;
  }
  ul {
    display: grid;
    margin: var(--ft-space-4) 0 0;
    padding: 0;
    list-style: none;

    @media (min-width: 768px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 3.5rem;
    }
  }
  li {
    border-bottom: 1px solid #d9d5c8;
  }
  li a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--ft-space-4);
    min-height: 56px;
    color: inherit;
    text-decoration: none;
  }
  li a:hover b {
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }
  s {
    color: var(--ft-muted);
    font-size: 0.875em;
  }
}
.sale__price {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.all {
  margin: var(--ft-space-6) 0 0;
  text-align: center;
}
.quiet-link {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  text-decoration: underline;
  text-underline-offset: 0.35em;
}

// 載入中：和選茶區相同的左圖右文
.wait {
  display: grid;
  gap: var(--ft-space-5) var(--ft-space-7);
  max-width: 1040px;
  margin-inline: auto;
  padding: var(--ft-space-7) var(--ft-space-2) 4rem;

  @media (min-width: 768px) {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  }
}
.wait__img {
  aspect-ratio: 1 / 1;
}
.wait__line {
  height: 1.5rem;
  margin-bottom: var(--ft-space-3);

  &.short {
    width: 40%;
  }
}
</style>
