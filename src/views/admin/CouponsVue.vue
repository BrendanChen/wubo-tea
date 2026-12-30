<template>
  <div>
    <div class="admin-head">
      <div>
        <h1>優惠券</h1>
        <p>顧客在購物車輸入優惠碼即可折扣</p>
      </div>
      <button class="btn btn-primary" type="button" @click="openModal(true)">
        <i class="bi bi-plus-lg" aria-hidden="true"></i> 新增優惠券
      </button>
    </div>

    <div class="admin-card">
      <div v-if="isLoading" class="text-center py-5 text-secondary">
        <span class="spinner-border" aria-hidden="true"></span>
        <span class="visually-hidden">載入中</span>
      </div>
      <div v-else-if="!coupons.length" class="ft-state">
        <i class="bi bi-ticket-perforated" aria-hidden="true"></i>
        <p>還沒有優惠券</p>
        <button class="btn btn-primary" type="button" @click="openModal(true)">
          建立第一張優惠券
        </button>
      </div>
      <div v-else class="table-responsive">
        <table class="table table-hover table-stack">
          <thead>
            <tr>
              <th scope="col">名稱</th>
              <th scope="col">優惠碼</th>
              <th scope="col">折扣</th>
              <th scope="col">到期日</th>
              <th scope="col">狀態</th>
              <th scope="col" class="text-end">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in coupons" :key="item.id">
              <td class="cell-main fw-medium">{{ item.title }}</td>
              <td data-label="優惠碼">
                <code class="code">{{ item.code }}</code>
              </td>
              <td data-label="折扣">{{ item.percent / 10 }} 折</td>
              <td
                data-label="到期日"
                :class="{ 'text-danger': isExpired(item) }"
              >
                {{ formatDate(item.due_date)
                }}<span v-if="isExpired(item)">（已過期）</span>
              </td>
              <td>
                <span
                  v-if="item.is_enabled && !isExpired(item)"
                  class="badge rounded-pill text-bg-success"
                  >使用中</span
                >
                <span v-else class="badge rounded-pill text-bg-light border"
                  >停用</span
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
                    @click="openDel(item)"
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

    <PaginationVue :pages="pagination" @emit-pages="getCoupons" />
    <CouponModal
      ref="couponModal"
      :coupon="tempCoupon"
      :is-new="isNew"
      :saving="saving"
      @update-coupon="updateCoupon"
    />
    <DelModal
      ref="delModal"
      :item="tempCoupon"
      kind="優惠券"
      @del-item="delCoupon"
    />
  </div>
</template>

<script setup>
import { ref, useTemplateRef } from 'vue'
import axios from 'axios'
import PaginationVue from '@/components/PaginationVue.vue'
import DelModal from '@/components/DelModal.vue'
import CouponModal from '@/components/admin/CouponModal.vue'
import { adminUrl } from '@/methods/api'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const couponModal = useTemplateRef('couponModal')
const delModal = useTemplateRef('delModal')

const coupons = ref([])
const pagination = ref({})
const isLoading = ref(false)
const tempCoupon = ref({})
const isNew = ref(false)
const saving = ref(false)

function getCoupons(page = 1) {
  isLoading.value = true
  axios
    .get(adminUrl(`coupons?page=${page}`))
    .then((res) => {
      if (res.data.success) {
        coupons.value = res.data.coupons
        pagination.value = res.data.pagination
      }
    })
    .finally(() => {
      isLoading.value = false
    })
}

function formatDate(unix) {
  return new Date(unix * 1000).toLocaleDateString('zh-TW')
}

function isExpired(item) {
  return item.due_date * 1000 < Date.now()
}

function openModal(createNew, item) {
  tempCoupon.value = createNew ? {} : { ...item }
  isNew.value = createNew
  couponModal.value.showModal()
}

function updateCoupon(coupon) {
  const api = isNew.value ? adminUrl('coupon') : adminUrl(`coupon/${coupon.id}`)
  const method = isNew.value ? 'post' : 'put'
  saving.value = true
  axios[method](api, { data: coupon })
    .then((res) => {
      if (res.data.success) {
        couponModal.value.hideModal()
        getCoupons(pagination.value.current_page || 1)
        toast.push({
          style: 'success',
          title: isNew.value ? '優惠券已新增' : '優惠券已更新',
        })
      } else {
        const msg = res.data.message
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

function openDel(item) {
  tempCoupon.value = { ...item }
  delModal.value.showModal()
}

function delCoupon() {
  axios.delete(adminUrl(`coupon/${tempCoupon.value.id}`)).then((res) => {
    delModal.value.hideModal()
    toast.push({
      style: res.data.success ? 'success' : 'danger',
      title: res.data.success ? '優惠券已刪除' : '刪除失敗',
    })
    getCoupons(pagination.value.current_page || 1)
  })
}

getCoupons()
</script>

<style scoped>
.code {
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--ft-green-soft);
  color: var(--ft-green-dark);
}
</style>
