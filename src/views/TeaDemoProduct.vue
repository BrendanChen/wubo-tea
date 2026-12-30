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

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import ProductCard from '@/components/shop/ProductCard.vue'
import { chatUrl } from '@/methods/api'

const route = useRoute()

const products = ref([])
const status = ref('讀取商品中…')
const product = computed(() =>
  products.value.find((item) => item.id === route.params.id),
)

onMounted(async () => {
  try {
    const { data } = await axios.get(chatUrl + '/demo-products')
    products.value = data.products
    status.value = '找不到這款練習商品。'
  } catch {
    status.value = '無法讀取練習商品，請確認茶茶後端已啟動。'
  }
})
</script>
