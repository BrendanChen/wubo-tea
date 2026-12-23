<template>
  <article class="card-p">
    <router-link :to="`/product/${product.id}`" class="card-p__link">
      <div class="card-p__img">
        <img
          :src="image"
          :alt="product.title"
          loading="lazy"
          width="300"
          height="300"
        />
      </div>
      <div class="card-p__body">
        <h3 class="card-p__title">{{ product.title }}</h3>
        <p v-if="flavorText" class="card-p__flavor">{{ flavorText }}</p>
        <p v-if="product.description" class="card-p__desc">
          {{ product.description }}
        </p>
        <div class="card-p__buy">
          <p
            class="card-p__price"
            :class="{ 'card-p__price--sale': saved > 0 }"
          >
            <span class="card-p__now">
              <small>NT$</small>{{ $filters.currency(product.price) }}
            </span>
            <template v-if="saved > 0">
              <s class="ft-price-origin"
                ><span class="visually-hidden">原價</span>NT${{
                  $filters.currency(product.origin_price)
                }}</s
              >
              <span class="card-p__save"
                >省 NT${{ $filters.currency(saved) }}</span
              >
            </template>
          </p>
          <p class="card-p__unit">
            <template v-if="servings">
              <span>{{ servings.amount }}，</span
              ><span
                >每{{ servings.word }}約 NT${{
                  $filters.currency(servings.each)
                }}</span
              >
            </template>
            <template v-else>{{ giftContents || product.unit }}</template>
          </p>
        </div>
      </div>
    </router-link>
    <button
      type="button"
      class="card-p__add"
      :class="{ 'card-p__add--in': inCart }"
      :disabled="loading"
      :aria-label="
        inCart
          ? `${product.title} 已在購物車`
          : `將 ${product.title} 加入購物車`
      "
      @click="$emit('add', product.id)"
    >
      <span
        v-if="loading"
        class="spinner-border spinner-border-sm"
        aria-hidden="true"
      ></span>
      <template v-else>{{ inCart ? '已在購物車' : '加入購物車' }}</template>
    </button>
  </article>
</template>

<script>
import { getFlavor } from '@/methods/flavor'
import { getServings, getGiftContents } from '@/methods/servings'
import { getProductImage } from '@/methods/productImage'
import cartHelper from '@/methods/cartHelper'
import emitter from '@/methods/emitter'
import fallbackImage from '@/assets/images/products-image.jpg'

export default {
  name: 'ShopProductCard',
  props: {
    product: { type: Object, required: true },
    loading: { type: Boolean, default: false },
  },
  emits: ['add'],
  data: () => ({ fallbackImage, inCart: false }),
  computed: {
    image() {
      return getProductImage(this.product) || this.fallbackImage
    },
    flavorText() {
      const flavor = getFlavor(this.product)
      return flavor ? flavor.tags.slice(0, 2).join('、') : ''
    },
    saved() {
      const { price, origin_price: origin } = this.product
      return origin > price && price > 0 ? origin - price : 0
    },
    servings() {
      return getServings(this.product)
    },
    giftContents() {
      return getGiftContents(this.product)
    },
  },
  watch: {
    'product.id'() {
      this.syncCart()
    },
  },
  created() {
    this.syncCart()
    emitter.on('cartUpdated', this.syncCart)
    emitter.on('cartDelete', this.syncCart)
  },
  beforeUnmount() {
    emitter.off('cartUpdated', this.syncCart)
    emitter.off('cartDelete', this.syncCart)
  },
  methods: {
    syncCart() {
      this.inCart = cartHelper.isInCart(this.product.id)
    },
  },
}
</script>

<style scoped lang="scss">
.card-p {
  position: relative; // 讓隱藏文字留在卡片內，否則會撐寬手機頁面
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  background: #fff;
  border: 1px solid var(--ft-line);
  border-radius: var(--ft-radius);
  overflow: hidden;
  transition: border-color 0.15s;

  @media (hover: hover) {
    &:hover {
      border-color: var(--ft-green);
    }
  }
}

.card-p__link {
  display: flex;
  flex-direction: column;
  flex: 1;
  color: inherit;
  text-decoration: none;

  &:focus-visible {
    outline-offset: -3px;
  }
}

.card-p__img {
  position: relative;
  background: var(--ft-page);

  img {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
  }
}
.card-p__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: var(--ft-space-3) var(--ft-space-3) 0;

  @media (min-width: 768px) {
    padding: var(--ft-space-4) var(--ft-space-4) 0;
  }
}
.card-p__title {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 700;
  line-height: 1.4;

  @media (min-width: 768px) {
    font-size: 1.125rem;
  }
}
.card-p__flavor {
  margin: 2px 0 0;
  color: var(--ft-green);
  font-size: 0.9375rem;
}
// 手機一排兩張，空間留給價格與份數
.card-p__desc {
  display: none;
  margin: var(--ft-space-2) 0 0;
  font-size: 0.9375rem;

  @media (min-width: 768px) {
    display: block;
  }
}
.card-p__buy {
  margin-top: auto;
  padding-top: var(--ft-space-3);
}
.card-p__price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 var(--ft-space-2);
  margin: 0;
}
.card-p__now {
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;

  small {
    margin-right: 2px;
    font-size: 0.875rem;
  }
}
// 紅色只留給真的有特價的商品
.card-p__price--sale .card-p__now,
.card-p__save {
  color: var(--ft-red);
}
.card-p__save {
  font-size: 0.875rem;
  font-weight: 700;
}
.card-p__unit {
  margin: 2px 0 0;
  font-size: 0.875rem;
  line-height: 1.5;

  span {
    display: inline-block;
  }
}

.card-p__add {
  min-height: 44px;
  margin: var(--ft-space-3);
  border: 0;
  border-radius: var(--ft-radius);
  background: var(--ft-green);
  color: #fff;
  font-weight: 700;

  @media (min-width: 768px) {
    margin: var(--ft-space-3) var(--ft-space-4) var(--ft-space-4);
  }
  &:hover:not(:disabled) {
    background: var(--ft-green-dark);
  }
  &:disabled {
    opacity: 0.6;
  }
}
.card-p__add--in,
.card-p__add--in:hover:not(:disabled) {
  background: var(--ft-green-soft);
  color: var(--ft-green-dark);
}
</style>
