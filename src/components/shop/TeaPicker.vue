<template>
  <section class="picker" aria-labelledby="picker-title">
    <h2 id="picker-title">今天想怎麼喝？</h2>
    <fieldset class="picker__ways">
      <legend class="visually-hidden">今天想怎麼喝？</legend>
      <label v-for="(w, i) in ways" :key="w.label">
        <input v-model="current" type="radio" name="picker-way" :value="i" />
        <span>{{ w.label }}</span>
      </label>
    </fieldset>
    <p class="picker__say" aria-live="polite">{{ ways[current].say }}</p>

    <div v-if="main" class="picker__serve">
      <router-link
        :to="`/product/${main.product.id}`"
        class="picker__img"
        tabindex="-1"
        aria-hidden="true"
      >
        <img :src="image(main.product)" alt="" width="600" height="600" />
      </router-link>

      <div class="picker__main">
        <h3>
          <router-link :to="`/product/${main.product.id}`">{{
            main.product.title
          }}</router-link>
        </h3>
        <p>{{ main.why }}</p>
        <p class="picker__price picker__price--main">
          NT${{ $filters.currency(main.product.price) }}
          <s v-if="main.product.origin_price > main.product.price"
            ><span class="visually-hidden">原價</span>NT${{
              $filters.currency(main.product.origin_price)
            }}</s
          >
        </p>
        <p class="picker__spec">{{ spec(main.product) }}</p>
        <button
          type="button"
          class="btn"
          :class="inCart ? 'btn-outline-primary' : 'btn-primary'"
          :disabled="loadingItem === main.product.id"
          :aria-label="
            inCart
              ? `${main.product.title} 已在購物車`
              : `將 ${main.product.title} 加入購物車`
          "
          @click="$emit('add', main.product.id)"
        >
          {{ buttonText }}
        </button>
      </div>

      <ul v-if="others.length" class="picker__also" aria-label="也可以試試">
        <li v-for="o in others" :key="o.product.id">
          <router-link :to="`/product/${o.product.id}`">
            <img
              :src="image(o.product)"
              alt=""
              width="76"
              height="76"
              loading="lazy"
            />
            <span>
              <b>{{ o.product.title }}</b>
              <span>{{ o.why }}</span>
              <span class="picker__price">
                NT${{ $filters.currency(o.product.price) }}
                <s v-if="o.product.origin_price > o.product.price"
                  ><span class="visually-hidden">原價</span>NT${{
                    $filters.currency(o.product.origin_price)
                  }}</s
                >
              </span>
            </span>
          </router-link>
        </li>
      </ul>
    </div>
    <p v-else class="picker__serve">
      這幾款暫時沒有了，<router-link to="/products">看看其他茶</router-link>。
    </p>
  </section>
</template>

<script>
import cartHelper from '@/methods/cartHelper'
import emitter from '@/methods/emitter'
import { getProductImage } from '@/methods/productImage'
import { getGiftContents, getServings } from '@/methods/servings'
import fallbackImage from '@/assets/images/products-image.jpg'

// 每種喝法推三款，第一款是主推；理由取自商品說明。
// 後台下架的商品會自動略過，由下一款遞補。
const ways = [
  {
    label: '第一次喝茶',
    say: '不確定口味的話，先從這幾款開始。',
    picks: [
      ['-P8a65za0_hxABNIWLOS', '一次認識六種茶的風味'],
      ['-P8a3NFil1nKnLRunqlD', '第一次喝烏龍的人也會喜歡'],
      ['-P8a61gaPMIUTulbrLME', '適合第一次喝白茶的人'],
    ],
  },
  {
    label: '想加奶',
    say: '想加奶，挑茶味濃一點的。',
    picks: [
      ['-P8a5zzYTUJRE4huHfkj', '帶麥芽甜香，單喝或加奶都很有存在感'],
      ['-P8a3MCsYGMIHg6De64g', '加奶加糖都好喝'],
      ['-P8a60mhWiChdTKjd8ij', '冬天煮成奶茶最對味'],
    ],
  },
  {
    label: '想喝冰的',
    say: '前一晚放進冰箱，隔天就能喝。',
    picks: [
      ['-P8a3MyeQSqRgqd2Nbxb', '清爽不苦澀的冷泡紅茶'],
      ['-P8a3PTssfv7dlu5kZth', '幾乎不苦澀，夏天的解渴首選'],
      ['-P8a3NWH-HOW3nnPeFQy', '四季都適合，冷泡也很出色'],
    ],
  },
  {
    label: '不要咖啡因',
    say: '怕睡不著的話，喝這幾款。',
    picks: [
      ['-P8a647wLiEmdZfXpvk3', '蘋果般的溫和香氣，睡前一杯好放鬆'],
      ['-P8a64_K-lgYWrZ1zjwX', '酸甜鮮明，熱飲冰飲都好喝'],
      ['-P8a650rfRSdb8UUnrpQ', '清爽組合，飯後解膩'],
    ],
  },
  {
    label: '要送人',
    say: '想送人的話，這幾款都附了說明卡。',
    picks: [
      ['-P8a65X0UVY2nnc4fA1M', '春夏秋冬四款代表茶，附提袋'],
      ['-P8a66P-WIWy9y0CL0gy', '喜歡紅茶的人收到一定開心'],
      ['-P8a65za0_hxABNIWLOS', '一次認識六種茶，附風味筆記卡'],
    ],
  },
]

