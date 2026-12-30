<template>
  <div
    ref="modal"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="couponModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered">
      <form class="modal-content border-0" @submit.prevent="submit">
        <div class="modal-header">
          <h2 id="couponModalLabel" class="modal-title h5">
            {{ isNew ? '新增優惠券' : '編輯優惠券' }}
          </h2>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="關閉"
          ></button>
        </div>
        <div class="modal-body">
          <div class="mb-3">
            <label for="coupon-title" class="form-label"
              >名稱 <span class="text-danger">*</span></label
            >
            <input
              id="coupon-title"
              v-model.trim="temp.title"
              type="text"
              class="form-control"
              placeholder="例如：新會員 9 折"
              required
            />
          </div>
          <div class="mb-3">
            <label for="coupon-code-admin" class="form-label"
              >優惠碼 <span class="text-danger">*</span></label
            >
            <input
              id="coupon-code-admin"
              v-model.trim="temp.code"
              type="text"
              class="form-control text-uppercase"
              placeholder="例如：WELCOME10"
              autocomplete="off"
              required
            />
          </div>
          <div class="row g-3 mb-3">
            <div class="col-6">
              <label for="coupon-percent" class="form-label"
                >折扣後 % <span class="text-danger">*</span></label
              >
              <div class="input-group">
                <input
                  id="coupon-percent"
                  v-model.number="temp.percent"
                  type="number"
                  min="1"
                  max="100"
                  class="form-control"
                  aria-describedby="coupon-percent-hint"
                  required
                />
                <span class="input-group-text">%</span>
              </div>
              <div id="coupon-percent-hint" class="form-text">
                {{
                  temp.percent
                    ? `等於打 ${temp.percent / 10} 折`
                    : '例如 90 = 打 9 折'
                }}
              </div>
            </div>
            <div class="col-6">
              <label for="coupon-due" class="form-label"
                >到期日 <span class="text-danger">*</span></label
              >
              <input
                id="coupon-due"
                v-model="dueDate"
                type="date"
                class="form-control"
                required
              />
            </div>
          </div>
          <div class="form-check form-switch">
            <input
              id="coupon-enabled"
              v-model="temp.is_enabled"
              class="form-check-input"
              type="checkbox"
              role="switch"
              :true-value="1"
              :false-value="0"
            />
            <label class="form-check-label" for="coupon-enabled">啟用</label>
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
import { ref, watch } from 'vue'
import { useModal } from '@/composables/useModal'

const props = defineProps({
  coupon: { type: Object, default: () => ({}) },
  isNew: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
})
const emit = defineEmits(['update-coupon'])

const { showModal, hideModal } = useModal()
defineExpose({ showModal, hideModal })

const temp = ref({})
const dueDate = ref('')

// 日期 <-> API 用的 unix 秒數
const toDateInput = (unix) => {
  const d = unix ? new Date(unix * 1000) : new Date(Date.now() + 30 * 86400000)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

watch(
  () => props.coupon,
  (coupon) => {
    temp.value = { is_enabled: 1, percent: 90, ...coupon }
    dueDate.value = toDateInput(coupon.due_date)
  },
)

function submit() {
  // 到期日當天 23:59:59 前都有效
  const due = Math.floor(new Date(`${dueDate.value}T23:59:59`).getTime() / 1000)
  emit('update-coupon', { ...temp.value, due_date: due })
}
</script>
