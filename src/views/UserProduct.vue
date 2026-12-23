<template>
  <div class="ft-container product-page">
    <nav aria-label="麵包屑" class="crumbs">
      <router-link to="/">首頁</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link to="/products">所有商品</router-link>
      <template v-if="product.category">
        <i class="bi bi-chevron-right" aria-hidden="true"></i>
        <router-link
          :to="{ path: '/products', query: { category: product.category } }"
          >{{ categoryName }}</router-link
        >
      </template>
    </nav>

    <!-- 載入中 -->
    <div v-if="status === 'loading'" class="ft-panel detail" aria-busy="true">
      <div class="ft-skeleton gallery__main"></div>
      <div>
        <div class="ft-skeleton mb-3" style="height: 28px; width: 80%"></div>
        <div class="ft-skeleton mb-3" style="height: 72px"></div>
        <div class="ft-skeleton" style="height: 120px"></div>
      </div>
      <span class="visually-hidden">商品載入中</span>
    </div>

    <!-- 找不到 / 錯誤 -->
    <div v-else-if="status === 'error'" class="ft-panel ft-state">
      <i class="bi bi-emoji-frown" aria-hidden="true"></i>
      <p>找不到這個商品，可能已經下架了。</p>
      <router-link to="/products" class="btn btn-primary"
        >回到商品列表</router-link
      >
    </div>

    <template v-else>
      <section class="ft-panel detail" aria-labelledby="product-title">
        <!-- 圖片 -->
        <div class="gallery">
          <img
            class="gallery__main"
            :src="activeImage"
            :alt="product.title"
            width="600"
            height="600"
          />
          <p v-if="showPackNote" class="gallery__note">
            包裝為設計示意圖，實際包裝可能不同。
          </p>
          <div
            v-if="images.length > 1"
            class="gallery__thumbs"
            role="group"
            aria-label="商品圖片"
          >
            <button
              v-for="(img, i) in images"
              :key="img + i"
              type="button"
              :class="{ active: img === activeImage }"
              :aria-label="`第 ${i + 1} 張圖片`"
              :aria-pressed="img === activeImage"
              @click="activeImage = img"
            >
              <img :src="img" alt="" loading="lazy" width="80" height="80" />
            </button>
          </div>
        </div>

        <!-- 資訊與購買 -->
        <div class="info">
          <h1 id="product-title" class="info__title">
            <span v-if="discount > 0" class="tag">特價</span>
            {{ product.title }}
          </h1>
          <ul v-if="flavor" class="flavor-tags list-unstyled">
            <li v-for="(tag, index) in flavor.tags" :key="index">{{ tag }}</li>
          </ul>

          <div class="price-box">
            <span v-if="discount > 0" class="ft-price-origin"
              >${{ $filters.currency(product.origin_price) }}</span
            >
            <span class="ft-price price-box__now">
              <small>NT$</small>{{ $filters.currency(product.price) }}
            </span>
            <span v-if="discount > 0" class="price-box__off"
              >{{ discount }}% OFF</span
            >
          </div>

          <dl class="specs">
            <div>
              <dt>分類</dt>
              <dd>{{ categoryName }}</dd>
            </div>
            <div v-if="product.unit">
              <dt>規格</dt>
              <dd>
                <span class="unit-chip">{{ product.unit }}</span>
              </dd>
            </div>
            <div>
              <dt>運送</dt>
              <dd class="text-secondary">
                <i class="bi bi-truck" aria-hidden="true"></i> 宅配到府
              </dd>
            </div>
            <div>
              <dt id="qty-label">數量</dt>
              <dd>
                <QtyStepper v-model="qty" :disabled="inCart" label="購買數量" />
                <span v-if="inCart" class="in-cart-note">已在購物車中</span>
              </dd>
            </div>
          </dl>

          <div class="actions d-none d-lg-flex">
            <button
              type="button"
              class="btn btn-outline-primary btn-lg act act--cart"
              :disabled="adding"
              @click="addCart"
            >
              <span
                v-if="adding"
                class="spinner-border spinner-border-sm"
                aria-hidden="true"
              ></span>
              <i v-else class="bi bi-cart-plus" aria-hidden="true"></i>
              加入購物車
            </button>
            <button
              type="button"
              class="btn btn-primary btn-lg act"
              :disabled="adding"
              @click="buyNow"
            >
              直接購買
            </button>
          </div>
        </div>
      </section>

      <!-- 商品詳情 -->
      <section class="ft-panel desc" aria-labelledby="desc-title">
        <h2 id="desc-title" class="ft-section-title mb-3">商品詳情</h2>
        <div
          v-if="flavorProfile.length || brewItems.length"
          class="flavor-details"
        >
          <section
            v-if="flavorProfile.length"
            class="flavor-details__section"
            aria-labelledby="profile-title"
          >
            <h3 id="profile-title">風味</h3>
            <dl class="profile">
              <div
                v-for="item in flavorProfile"
                :key="item.label"
                class="profile__row"
              >
                <dt>{{ item.label }}</dt>
                <dd>
                  <span class="profile__track" aria-hidden="true">
                    <span :style="{ width: item.score * 20 + '%' }"></span>
                  </span>
                  <span class="profile__score">{{ item.score }} / 5</span>
                </dd>
              </div>
            </dl>
          </section>
          <section
            v-if="brewItems.length"
            class="flavor-details__section"
            aria-labelledby="brew-title"
          >
            <h3 id="brew-title">沖泡建議</h3>
            <dl class="brew">
              <div
                v-for="item in brewItems"
                :key="item.label"
                class="brew__item"
              >
                <dt>
                  <i class="bi" :class="item.icon" aria-hidden="true"></i>
                  {{ item.label }}
                </dt>
                <dd>{{ item.value }}</dd>
              </div>
            </dl>
          </section>
        </div>
        <p v-if="product.description" class="desc__text">
          {{ product.description }}
        </p>
        <p v-if="visibleContent" class="desc__text">{{ visibleContent }}</p>
        <p
          v-if="
            !product.description &&
            !visibleContent &&
            !flavorProfile.length &&
            !brewItems.length
          "
          class="text-secondary"
        >
          賣家尚未提供商品說明。
        </p>
      </section>

      <!-- 手機：底部固定按鈕列 -->
      <div class="buybar d-lg-none">
        <router-link to="/cart" class="buybar__icon" aria-label="前往購物車">
          <i class="bi bi-cart3" aria-hidden="true"></i>
          <span>購物車</span>
        </router-link>
        <button
          type="button"
          class="buybar__cart"
          :disabled="adding"
          @click="addCart"
        >
          <span
            v-if="adding"
            class="spinner-border spinner-border-sm"
            aria-hidden="true"
          ></span>
          <i v-else class="bi bi-cart-plus" aria-hidden="true"></i>
          加入購物車
        </button>
        <button
          type="button"
          class="buybar__buy"
          :disabled="adding"
          @click="buyNow"
        >
          直接購買
        </button>
      </div>
    </template>
  </div>
