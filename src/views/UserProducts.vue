<template>
  <div class="ft-container list-page">
    <nav aria-label="麵包屑" class="crumbs">
      <router-link to="/">首頁</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">{{ pageTitle }}</span>
    </nav>

    <div class="layout">
      <!-- 桌機：左側分類 -->
      <aside class="side d-none d-lg-block" aria-label="商品分類">
        <h2 class="side__title">
          <i class="bi bi-list-ul" aria-hidden="true"></i> 全部分類
        </h2>
        <ul class="side__list">
          <li v-for="c in categoryOptions" :key="c.value">
            <button
              type="button"
              :class="{ active: category === c.value }"
              :aria-pressed="category === c.value"
              @click="setQuery({ category: c.value })"
            >
              {{ c.label }}
              <span class="count">{{ countOf(c.value) }}</span>
            </button>
          </li>
        </ul>
      </aside>

      <section class="main" aria-labelledby="list-title">
        <h1 id="list-title" class="visually-hidden">{{ pageTitle }}</h1>

        <!-- 手機：分類膠囊 -->
        <div class="chips d-lg-none" role="group" aria-label="商品分類">
          <button
            v-for="c in categoryOptions"
            :key="c.value"
            type="button"
            class="chip"
            :class="{ active: category === c.value }"
            :aria-pressed="category === c.value"
            @click="setQuery({ category: c.value })"
          >
            {{ c.label }}
          </button>
        </div>

        <!-- 排序列 -->
        <div class="sortbar">
          <span class="sortbar__label d-none d-md-inline">排序方式</span>
          <div class="sortbar__opts" role="group" aria-label="排序方式">
            <button
              v-for="s in sortOptions"
              :key="s.value"
              type="button"
              :class="{ active: sort === s.value }"
              :aria-pressed="sort === s.value"
              @click="setQuery({ sort: s.value })"
            >
              {{ s.label }}
            </button>
            <button
              type="button"
              :class="{ active: sort === 'price-asc' || sort === 'price-desc' }"
              :aria-label="priceSortLabel"
              @click="togglePriceSort"
            >
              價格
              <i
                class="bi"
                :class="sort === 'price-desc' ? 'bi-sort-down' : 'bi-sort-up'"
                aria-hidden="true"
              ></i>
            </button>
          </div>
        </div>

        <p v-if="keyword" class="search-note">
          「<strong>{{ keyword }}</strong
          >」的搜尋結果：{{ shown.length }} 項
          <button
            type="button"
            class="btn btn-link btn-sm p-0 ms-2"
            @click="setQuery({ q: undefined })"
          >
            清除搜尋
          </button>
        </p>

        <!-- 載入中 -->
        <div v-if="status === 'loading'" class="grid" aria-busy="true">
          <div v-for="n in 8" :key="n" class="ft-panel ft-skeleton-card">
            <div class="ft-skeleton ft-skeleton-card__img"></div>
            <div class="ft-skeleton ft-skeleton-card__line"></div>
            <div class="ft-skeleton ft-skeleton-card__line short"></div>
          </div>
          <span class="visually-hidden">商品載入中</span>
        </div>

        <!-- 錯誤 -->
        <div v-else-if="status === 'error'" class="ft-panel ft-state">
          <i class="bi bi-wifi-off" aria-hidden="true"></i>
          <p>商品載入失敗，請檢查網路連線。</p>
          <button type="button" class="btn btn-outline-primary" @click="getAll">
            重新載入
          </button>
        </div>

        <!-- 沒有結果 -->
        <div v-else-if="!shown.length" class="ft-panel ft-state">
          <i class="bi bi-search" aria-hidden="true"></i>
          <p>找不到符合的商品</p>
          <router-link to="/products" class="btn btn-outline-primary">
            看全部商品
          </router-link>
        </div>

        <div v-else class="grid">
          <ShopProductCard
            v-for="item in shown"
            :key="item.id"
            :product="item"
            :loading="loadingItem === item.id"
            @add="addCart"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import ShopProductCard from '@/components/shop/ShopProductCard.vue'
import { categories, categoryLabel } from '@/methods/categories'
import { apiUrl } from '@/methods/api'
import { addToCart } from '@/methods/cartActions'

