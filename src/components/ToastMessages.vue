<template>
  <div class="toast-container ft-toasts" aria-live="polite">
    <ToastVue v-for="msg in toast.messages" :key="msg.id" :msg="msg" />
  </div>
</template>

<script setup>
import ToastVue from '../components/ToastVue.vue'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
// 換版型時從空的開始，舊訊息不會再跳一次
toast.clear()
</script>

<style scoped>
.ft-toasts {
  position: fixed;
  top: calc(var(--ft-header-h, 64px) + 0.75rem);
  right: 0.75rem;
  z-index: 1090;
}
</style>
