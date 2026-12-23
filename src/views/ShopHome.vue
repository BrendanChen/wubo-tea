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

    <p v-if="status === 'done'" class="text-center mt-4">
      <router-link to="/products" class="btn btn-outline-primary px-5">
        查看全部商品
      </router-link>
    </p>
  </div>
</template>

<script>
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import TeaHut from '@/components/shop/TeaHut.vue'
import TeaPicker from '@/components/shop/TeaPicker.vue'
import { apiUrl } from '@/methods/api'
import { addToCart } from '@/methods/cartActions'

export default {
  name: 'ShopHome',
  components: { ShopProductCard, TeaHut, TeaPicker },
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
