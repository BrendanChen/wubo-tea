<template>
  <article class="card-p" :class="{ 'card-p--preview': preview }">
    <component
      :is="preview ? 'div' : 'router-link'"
      :to="preview ? undefined : `/product/${product.id}`"
      class="card-p__link"
    >
      <div v-if="showImage" class="card-p__img">
        <img
          :src="product.imageUrl || fallbackImage"
          :alt="product.title"
          loading="lazy"
          width="300"
          height="300"
        />
        <span v-if="discount > 0" class="card-p__off">{{ discount }}% OFF</span>
      </div>
      <div class="card-p__body">
        <h3 class="card-p__title">{{ product.title }}</h3>
        <p v-if="flavorText" class="card-p__flavor">{{ flavorText }}</p>
        <p class="card-p__meta">
          {{ product.unit ? categoryName + '・' + product.unit : categoryName }}
        </p>
        <p class="card-p__price">
          <span class="ft-price">
            <small>NT$</small>{{ $filters.currency(product.price) }}
          </span>
          <span v-if="discount > 0" class="ft-price-origin"
            >${{ $filters.currency(product.origin_price) }}</span
          >
        </p>
      </div>
    </component>
    <details v-if="preview" class="px-2 pb-2">
      <summary>查看商品編號</summary>
      {{ product.id }}
    </details>
    <small v-if="preview && showImage && !product.imageUrl" class="px-2"
      >商品示意圖</small
    >
    <button
      v-if="!preview"
      type="button"
      class="card-p__add"
      :disabled="loading"
      :aria-label="`將 ${product.title} 加入購物車`"
      @click="$emit('add', product.id)"
    >
      <span
        v-if="loading"
        class="spinner-border spinner-border-sm"
        aria-hidden="true"
      ></span>
      <i v-else class="bi bi-cart-plus" aria-hidden="true"></i>
    </button>
  </article>
</template>

<script>
import { categoryLabel } from '@/methods/categories'
import { getFlavor } from '@/methods/flavor'
import fallbackImage from '@/assets/images/products-image.jpg'

export default {
  name: 'ProductCard',
  props: {
    product: { type: Object, required: true },
    preview: { type: Boolean, default: false },
    showImage: { type: Boolean, default: true },
    loading: { type: Boolean, default: false },
  },
  emits: ['add'],
  data: () => ({ fallbackImage }),
  computed: {
    flavorText() {
      const flavor = getFlavor(this.product)
      return flavor ? flavor.tags.slice(0, 2).join('・') : ''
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
}
</script>

<style scoped lang="scss">
.card-p {
  position: relative;
  min-width: 0;
  height: 100%;
  background: #fff;
  border: 1px solid transparent;
  border-radius: var(--ft-radius-sm);
  box-shadow: var(--ft-shadow-sm);
  overflow: hidden;
  transition:
    border-color 0.15s,
    transform 0.15s,
    box-shadow 0.15s;

  @media (hover: hover) {
    &:hover {
      border-color: var(--ft-green);
      transform: translateY(-2px);
      box-shadow: var(--ft-shadow);
    }
  }
}

.card-p__link {
  display: flex;
  flex-direction: column;
  height: 100%;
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
.card-p__off {
  position: absolute;
  top: 0;
  right: 0;
  padding: 2px 6px;
  background: var(--ft-red-soft);
  color: var(--ft-red);
  font-size: 0.75rem;
  font-weight: 700;
}

.card-p__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: var(--ft-space-2) var(--ft-space-2) var(--ft-space-3);
}
.card-p__title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.8em;
  margin: 0 0 var(--ft-space-1);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.4;
}
.card-p__flavor,
.card-p__meta {
  margin: 0 0 var(--ft-space-2);
  color: var(--ft-muted);
  font-size: 0.75rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-p__flavor {
  margin-bottom: var(--ft-space-1);
  color: var(--ft-green);
}
.card-p__price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--ft-space-1) var(--ft-space-2);
  margin: auto 48px 0 0;

  .ft-price {
    font-size: 1.0625rem;
  }
  small {
    font-size: 0.75rem;
    margin-right: 1px;
  }
}

.card-p__add {
  position: absolute;
  right: var(--ft-space-2);
  bottom: var(--ft-space-2);
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--ft-green);
  border-radius: 50%;
  background: #fff;
  color: var(--ft-green);
  font-size: 1.125rem;

  &:hover:not(:disabled) {
    background: var(--ft-green);
    color: #fff;
  }
  &:disabled {
    opacity: 0.6;
  }
}
.card-p--preview {
  height: auto;
  margin: 8px 0;
  .card-p__link {
    height: auto;
    flex-direction: row;
    align-items: center;
  }
  .card-p__img {
    flex: 0 0 32%;
    img {
      height: auto;
    }
  }
}
</style>
