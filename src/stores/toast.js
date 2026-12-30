import { ref } from 'vue'
import { defineStore } from 'pinia'

let nextId = 0

// 全站的 toast 訊息，由 ToastMessages.vue 顯示
export const useToastStore = defineStore('toast', () => {
  const messages = ref([])

  function push({ style = 'success', title, content }) {
    messages.value.push({ id: nextId++, style, title, content })
    // 只保留最近 4 則，避免越疊越多
    if (messages.value.length > 4) messages.value.shift()
  }

  function clear() {
    messages.value = []
  }

  return { messages, push, clear }
})