</template>

<script>
import QtyStepper from '@/components/shop/QtyStepper.vue'
import cartHelper from '@/methods/cartHelper'
import emitter from '@/methods/emitter'
import { categoryLabel } from '@/methods/categories'
import { apiUrl } from '@/methods/api'
import { addToCart } from '@/methods/cartActions'
import { getFlavor } from '@/methods/flavor'
import { getProductImage, isPackImage } from '@/methods/productImage'

export default {
  components: { QtyStepper },
  data() {
    return {
      product: {},
      status: 'loading', // loading | done | error
      activeImage: '',
      qty: 1,
      adding: false,
      inCart: false,
    }
  },
  computed: {
    flavor() {
      return getFlavor(this.product)
    },
    flavorProfile() {
      if (!this.flavor?.profile) return []
      const { aroma, sweet, roast, body } = this.flavor.profile
      return [
        { label: '香氣', score: aroma },
        { label: '甜度', score: sweet },
        { label: '焙火', score: roast },
        { label: '濃郁', score: body },
      ]
    },
    brewItems() {
      if (!this.flavor?.brew) return []
      const { grams, ml, temp, seconds, infusions } = this.flavor.brew
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor(seconds / 60) % 60
      const remainder = seconds % 60
      const time = [
        hours && `${hours} 小時`,
        minutes && `${minutes} 分鐘`,
        remainder && `${remainder} 秒`,
      ]
        .filter(Boolean)
        .join(' ')

      const items = [
        { label: '茶葉', icon: 'bi-flower1', value: `${grams}g` },
        { label: '水量', icon: 'bi-droplet', value: `${ml}ml` },
        {
          label: '水溫',
          icon: 'bi-thermometer',
          value: temp == null ? '冷泡' : `${temp}°C`,
        },
        { label: '時間', icon: 'bi-hourglass-split', value: time },
      ]
      if (infusions > 1) {
        items.push({
          label: '可回沖',
          icon: 'bi-arrow-repeat',
          value: `${infusions} 次`,
        })
      }
      return items
    },
    visibleContent() {
      const { content } = this.product
      if (!content || !this.flavor?.brew) return content

      // 有沖泡卡片時，保留商品內容中的其他說明。
      return content
        .split(/\r?\n/)
        .filter((line) => !/^\s*(沖泡建議|冷泡方式|煮奶茶方式)/.test(line))
        .join('\n')
        .trim()
    },
    images() {
      const extra = Array.isArray(this.product.imagesUrl)
        ? this.product.imagesUrl
        : []
      return [getProductImage(this.product), ...extra].filter(Boolean)
    },
    showPackNote() {
      return isPackImage(this.product)
    },
    discount() {
      const { price, origin_price: origin } = this.product
      if (!origin || !price || origin <= price) return 0
      return Math.round((1 - price / origin) * 100)
    },
    categoryName() {
      return categoryLabel(this.product.category)
    },
  },
  watch: {
    // 從一個商品頁連到另一個商品頁時重新載入
    '$route.params.id'(id) {
      if (id) this.getProduct()
    },
  },
  created() {
    this.getProduct()
  },
  mounted() {
    emitter.on('cartUpdated', this.syncInCart)
    emitter.on('cartDelete', this.syncInCart)
  },
  beforeUnmount() {
    emitter.off('cartUpdated', this.syncInCart)
    emitter.off('cartDelete', this.syncInCart)
  },
  methods: {
    getProduct() {
      const productId = this.$route.params.id
      this.status = 'loading'
      this.qty = 1
      this.syncInCart()
      this.$http
        .get(apiUrl(`product/${productId}`))
        .then((res) => {
          if (!res.data.success) throw new Error('not found')
          this.product = res.data.product
          this.activeImage = getProductImage(this.product)
          this.status = 'done'
          document.title = `${this.product.title}｜霧泊茶間`
        })
        .catch(() => {
          this.status = 'error'
        })
    },
    syncInCart() {
      this.inCart = cartHelper.isInCart(this.$route.params.id)
    },
    addCart() {
      this.adding = true
      return addToCart(this.product.id, this.qty).finally(() => {
        this.adding = false
      })
    },
    buyNow() {
      // 已經在購物車就直接過去；否則先加入再前往
      if (cartHelper.isInCart(this.product.id)) {
        this.$router.push('/cart')
        return
      }
      this.addCart().then((ok) => {
        if (ok) this.$router.push('/cart')
      })
    },
  },
}
</script>

