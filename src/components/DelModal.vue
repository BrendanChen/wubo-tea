<template>
  <div
    ref="modal"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="delModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0">
        <div class="modal-body text-center p-4">
          <i
            class="bi bi-exclamation-triangle-fill text-danger fs-1"
            aria-hidden="true"
          ></i>
          <h2 id="delModalLabel" class="h5 mt-2">確定要刪除{{ kind }}？</h2>
          <p class="mb-0">
            <strong class="text-danger">{{ item.title || item.id }}</strong>
            <br />
            <span class="text-secondary small">刪除後將無法恢復</span>
          </p>
        </div>
        <div class="modal-footer justify-content-center border-0 pt-0 pb-4">
          <button
            type="button"
            class="btn btn-outline-secondary px-4"
            data-bs-dismiss="modal"
          >
            取消
          </button>
          <button
            type="button"
            class="btn btn-danger px-4"
            @click="$emit('del-item')"
          >
            確認刪除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { useModal } from '@/composables/useModal'

defineProps({
  item: { type: Object, default: () => ({}) },
  kind: { type: String, default: '' }, // 例如「產品」「訂單」「優惠券」
})
defineEmits(['del-item'])

const { showModal, hideModal } = useModal()
defineExpose({ showModal, hideModal })
</script>
