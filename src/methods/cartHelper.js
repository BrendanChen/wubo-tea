import emitter from './emitter'

// 初始化購物車 ID 陣列
let cartItemIds = JSON.parse(localStorage.getItem('cartItemIds')) || []

// 每次變動加 1。查詢購物車前後比對，可看出查詢期間紀錄有沒有變動
let version = 0
const getVersion = () => version

// 其他分頁改了購物車紀錄時，這個分頁跟著更新（key 為 null 代表整個清空）
window.addEventListener('storage', (event) => {
  if (event.key !== 'cartItemIds' && event.key !== null) return
  cartItemIds = JSON.parse(event.newValue) || []
  version++
  emitter.emit('cartDelete', cartItemIds)
})

// ✅ 回傳購物車商品 ID 陣列（保護性拷貝）
const getCartItemIds = () => {
  return [...cartItemIds]
}

// ✅ 判斷某商品是否已加入購物車
const isInCart = (id) => {
  return cartItemIds.includes(id)
}

// 新增商品進購物車（如已存在則 return false，可用來跳 alert）
const addCartItem = (id) => {
  // console.log('新增商品 addCartItem', id)
  if (!cartItemIds.includes(id)) {
    cartItemIds.push(id)
    version++
    // console.log('寫入localStorage', id)
    localStorage.setItem('cartItemIds', JSON.stringify(cartItemIds))
    // console.log('寫完的localStorage內容', cartItemIds)

    // 通知其他元件（例如 header）更新紅點
    emitter.emit('cartUpdated', id)
    return true
  } else {
    return false
  }
}

// 可選：移除購物車項目
const removeCartItem = (id) => {
  // console.log('刪除購物車商品 removeCartItem', id)
  const index = cartItemIds.indexOf(id) // 增刪陣列中的元素
  // console.log('index', index)
  if (index !== -1) {
    cartItemIds.splice(index, 1)
    version++
    localStorage.setItem('cartItemIds', JSON.stringify(cartItemIds))
    emitter.emit('cartDelete', cartItemIds)
  }
}

// 可選：清空購物車
const clearCart = () => {
  cartItemIds = []
  version++
  localStorage.removeItem('cartItemIds')
  emitter.emit('cartDelete', cartItemIds)
}

// 以後端購物車為準，覆蓋本機紀錄。內容相同就不通知，避免重複更新畫面
// since 是查詢前的 getVersion()。查詢期間有變動就放棄，避免舊結果蓋掉新紀錄
const syncCartItems = (carts, since) => {
  if (since !== version) return
  const ids = [...new Set(carts.map((item) => item.product_id))]
  const same =
    ids.length === cartItemIds.length &&
    ids.every((id) => cartItemIds.includes(id))
  if (same) return
  cartItemIds = ids
  version++
  localStorage.setItem('cartItemIds', JSON.stringify(cartItemIds))
  emitter.emit('cartDelete', cartItemIds)
}

export default {
  getVersion,
  getCartItemIds,
  isInCart,
  addCartItem,
  removeCartItem,
  clearCart,
  syncCartItems,
}
