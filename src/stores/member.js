import { ref } from 'vue'
import { defineStore } from 'pinia'
import memberAuth from '@/methods/memberAuth'

// 會員登入狀態。帳號資料的存取都交給 memberAuth，這裡只負責讓畫面同步
export const useMemberStore = defineStore('member', () => {
  const member = ref(memberAuth.current())

  // 重新讀取登入狀態，其他分頁登入或登出後也能取得最新結果
  function refresh() {
    member.value = memberAuth.current()
    return member.value
  }

  async function register(form) {
    await memberAuth.register(form)
    return refresh()
  }

  async function login(form) {
    await memberAuth.login(form)
    return refresh()
  }

  function logout() {
    memberAuth.logout()
    refresh()
  }

  function addOrder(orderId) {
    memberAuth.addOrder(orderId)
    refresh()
  }

  return { member, refresh, register, login, logout, addOrder }
})
