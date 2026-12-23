<template>
  <div class="ft-container home">
    <!-- 主視覺 -->
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__text">
        <p class="hero__eyebrow">霧泊茶間 精選台灣茶</p>
        <h1 id="hero-title">一杯好茶，<br />讓日常慢下來</h1>
        <router-link to="/products" class="btn btn-primary btn-lg hero__cta">
          開始選購 <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </router-link>
      </div>
      <svg
        class="hero__art"
        viewBox="0 0 600 340"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="hero-porcelain" x2="0.85" y2="1">
            <stop stop-color="#fff" />
            <stop offset="1" stop-color="#e8e3d7" />
          </linearGradient>
          <radialGradient id="hero-tea-shade" cx="0.38" cy="0.34" r="0.74">
            <stop stop-color="#fff" stop-opacity="0.18" />
            <stop offset="0.58" stop-color="#fff" stop-opacity="0" />
            <stop offset="1" stop-color="#352516" stop-opacity="0.36" />
          </radialGradient>
          <filter
            id="hero-cup-shadow"
            x="-30%"
            y="-30%"
            width="170%"
            height="175%"
          >
            <feDropShadow
              dx="5"
              dy="9"
              stdDeviation="8"
              flood-color="#453421"
              flood-opacity="0.19"
            />
          </filter>
          <g id="hero-cup">
            <circle
              r="100"
              fill="url(#hero-porcelain)"
              stroke="#ded8ca"
              filter="url(#hero-cup-shadow)"
            />
            <circle r="82" fill="none" stroke="#dfd9cc" />
            <circle r="67" fill="#fffdf8" filter="url(#hero-cup-shadow)" />
            <circle r="59" fill="currentColor" />
            <circle r="59" fill="url(#hero-tea-shade)" />
            <ellipse
              cx="-19"
              cy="-22"
              rx="21"
              ry="8"
              transform="rotate(-28 -19 -22)"
              fill="#fff"
              opacity="0.27"
            />
          </g>
          <path id="hero-leaf" d="M-11 0Q-1-7 11 0Q0 4-11 0Z" />
        </defs>
        <use href="#hero-cup" transform="translate(150 123)" color="#b5481c" />
        <use
          href="#hero-cup"
          transform="translate(320 222) scale(0.88)"
          color="#d6ad45"
        />
        <use
          href="#hero-cup"
          transform="translate(475 109) scale(0.8)"
          color="#a3be45"
        />
        <g fill="#614531">
          <use href="#hero-leaf" transform="translate(74 251) rotate(36)" />
          <use
            href="#hero-leaf"
            transform="translate(95 258) rotate(-29) scale(0.72)"
          />
          <use
            href="#hero-leaf"
            transform="translate(68 274) rotate(-18) scale(0.67)"
          />
          <use
            href="#hero-leaf"
            transform="translate(109 242) rotate(-54) scale(0.81)"
          />
        </g>
        <g fill="#62733f">
          <circle cx="225" cy="283" r="4" />
          <circle cx="214" cy="296" r="5" />
          <circle cx="232" cy="300" r="3" />
          <use href="#hero-leaf" transform="translate(494 226) rotate(-28)" />
          <use
            href="#hero-leaf"
            transform="translate(515 218) rotate(-60) scale(0.75)"
          />
          <use
            href="#hero-leaf"
            transform="translate(525 202) rotate(25) scale(0.54)"
          />
        </g>
      </svg>
    </section>

    <!-- 分類捷徑 -->
    <nav class="ft-panel cats" aria-label="商品分類">
      <router-link to="/products" class="cat">
        <span class="cat__icon"
          ><i class="bi bi-grid-fill" aria-hidden="true"></i
        ></span>
        全部商品
      </router-link>
      <router-link
        v-for="c in categories"
        :key="c.value"
        :to="{ path: '/products', query: { category: c.value } }"
        class="cat"
      >
        <span class="cat__icon"
          ><i class="bi" :class="c.icon" aria-hidden="true"></i
        ></span>
        {{ c.label }}
      </router-link>
    </nav>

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
import { categories } from '@/methods/categories'
import { apiUrl } from '@/methods/api'
import { addToCart } from '@/methods/cartActions'

export default {
  name: 'ShopHome',
  components: { ShopProductCard },
  data() {
    return {
      categories,
      products: [],
      status: 'loading', // loading | done | error
      loadingItem: '',
    }
  },
  computed: {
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
          this.products = res.data.products.slice(0, 20)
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

// ---- 主視覺 ----
.hero {
  display: grid;
  align-items: center;
  overflow: hidden;
  border-radius: var(--ft-radius);
  margin-bottom: var(--ft-space-4);
  padding: var(--ft-space-5);
  color: var(--ft-green-dark);
  background: linear-gradient(125deg, #faf6ed, #f3ede1 60%, #e8deca);

  @media (min-width: 768px) {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    padding: var(--ft-space-5) var(--ft-space-7);
  }
}
.hero__art {
  display: block;
  width: 100%;
  height: auto;
  max-height: 200px;

  @media (min-width: 768px) {
    max-height: 335px;
  }
}
.hero__text {
  h1 {
    margin-bottom: var(--ft-space-4);
    font-family: Georgia, 'Noto Serif TC', serif;
    font-size: clamp(1.75rem, 4vw, 2.75rem);
  }
}
.hero__eyebrow {
  margin-bottom: var(--ft-space-2);
  font-size: 0.875rem;
  letter-spacing: 0.1em;
}
.hero__cta {
  font-weight: 700;
}

// ---- 分類捷徑 ----
.cats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  row-gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-4);
  padding: var(--ft-space-4) var(--ft-space-2);

  @media (min-width: 768px) {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
}
.cat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ft-space-2);
  padding: var(--ft-space-2) 0;
  border-radius: var(--ft-radius);
  color: var(--ft-ink);
  font-size: 0.75rem;
  text-align: center;
  text-decoration: none;

  &:hover {
    color: var(--ft-green);
  }
  @media (min-width: 768px) {
    font-size: 0.875rem;
  }
}
.cat__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--ft-green-soft);
  color: var(--ft-green);
  font-size: 1.375rem;

  @media (min-width: 768px) {
    width: 60px;
    height: 60px;
    font-size: 1.625rem;
  }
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