<style scoped lang="scss">
.gallery__note {
  margin: var(--ft-space-2) 0 0;
  color: var(--ft-muted);
  font-size: 0.875rem;
}

.product-page {
  padding-top: var(--ft-space-3);
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ft-space-2);
  margin-bottom: var(--ft-space-3);
  color: var(--ft-muted);
  font-size: 0.8125rem;

  .bi {
    font-size: 0.625rem;
  }
}

.detail {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--ft-space-4);
  margin-bottom: var(--ft-space-4);
  padding: var(--ft-space-3);

  @media (min-width: 992px) {
    grid-template-columns: 450px minmax(0, 1fr);
    gap: var(--ft-space-6);
    padding: var(--ft-space-5);
  }
}

// ---- 圖片 ----
.gallery__main {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: var(--ft-radius-sm);
  background: var(--ft-page);
}
.gallery__thumbs {
  display: flex;
  gap: var(--ft-space-2);
  margin-top: var(--ft-space-2);
  overflow-x: auto;

  button {
    flex: 0 0 72px;
    padding: 0;
    border: 2px solid transparent;
    border-radius: var(--ft-radius-sm);
    background: none;
    overflow: hidden;

    &.active {
      border-color: var(--ft-green);
    }
  }
  img {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
  }
}

// ---- 資訊 ----
.info__title {
  margin-bottom: var(--ft-space-4);
  font-size: 1.25rem;
  font-weight: 500;
  line-height: 1.4;
}
.info__title:has(+ .flavor-tags) {
  margin-bottom: var(--ft-space-2);
}
.flavor-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ft-space-2);
  margin: 0 0 var(--ft-space-4);

  li {
    padding: var(--ft-space-1) var(--ft-space-3);
    border-radius: 999px;
    background: var(--ft-green-soft);
    color: var(--ft-green-dark);
    font-size: 0.8125rem;
    overflow-wrap: anywhere;
  }
}
.tag {
  display: inline-block;
  margin-right: var(--ft-space-1);
  padding: 0 6px;
  border-radius: 2px;
  background: var(--ft-red);
  color: #fff;
  font-size: 0.75rem;
  vertical-align: 0.2em;
}

