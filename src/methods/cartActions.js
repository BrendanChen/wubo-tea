import axios from 'axios'
import cartHelper from './cartHelper'
import emitter from './emitter'
import { apiUrl } from './api'

const TIMEOUT = 10000
const pendingAdds = new Set()

// 查詢後端購物車有沒有這項商品，並同步本機紀錄。只查詢，不寫入
async function isInServerCart(id) {
  const since = cartHelper.getVersion()
  const { data } = await axios.get(apiUrl('cart'), { timeout: TIMEOUT })
  if (!data.success || !Array.isArray(data.data?.carts)) throw new Error('api')
  const changed = since !== cartHelper.getVersion()
  const found = data.data.carts.some((item) => item.product_id === id)
  // 先通知「有新增」，購物車頁與填寫訂單頁才會重新讀取
  if (found) cartHelper.addCartItem(id)
  // 查詢期間紀錄有變動，這份結果可能較舊，不拿來覆蓋
  if (!changed) {
    cartHelper.syncCartItems(data.data.carts, cartHelper.getVersion())
  }
  return found
}

function notifyInCart() {
  emitter.emit('push-message', {
    style: 'secondary',
    title: '此商品已在購物車中',
    content: '可以到購物車調整數量',
  })
}

// 加入購物車（商品列表、商品頁、首頁共用）
// 規則跟原本一樣：已經在購物車裡的商品不會重複加入，請使用者到購物車調整數量
// checked：呼叫前已查過後端購物車，不用再查一次
export async function addToCart(id, qty = 1, { checked = false } = {}) {
  if (pendingAdds.has(id)) return false
  if (cartHelper.isInCart(id)) {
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
        emitter.emit('push-message', {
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
      emitter.emit('push-message', {
        style: 'danger',
        title: '無法確認加購結果',
        content: '請先查看購物車，確認是否已加入',
      })
      return false
    }
  }
  if (!added) {
    emitter.emit('push-message', { style: 'danger', title: '加入購物車失敗' })
    return false
  }
  cartHelper.addCartItem(id)
  emitter.emit('push-message', { style: 'success', title: '已加入購物車' })
  return true
}

// 確認卡與聊天工具共用。查詢失敗不寫入，寫入結果不明時不自動重試。
export async function addConfirmedItem(item) {
  try {
    const options = { timeout: 10000 }
    const { data: cart } = await axios.get(apiUrl('cart'), options)
    if (!cart.success || !Array.isArray(cart.data?.carts)) return 'unavailable'
    if (
      cart.data.carts.some(
        (row) => row.product_id === item.id || row.product?.id === item.id,
      ) ||
      cartHelper.isInCart(item.id)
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
  return (await addToCart(item.id, 1, { checked: true })) ? 'added' : 'unknown'
}