// 商品列表：一次取得全部商品，在前端依分類、關鍵字、排序篩選。
// 分類、搜尋、排序都放在網址參數（?category=&q=&sort=），可以分享或按上一頁。
export default {
  components: { ShopProductCard },
  data() {
    return {
      products: [],
      status: 'loading', // loading | done | error
      loadingItem: '',
      sortOptions: [
        { value: 'default', label: '綜合' },
        { value: 'discount', label: '特價優先' },
      ],
    }
  },
  computed: {
    category() {
      return this.$route.query.category || 'all'
    },
    keyword() {
      return (this.$route.query.q || '').trim()
    },
    sort() {
      return this.$route.query.sort || 'default'
    },
    categoryOptions() {
      return [{ value: 'all', label: '所有商品' }, ...categories]
    },
    pageTitle() {
      return this.category === 'all' ? '所有商品' : categoryLabel(this.category)
    },
    priceSortLabel() {
      return this.sort === 'price-asc'
        ? '價格：由高到低排序'
        : '價格：由低到高排序'
    },
    shown() {
      const kw = this.keyword.toLowerCase()
      const list = this.products.filter((p) => {
        if (this.category !== 'all' && p.category !== this.category)
          return false
        if (!kw) return true
        return [p.title, p.description, p.content]
          .filter(Boolean)
          .some((t) => t.toLowerCase().includes(kw))
      })
      const discountRate = (p) =>
        p.origin_price ? p.price / p.origin_price : 1
      const sorters = {
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        discount: (a, b) => discountRate(a) - discountRate(b),
      }
      return sorters[this.sort] ? [...list].sort(sorters[this.sort]) : list
    },
  },
  created() {
    this.getAll()
  },
  methods: {
    getAll() {
      this.status = 'loading'
      this.$http
        .get(apiUrl('products/all'))
        .then((res) => {
          if (!res.data.success) throw new Error('api')
          this.products = res.data.products
          this.status = 'done'
        })
        .catch(() => {
          this.status = 'error'
        })
    },
    countOf(value) {
      if (value === 'all') return this.products.length
      return this.products.filter((p) => p.category === value).length
    },
    setQuery(patch) {
      const query = { ...this.$route.query, ...patch }
      if (query.category === 'all') delete query.category
      if (query.sort === 'default') delete query.sort
      Object.keys(query).forEach(
        (k) => query[k] === undefined && delete query[k],
      )
      this.$router.replace({ query })
    },
    togglePriceSort() {
      this.setQuery({
        sort: this.sort === 'price-asc' ? 'price-desc' : 'price-asc',
      })
    },
    addCart(id) {
      this.loadingItem = id
      addToCart(id).finally(() => {
        this.loadingItem = ''
      })
    },
  },
}
</script>

<style scoped lang="scss">
.list-page {
  padding-top: var(--ft-space-3);
}

.crumbs {
  display: flex;
  align-items: center;
  gap: var(--ft-space-2);
  margin-bottom: var(--ft-space-3);
  color: var(--ft-muted);
  font-size: 0.8125rem;

  .bi {
    font-size: 0.625rem;
  }
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr); // 手機上不讓分類按鈕列撐寬整頁
  gap: var(--ft-space-4);

  @media (min-width: 992px) {
    grid-template-columns: 200px minmax(0, 1fr);
  }
}

// ---- 左側分類 ----
.side__title {
  display: flex;
  align-items: center;
  gap: var(--ft-space-2);
  padding-bottom: var(--ft-space-3);
  border-bottom: 1px solid var(--ft-line);
  font-size: 1rem;
}
.side__list {
  margin: 0;
  padding: var(--ft-space-2) 0;
  list-style: none;

  button {
    display: flex;
    justify-content: space-between;
    width: 100%;
    min-height: 44px;
    padding: var(--ft-space-2) var(--ft-space-2) var(--ft-space-2)
      var(--ft-space-4);
    border: 0;
    background: none;
    color: var(--ft-ink);
    text-align: left;
    position: relative;

    &:hover {
      color: var(--ft-green);
    }
    &.active {
      color: var(--ft-green);
      font-weight: 700;

      &::before {
        content: '';
        position: absolute;
        left: 2px;
        top: 50%;
        border: 5px solid transparent;
        border-left-color: currentColor;
        transform: translateY(-50%);
      }
    }
  }
}
.count {
  color: var(--ft-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

// ---- 手機分類膠囊 ----
.chips {
  display: flex;
  gap: var(--ft-space-2);
  overflow-x: auto;
  margin-bottom: var(--ft-space-3);
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}
.chip {
  flex: 0 0 auto;
  min-height: 44px;
  padding: 0 var(--ft-space-4);
  border: 1px solid var(--ft-line);
  border-radius: 999px;
  background: #fff;
  color: var(--ft-ink);
  font-size: 0.875rem;

  &.active {
    border-color: var(--ft-green);
    background: var(--ft-green-soft);
    color: var(--ft-green);
    font-weight: 700;
  }
}

// ---- 排序列 ----
.sortbar {
  display: flex;
  align-items: center;
  gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-3);
  padding: var(--ft-space-2) var(--ft-space-3);
  background: #ecede9;
  border-radius: var(--ft-radius-sm);
  font-size: 0.875rem;
}
.sortbar__label {
  color: var(--ft-ink);
}
.sortbar__opts {
  display: flex;
  gap: var(--ft-space-2);
  flex: 1;

  button {
    flex: 1;
    min-height: 44px;
    padding: 0 var(--ft-space-3);
    border: 0;
    border-radius: var(--ft-radius-sm);
    background: #fff;
    color: var(--ft-ink);
    white-space: nowrap;

    &.active {
      background: var(--ft-green);
      color: #fff;
    }

    @media (min-width: 768px) {
      flex: 0 0 auto;
      min-width: 90px;
    }
  }
}

.search-note {
  font-size: 0.875rem;
  color: var(--ft-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ft-space-3);

  @media (min-width: 768px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