.price-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-4);
  padding: var(--ft-space-4);
  background: var(--ft-page);
  border-radius: var(--ft-radius-sm);
}
.price-box__now {
  font-size: 1.875rem;
  line-height: 1;

  small {
    font-size: 1rem;
    margin-right: 2px;
  }
}
.price-box__off {
  padding: 2px 6px;
  border-radius: 2px;
  background: var(--ft-red);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
}

.specs {
  margin: 0 0 var(--ft-space-5);

  > div {
    display: grid;
    grid-template-columns: 72px 1fr;
    align-items: center;
    padding: var(--ft-space-1) 0;
  }
  dt {
    color: var(--ft-muted);
    font-weight: 400;
    font-size: 0.875rem;
  }
  dd {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ft-space-3);
    margin: 0;
  }
}
.unit-chip {
  padding: var(--ft-space-1) var(--ft-space-3);
  border: 1px solid var(--ft-green);
  border-radius: var(--ft-radius-sm);
  color: var(--ft-green);
  font-size: 0.875rem;
}
.in-cart-note {
  color: var(--ft-muted);
  font-size: 0.8125rem;
}

.actions {
  gap: var(--ft-space-3);
}
.act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ft-space-2);
  min-width: 180px;
}
.act--cart {
  background: var(--ft-green-soft);
}

// ---- 詳情 ----
.desc {
  padding: var(--ft-space-4);

  @media (min-width: 992px) {
    padding: var(--ft-space-5);
  }
}
.desc__text {
  max-width: 70ch;
  white-space: pre-line;
}

.flavor-details {
  display: grid;
  gap: var(--ft-space-4);
  margin-bottom: var(--ft-space-4);

  @media (min-width: 992px) {
    &:has(> :nth-child(2)) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
.flavor-details__section {
  padding: var(--ft-space-4);
  border: 1px solid var(--ft-line);
  border-radius: var(--ft-radius);

  h3 {
    margin-bottom: var(--ft-space-3);
    font-size: 1rem;
  }

  dl,
  dd {
    margin: 0;
  }
}
.profile,
.brew {
  display: grid;
  gap: var(--ft-space-2);
  font-size: 0.875rem;
}
.profile__row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--ft-space-3);

  dd {
    display: flex;
    align-items: center;
    gap: var(--ft-space-2);
  }
}
.profile__track {
  flex: 1;
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--ft-green-soft);

  span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--ft-green);
  }
}
.profile__score {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.brew {
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (min-width: 360px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (min-width: 992px) {
    grid-template-columns: repeat(auto-fit, minmax(4.5rem, 1fr));
  }
}
.brew__item {
  padding: var(--ft-space-2);
  border-radius: var(--ft-radius-sm);
  background: var(--ft-page);
  overflow-wrap: anywhere;

  dt {
    color: var(--ft-green-dark);
    font-weight: 500;
  }

  dd {
    font-weight: 600;
  }
}

// ---- 手機底部按鈕列 ----
.buybar {
  position: fixed;
  inset: auto 0 0 0;
  z-index: 1030;
  display: grid;
  grid-template-columns: 64px 1fr 1fr;
  height: calc(56px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: #fff;
  border-top: 1px solid var(--ft-line);

  button,
  a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--ft-space-1);
    border: 0;
    font-size: 0.875rem;
    text-decoration: none;
  }
}
.buybar__icon {
  flex-direction: column;
  color: var(--ft-green);
  font-size: 0.6875rem !important;

  .bi {
    font-size: 1.25rem;
  }
}
.buybar__cart {
  background: var(--ft-green-soft);
  color: var(--ft-green);
}
.buybar__buy {
  background: var(--ft-green);
  color: #fff;
  font-weight: 700;
}
</style>
