<template>
  <div>
    <div class="admin-head">
      <div>
        <h1>產品管理</h1>
        <p v-if="pagination.total_pages">共 {{ pagination.total_pages }} 頁</p>
      </div>
      <button class="btn btn-primary" type="button" @click="openModal(true)">
        <i class="bi bi-plus-lg" aria-hidden="true"></i> 新增產品
      </button>
    </div>

    <div class="admin-card">
      <div v-if="isLoading" class="text-center py-5 text-secondary">
        <span class="spinner-border" aria-hidden="true"></span>
        <span class="visually-hidden">載入中</span>
      </div>
      <div v-else-if="!products.length" class="ft-state">
        <i class="bi bi-box-seam" aria-hidden="true"></i>
        <p>還沒有任何產品</p>
        <button class="btn btn-primary" type="button" @click="openModal(true)">
          新增第一個產品
        </button>
      </div>
      <div v-else class="table-responsive">
        <table class="table table-hover table-stack">
          <thead>
            <tr>
              <th scope="col">產品</th>
              <th scope="col">分類</th>
              <th scope="col" class="text-end">原價</th>
              <th scope="col" class="text-end">售價</th>
              <th scope="col">狀態</th>
              <th scope="col" class="text-end">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in products" :key="item.id">
              <td class="cell-main">
                <div class="d-flex align-items-center gap-3">
                  <img
                    :src="item.imageUrl"
                    alt=""
                    class="admin-thumb"
                    loading="lazy"
                  />
                  <span class="fw-medium">{{ item.title }}</span>
                </div>
              </td>
              <td data-label="分類">{{ categoryLabel(item.category) }}</td>
              <td data-label="原價" class="text-md-end text-secondary">
                {{ $filters.currency(item.origin_price) }}
              </td>
              <td data-label="售價" class="text-md-end fw-bold">
                {{ $filters.currency(item.price) }}
              </td>
              <td>
                <span
                  v-if="item.is_enabled"
                  class="badge rounded-pill text-bg-success"
                  >上架中</span
                >
                <span v-else class="badge rounded-pill text-bg-light border"
                  >未上架</span
                >
              </td>
              <td class="cell-actions text-md-end">
                <div class="d-flex gap-2 justify-content-md-end">
                  <button
                    class="btn btn-outline-primary btn-sm"
                    type="button"
                    @click="openModal(false, item)"
                  >
                    <i class="bi bi-pencil" aria-hidden="true"></i> 編輯
                  </button>
                  <button
                    class="btn btn-outline-danger btn-sm"
                    type="button"
                    @click="openDelProductModal(item)"
                  >
                    <i class="bi bi-trash3" aria-hidden="true"></i> 刪除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <PaginationVue :pages="pagination" @emit-pages="getProducts" />
    <ProductModal
      ref="productModal"
      :product="tempProduct"
      :is-new="isNew"
      :saving="saving"
      @update-product="updateProduct"
    />
    <DelModal
      ref="delModal"
      :item="tempProduct"
      kind="產品"
      @del-item="delProduct"
    />
  </div>
</template>

<script setup>
import { ref, useTemplateRef } from 'vue'
import axios from 'axios'
import ProductModal from '@/components/ProductModal.vue'
import PaginationVue from '@/components/PaginationVue.vue'
import DelModal from '@/components/DelModal.vue'
import { categoryLabel } from '@/methods/categories'
import { adminUrl } from '@/methods/api'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const productModal = useTemplateRef('productModal')
const delModal = useTemplateRef('delModal')

const products = ref([])
const pagination = ref({})
const tempProduct = ref({})
const isNew = ref(false)
const isLoading = ref(false)
const saving = ref(false)

function getProducts(page = 1) {
  isLoading.value = true
  axios
    .get(adminUrl(`products/?page=${page}`))
    .then((res) => {
      if (res.data.success) {
        products.value = res.data.products
        pagination.value = res.data.pagination
      }
    })
    .finally(() => {
      isLoading.value = false
    })
}

function openModal(createNew, item) {
  tempProduct.value = createNew ? {} : { ...item }
  isNew.value = createNew
  productModal.value.showModal()
}

function updateProduct(item) {
  tempProduct.value = item
  // 新增
  let api = adminUrl('product')
  let httpMethod = 'post'
  // 編輯
  if (!isNew.value) {
    api = adminUrl(`product/${item.id}`)
    httpMethod = 'put'
  }
  saving.value = true
  axios[httpMethod](api, { data: tempProduct.value })
    .then((response) => {
      if (response.data.success) {
        productModal.value.hideModal()
        getProducts(pagination.value.current_page || 1)
        toast.push({
          style: 'success',
          title: isNew.value ? '產品已新增' : '產品已更新',
        })
      } else {
        const msg = response.data.message
        toast.push({
          style: 'danger',
          title: '儲存失敗',
          content: Array.isArray(msg) ? msg.join('、') : msg,
        })
      }
    })
    .catch(() => {
      toast.push({
        style: 'danger',
        title: '儲存失敗',
        content: '請檢查網路連線',
      })
    })
    .finally(() => {
      saving.value = false
    })
}

// 開啟刪除 Modal
function openDelProductModal(item) {
  tempProduct.value = { ...item }
  delModal.value.showModal()
}

function delProduct() {
  axios.delete(adminUrl(`product/${tempProduct.value.id}`)).then((response) => {
    delModal.value.hideModal()
    toast.push({
      style: response.data.success ? 'success' : 'danger',
      title: response.data.success ? '產品已刪除' : '刪除失敗',
    })
    getProducts(pagination.value.current_page || 1)
  })
}

getProducts()
</script>
