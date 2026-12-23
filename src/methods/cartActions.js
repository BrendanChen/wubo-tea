import axios from 'axios'
import cartHelper from './cartHelper'
import emitter from './emitter'
import { apiUrl } from './api'

const pendingAdds = new Set()

// 加入購物車（商品列表、商品頁、首頁共用）
// 規則跟原本一樣：已經在購物車裡的商品不會重複加入，請使用者到購物車調整數量
export function addToCart(id, qty = 1) {
  if (pendingAdds.has(id)) return Promise.resolve(false)
  if (cartHelper.isInCart(id)) {
    emitter.emit('push-message', {
      style: 'secondary',
      title: '此商品已在購物車中',
      content: '可以到購物車調整數量',
    })
    return Promise.resolve(false)
  }

  pendingAdds.add(id)
  return axios
    .post(apiUrl('cart'), { data: { product_id: id, qty } })
    .then((res) => {
      if (res.data.success) {
        cartHelper.addCartItem(id)
        emitter.emit('push-message', {
          style: 'success',
          title: '已加入購物車',
        })
        return true
      }
      emitter.emit('push-message', { style: 'danger', title: '加入購物車失敗' })
      return false
    })
    .catch(() => {
      emitter.emit('push-message', {
        style: 'danger',
        title: '無法確認加購結果',
        content: '請先查看購物車，確認是否已加入',
      })
      return false
    })
    .finally(() => pendingAdds.delete(id))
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
  return (await addToCart(item.id, 1)) ? 'added' : 'unknown'
}
