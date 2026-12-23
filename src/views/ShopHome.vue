<template>
  <TeaHut :products="allProducts" />

  <div class="ft-container home">
    <!-- 特價 -->
    <section
      v-if="onSale.length"
      class="ft-panel block"
      aria-labelledby="sale-title"
    >
      <div class="block__head">
        <h2 id="sale-title" class="ft-section-title">限時特價</h2>
        <router-link to="/products?sort=discount" class="more">
          看更多 <i class="bi bi-chevron-right" aria-hidden="true"></i>
        </router-link>
      </div>
      <div class="rail">
        <div v-for="item in onSale" :key="item.id" class="rail__item">
          <ShopProductCard
            :product="item"
            :loading="loadingItem === item.id"
            @add="add"
          />
        </div>
      </div>
    </section>

    <!-- 推薦商品 -->
    <section class="block" aria-labelledby="rec-title">
      <div class="block__head block__head--bar">
        <h2 id="rec-title" class="ft-section-title">為你推薦</h2>
      </div>

      <div v-if="status === 'loading'" class="grid" aria-busy="true">
        <div v-for="n in 8" :key="n" class="ft-panel ft-skeleton-card">
          <div class="ft-skeleton ft-skeleton-card__img"></div>
          <div class="ft-skeleton ft-skeleton-card__line"></div>
          <div class="ft-skeleton ft-skeleton-card__line short"></div>
        </div>
        <span class="visually-hidden">商品載入中</span>
      </div>

      <div v-else-if="status === 'error'" class="ft-panel ft-state">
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

      <div v-else class="grid">
        <ShopProductCard
          v-for="item in products"
          :key="item.id"
          :product="item"
          :loading="loadingItem === item.id"
          @add="add"
        />
      </div>

      <div v-if="status === 'done' && products.length" class="text-center mt-4">
        <router-link to="/products" class="btn btn-outline-primary px-5">
          查看全部商品
        </router-link>
      </div>
    </section>
  </div>
</template>

<script>
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import TeaHut from '@/components/shop/TeaHut.vue'
import { apiUrl } from '@/methods/api'
import { addToCart } from '@/methods/cartActions'

export default {
  name: 'ShopHome',
  components: { ShopProductCard, TeaHut },
  data() {
    return {
      allProducts: [],
      status: 'loading', // loading | done | error
      loadingItem: '',
    }
  },
  computed: {
    products() {
      return this.allProducts.slice(0, 20)
    },
    onSale() {
      return this.products
        .filter((p) => p.origin_price > p.price)
        .sort((a, b) => b.origin_price / b.price - a.origin_price / a.price)
        .slice(0, 8)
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

// ---- 區塊 ----
.block {
  margin-bottom: var(--ft-space-4);
}
.ft-panel.block {
  padding: var(--ft-space-4);
}
.block__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--ft-space-3);
}
.block__head--bar {
  padding: var(--ft-space-3) var(--ft-space-4);
  background: #fff;
  border-bottom: 3px solid var(--ft-green);
  border-radius: var(--ft-radius) var(--ft-radius) 0 0;
  margin-bottom: var(--ft-space-3);
}
.more {
  display: inline-flex;
  align-items: center;
  gap: var(--ft-space-1);
  min-height: 44px;
  font-size: 0.875rem;
}

// 橫向捲動列
.rail {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 62%;
  gap: var(--ft-space-3);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding-bottom: var(--ft-space-2);

  @media (min-width: 768px) {
    grid-auto-columns: calc((100% - 3 * var(--ft-space-3)) / 4);
  }
}
.rail__item {
  scroll-snap-align: start;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ft-space-3);

  @media (min-width: 768px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (min-width: 1200px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
