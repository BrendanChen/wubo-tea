// 商品由 Vue 提供，搜尋條件來自工具參數。
export function searchProducts(
  products,
  { category = 'all', maxPrice = null, limit = 3 },
) {
  if (!Number.isInteger(limit) || limit < 1) return []

  return products
    .filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (maxPrice !== null && p.price > maxPrice) return false
      return true
    })
    .slice(0, Math.min(limit, 3))
}
