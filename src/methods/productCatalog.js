// 商品列表頁與 WebMCP 工具共用的篩選條件，兩邊找到的商品才會一致。
export function filterCatalog(
  products,
  { category = 'all', keyword = '', maxPrice = null } = {},
) {
  const kw = keyword.trim().toLowerCase()
  return products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false
    if (maxPrice !== null && p.price > maxPrice) return false
    if (!kw) return true
    return [p.title, p.description, p.content]
      .filter(Boolean)
      .some((t) => t.toLowerCase().includes(kw))
  })
}