export default {
  name: 'TeaPicker',
  props: {
    products: { type: Array, required: true },
    loadingItem: { type: String, default: '' },
  },
  emits: ['add'],
  data: () => ({ ways, current: 0, cartIds: cartHelper.getCartItemIds() }),
  computed: {
    picks() {
      return this.ways[this.current].picks
        .map(([id, why]) => ({
          product: this.products.find((p) => p.id === id),
          why,
        }))
        .filter((pick) => pick.product)
    },
    main() {
      return this.picks[0]
    },
    others() {
      return this.picks.slice(1)
    },
    inCart() {
      return this.cartIds.includes(this.main.product.id)
    },
    buttonText() {
      if (this.loadingItem === this.main.product.id) return '加入中…'
      return this.inCart ? '已在購物車' : '加入購物車'
    },
  },
  created() {
    emitter.on('cartUpdated', this.syncCart)
    emitter.on('cartDelete', this.syncCart)
  },
  beforeUnmount() {
    emitter.off('cartUpdated', this.syncCart)
    emitter.off('cartDelete', this.syncCart)
  },
  methods: {
    syncCart() {
      this.cartIds = [...cartHelper.getCartItemIds()]
    },
    image(product) {
      return getProductImage(product) || fallbackImage
    },
    spec(product) {
      const servings = getServings(product)
      if (!servings) return getGiftContents(product) || product.unit
      const each = this.$filters.currency(servings.each)
      return `${servings.amount}，每${servings.word}約 NT$${each}`
    },
  },
}
</script>

<style scoped lang="scss">
.picker {
  max-width: 1040px;
  margin-inline: auto;
  padding: var(--ft-space-7) var(--ft-space-2) 4rem;

  h2,
  h3,
  .picker__say {
    font-family: 'Noto Serif TC', Georgia, serif;
  }
  h2 {
    margin: 0;
    color: var(--ft-green-dark);
    font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2rem);
    font-weight: 600;
  }
  p {
    margin: 0;
  }
  s {
    color: var(--ft-muted);
    font-size: 0.875em;
  }
}
.picker__ways {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ft-space-1) 1.75rem;
  margin: var(--ft-space-3) 0 0;
  padding: 0;
  border: 0;

  label {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    cursor: pointer;
  }
  input {
    position: absolute;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  span {
    border-bottom: 2px solid transparent;
  }
  label:hover span {
    border-color: #b9a67f;
  }
  input:checked + span {
    border-color: var(--ft-green);
    color: var(--ft-green-dark);
    font-weight: 700;
  }
  input:focus-visible + span {
    outline: 3px solid var(--ft-green);
    outline-offset: 4px;
  }
}
.picker .picker__say {
  margin-top: var(--ft-space-5);
  font-size: 1.125rem;
}
.picker__serve {
  display: grid;
  gap: var(--ft-space-5);
  margin-top: var(--ft-space-4);

  @media (min-width: 768px) {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: var(--ft-space-4) var(--ft-space-7);
  }
}
.picker__img {
  img {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: var(--ft-radius);
    object-fit: cover;
  }
  @media (min-width: 768px) {
    grid-row: 1 / 3;
  }
}
.picker__main {
  h3 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.5;
  }
  h3 a {
    color: inherit;
  }
  .btn {
    min-width: 10rem;
    min-height: 48px;
    margin-top: var(--ft-space-4);
  }
}
.picker__price {
  font-variant-numeric: tabular-nums;
}
.picker .picker__price--main {
  margin-top: var(--ft-space-3);
  font-size: 1.25rem;
}
.picker__spec {
  color: var(--ft-muted);
  font-size: 0.9375rem;
}
.picker__also {
  align-self: end;
  margin: 0;
  padding: 0;
  border-top: 1px solid #d9d5c8;
  list-style: none;

  li {
    border-bottom: 1px solid #d9d5c8;
  }
  a {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    align-items: center;
    gap: var(--ft-space-4);
    padding: var(--ft-space-3) 0;
    color: inherit;
    text-decoration: none;
  }
  a:hover b {
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }
  img {
    width: 76px;
    height: 76px;
    border-radius: var(--ft-radius-sm);
    object-fit: cover;
  }
  a > span {
    font-size: 0.9375rem;
  }
  a > span > * {
    display: block;
  }
  b {
    font-size: 1rem;
  }
}
</style>
