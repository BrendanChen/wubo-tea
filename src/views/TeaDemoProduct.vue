<template>
  <section class="container py-5">
    <p>茶茶練習商品・僅供預覽</p>
    <div v-if="product" class="mx-auto" style="max-width: 420px">
      <h1>{{ product.title }}</h1>
      <ProductCard :product="product" preview />
    </div>
    <p v-else role="status">{{ status }}</p>
    <router-link class="btn btn-outline-secondary mt-3" to="/"
      >回首頁</router-link
    >
  </section>
</template>

<script>
import ProductCard from '@/components/shop/ProductCard.vue'
import { chatUrl } from '@/methods/api'

export default {
  components: { ProductCard },
  data: () => ({ products: [], status: '讀取商品中…' }),
  computed: {
    product() {
      return this.products.find((item) => item.id === this.$route.params.id)
    },
  },
  async mounted() {
    try {
      const { data } = await this.$http.get(chatUrl + '/demo-products')
      this.products = data.products
      this.status = '找不到這款練習商品。'
    } catch {
      this.status = '無法讀取練習商品，請確認茶茶後端已啟動。'
    }
  },
}
</script>
