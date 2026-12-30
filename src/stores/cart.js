import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'
import { apiUrl } from '@/methods/api'
import { useToastStore } from './toast'

const STORAGE_KEY = 'cartItemIds'
const TIMEOUT = 10000

// 購物車內容存在後端，這裡記住已加入的商品 ID（同步到 localStorage），
// 用來顯示紅點與判斷「已在購物車中」
export const useCartStore = defineStore('cart', () => {
  const toast = useToastStore()

  const ids = ref(JSON.parse(localStorage.getItem(STORAGE_KEY)) || [])
  const count = computed(() => ids.value.length)
  // 每次新增商品加 1。購物車頁與填寫訂單頁監看它，重新讀取購物車
  const addedCount = ref(0)

  // 每次變動加 1。查詢購物車前後比對，可看出查詢期間紀錄有沒有變動
  let version = 0
  const getVersion = () => version

  const pendingAdds = new Set()

  // 其他分頁改了購物車紀錄時，這個分頁跟著更新（key 為 null 代表整個清空）
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    ids.value = JSON.parse(event.newValue) || []
    version++
  })

  function save(next) {
    ids.value = next
    version++
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const has = (id) => ids.value.includes(id)

  function add(id) {
    if (has(id)) return
    save([...ids.value, id])
    addedCount.value++
  }

  function remove(id) {
    if (has(id)) save(ids.value.filter((item) => item !== id))
  }

  function clear() {
    ids.value = []
    version++
    localStorage.removeItem(STORAGE_KEY)
  }

  // 以後端購物車為準，覆蓋本機紀錄。內容相同就不更新
  // since 是查詢前的 getVersion()。查詢期間有變動就放棄，避免舊結果蓋掉新紀錄
  function sync(carts, since) {
    if (since !== version) return
    const next = [...new Set(carts.map((item) => item.product_id))]
    if (next.length === ids.value.length && next.every(has)) return
    save(next)
  }

  // 查詢後端購物車有沒有這項商品，並同步本機紀錄。只查詢，不寫入
  async function isInServerCart(id) {
    const since = version
    const { data } = await axios.get(apiUrl('cart'), { timeout: TIMEOUT })
    if (!data.success || !Array.isArray(data.data?.carts)) {
      throw new Error('api')
    }
    const changed = since !== version
    const found = data.data.carts.some((item) => item.product_id === id)
    // 先記錄「有新增」，購物車頁與填寫訂單頁才會重新讀取
    if (found) add(id)
    // 查詢期間紀錄有變動，這份結果可能較舊，不拿來覆蓋
    if (!changed) sync(data.data.carts, version)
    return found
  }

  function notifyInCart() {
    toast.push({
      style: 'secondary',
      title: '此商品已在購物車中',
      content: '可以到購物車調整數量',
    })
  }

  async function postCartItem(id, qty) {
    let added
    try {
      const { data } = await axios.post(
        apiUrl('cart'),
        { data: { product_id: id, qty } },
        { timeout: TIMEOUT },
      )
      added = data.success
    } catch {
      // 逾時或斷線不代表沒加入，重新查詢確認，不重送
      added = await isInServerCart(id).catch(() => false)
      if (!added) {
        toast.push({
          style: 'danger',
          title: '無法確認加購結果',
          content: '請先查看購物車，確認是否已加入',
        })
        return false
      }
    }
    if (!added) {
      toast.push({ style: 'danger', title: '加入購物車失敗' })
      return false
    }
    add(id)
    toast.push({ style: 'success', title: '已加入購物車' })
    return true
  }

  // 加入購物車（商品列表、商品頁、首頁共用）
  // 已經在購物車裡的商品不會重複加入，請使用者到購物車調整數量
  // checked：呼叫前已查過後端購物車，不用再查一次
  async function addToCart(id, qty = 1, { checked = false } = {}) {
    if (pendingAdds.has(id)) return false
    if (has(id)) {
      notifyInCart()
      return false
    }

    pendingAdds.add(id)
    try {
      if (!checked) {
        try {
          if (await isInServerCart(id)) {
            notifyInCart()
            return false
          }
        } catch {
          toast.push({
            style: 'danger',
            title: '目前無法讀取購物車',
            content: '商品沒有加入，請稍後再試',
          })
          return false
        }
      }
      return await postCartItem(id, qty)
    } finally {
      pendingAdds.delete(id)
    }
  }

  // 確認卡與聊天工具共用。查詢失敗不寫入，寫入結果不明時不自動重試。
  async function addConfirmedItem(item) {
    try {
      const options = { timeout: TIMEOUT }
      const { data: cart } = await axios.get(apiUrl('cart'), options)
      if (!cart.success || !Array.isArray(cart.data?.carts)) {
        return 'unavailable'
      }
      if (
        cart.data.carts.some(
          (row) => row.product_id === item.id || row.product?.id === item.id,
        ) ||
        has(item.id)
      )
        return 'duplicate'
      const { data } = await axios.get(
        apiUrl('product/' + encodeURIComponent(item.id)),
        options,
      )
      const fresh = data.product
      if (
        !data.success ||
        fresh?.id !== item.id ||
        fresh.price !== item.price ||
        fresh.title !== item.title ||
        ![1, true].includes(fresh.is_enabled)
      )
        return 'changed'
    } catch {
      return 'unavailable'
    }
    return (await addToCart(item.id, 1, { checked: true }))
      ? 'added'
      : 'unknown'
  }

  return {
    ids,
    count,
    addedCount,
    getVersion,
    has,
    remove,
    clear,
    sync,
    addToCart,
    addConfirmedItem,
  }
})
