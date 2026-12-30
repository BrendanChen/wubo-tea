<template>
  <div
    ref="modal"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="productModalLabel"
    aria-hidden="true"
  >
    <div
      class="modal-dialog modal-xl modal-dialog-scrollable modal-fullscreen-md-down"
    >
      <form class="modal-content border-0" @submit.prevent="submit">
        <div class="modal-header">
          <h2 id="productModalLabel" class="modal-title h5">
            {{ isNew ? '新增產品' : '編輯產品' }}
          </h2>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="關閉"
          ></button>
        </div>

        <div class="modal-body">
          <div class="row g-4">
            <!-- 圖片 -->
            <div class="col-lg-4">
              <div class="preview mb-3">
                <img
                  v-if="tempProduct.imageUrl"
                  :src="tempProduct.imageUrl"
                  alt="主圖預覽"
                />
                <span v-else class="text-secondary">
                  <i class="bi bi-image fs-1 d-block" aria-hidden="true"></i
                  >尚未設定主圖
                </span>
              </div>
              <div class="mb-3">
                <label for="image" class="form-label">主圖網址</label>
                <input
                  id="image"
                  v-model.trim="tempProduct.imageUrl"
                  type="url"
                  class="form-control"
                  placeholder="https://"
                />
              </div>
              <div class="mb-3">
                <label for="customFile" class="form-label">
                  或上傳圖片
                  <span
                    v-if="uploading"
                    class="spinner-border spinner-border-sm ms-1"
                    aria-hidden="true"
                  ></span>
                </label>
                <input
                  id="customFile"
                  ref="fileInput"
                  type="file"
                  accept="image/*"
                  class="form-control"
                  :disabled="uploading"
                  @change="uploadFile"
                />
                <p v-if="uploadError" class="text-danger small mt-1 mb-0">
                  {{ uploadError }}
                </p>
              </div>

              <!-- 多圖 -->
              <fieldset>
                <legend class="form-label fs-6">其他圖片</legend>
                <div
                  v-for="(image, key) in tempProduct.imagesUrl"
                  :key="key"
                  class="mb-2 input-group"
                >
                  <input
                    v-model.trim="tempProduct.imagesUrl[key]"
                    type="url"
                    class="form-control"
                    placeholder="圖片網址"
                    :aria-label="`第 ${key + 1} 張圖片網址`"
                  />
                  <button
                    type="button"
                    class="btn btn-outline-danger"
                    :aria-label="`移除第 ${key + 1} 張圖片`"
                    @click="tempProduct.imagesUrl.splice(key, 1)"
                  >
                    <i class="bi bi-x-lg" aria-hidden="true"></i>
                  </button>
                </div>
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm w-100"
                  @click="tempProduct.imagesUrl.push('')"
                >
                  <i class="bi bi-plus-lg" aria-hidden="true"></i> 新增圖片
                </button>
              </fieldset>
            </div>

            <!-- 內容 -->
            <div class="col-lg-8">
              <div class="mb-3">
                <label for="title" class="form-label"
                  >產品名稱 <span class="text-danger">*</span></label
                >
                <input
                  id="title"
                  v-model.trim="tempProduct.title"
                  type="text"
                  class="form-control"
                  required
                />
              </div>

              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="category" class="form-label"
                    >分類 <span class="text-danger">*</span></label
                  >
                  <input
                    id="category"
                    v-model.trim="tempProduct.category"
                    type="text"
                    class="form-control"
                    list="category-options"
                    aria-describedby="category-hint"
                    required
                  />
                  <datalist id="category-options">
                    <option
                      v-for="c in categories"
                      :key="c.value"
                      :value="c.value"
                    >
                      {{ c.label }}
                    </option>
                  </datalist>
                  <div id="category-hint" class="form-text">
                    前台分類代碼：{{
                      categories.map((c) => `${c.value} ${c.label}`).join('、')
                    }}
                  </div>
                </div>
                <div class="col-md-6">
                  <label for="unit" class="form-label"
                    >單位 <span class="text-danger">*</span></label
                  >
                  <input
                    id="unit"
                    v-model.trim="tempProduct.unit"
                    type="text"
                    class="form-control"
                    placeholder="例如：盒、包、150g"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label for="origin_price" class="form-label"
                    >原價 <span class="text-danger">*</span></label
                  >
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input
                      id="origin_price"
                      v-model.number="tempProduct.origin_price"
                      type="number"
                      min="0"
                      class="form-control"
                      required
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <label for="price" class="form-label"
                    >售價 <span class="text-danger">*</span></label
                  >
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input
                      id="price"
                      v-model.number="tempProduct.price"
                      type="number"
                      min="0"
                      class="form-control"
                      required
                    />
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label for="description" class="form-label">產品描述</label>
                <textarea
                  id="description"
                  v-model="tempProduct.description"
                  rows="3"
                  class="form-control"
                  placeholder="顯示在商品頁的簡短介紹"
                ></textarea>
              </div>
              <div class="mb-3">
                <label for="content" class="form-label">說明內容</label>
                <textarea
                  id="content"
                  v-model="tempProduct.content"
                  rows="4"
                  class="form-control"
                  placeholder="沖泡方式、產地、保存方式等"
                ></textarea>
              </div>
              <div class="form-check form-switch">
                <input
                  id="is_enabled"
                  v-model="tempProduct.is_enabled"
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  :true-value="1"
                  :false-value="0"
                />
                <label class="form-check-label" for="is_enabled"
                  >在前台上架</label
                >
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-outline-secondary"
            data-bs-dismiss="modal"
          >
            取消
          </button>
          <button type="submit" class="btn btn-primary px-4" :disabled="saving">
            <span
              v-if="saving"
              class="spinner-border spinner-border-sm me-1"
              aria-hidden="true"
            ></span>
            {{ isNew ? '新增' : '儲存' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, useTemplateRef, watch } from 'vue'
import axios from 'axios'
import { useModal } from '@/composables/useModal'
import { categories } from '@/methods/categories'
import { adminUrl } from '@/methods/api'

const props = defineProps({
  product: { type: Object, default: () => ({}) },
  isNew: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
})
const emit = defineEmits(['update-product'])

const { showModal, hideModal } = useModal()
defineExpose({ showModal, hideModal })

const fileInput = useTemplateRef('fileInput')
const tempProduct = ref({ imagesUrl: [] })
const uploading = ref(false)
const uploadError = ref('')

// 父層換了要編輯的產品，就複製一份到表單
watch(
  () => props.product,
  (product) => {
    tempProduct.value = {
      is_enabled: 0,
      ...product,
      imagesUrl: Array.isArray(product.imagesUrl) ? [...product.imagesUrl] : [],
    }
    uploadError.value = ''
    if (fileInput.value) fileInput.value.value = ''
  },
)

function submit() {
  // 去掉空白的多圖欄位
  emit('update-product', {
    ...tempProduct.value,
    imagesUrl: tempProduct.value.imagesUrl.filter(Boolean),
  })
}

function uploadFile() {
  const uploadedFile = fileInput.value.files[0]
  if (!uploadedFile) return
  const formData = new FormData()
  formData.append('file-to-upload', uploadedFile)
  uploading.value = true
  uploadError.value = ''
  axios
    .post(adminUrl('upload'), formData)
    .then((res) => {
      if (res.data.success) {
        tempProduct.value.imageUrl = res.data.imageUrl
      } else {
        uploadError.value = res.data.message?.message || '上傳失敗'
      }
    })
    .catch(() => {
      uploadError.value = '上傳失敗，請確認檔案大小與格式'
    })
    .finally(() => {
      uploading.value = false
    })
}
</script>

<style scoped lang="scss">
.preview {
  display: grid;
  place-items: center;
  aspect-ratio: 1 / 1;
  border: 1px dashed var(--ft-line);
  border-radius: var(--ft-radius);
  background: var(--ft-page);
  overflow: hidden;
  text-align: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
