import { nextTick } from 'vue'
import axios from 'axios'
import { apiUrl } from './api'
import { categories, categoryLabel } from './categories'
import { getFlavor } from './flavor'
import { filterCatalog } from './productCatalog'
import { useCartStore } from '@/stores/cart'

// 給瀏覽器 AI Agent 使用的工具。回傳內容會送到 Agent 的模型供應商，
// 所以只挑必要欄位。inputSchema 不會強制檢查輸入，每個工具都要自己驗證。
const TIMEOUT = 10000
const MAX_ITEMS = 10
const categoryValues = categories.map((c) => c.value)

const fail = (message) => ({ ok: false, message })

function isProductId(id) {
  return typeof id === 'string' && id.trim() !== '' && id.length <= 100
}

async function fetchProduct(id, signal) {
  const { data } = await axios.get(
    apiUrl('product/' + encodeURIComponent(id)),
    { timeout: TIMEOUT, signal },
  )
  return data.success && data.product?.id === id ? data.product : null
}

async function fetchCart(signal) {
  const { data } = await axios.get(apiUrl('cart'), { timeout: TIMEOUT, signal })
  if (!data.success || !Array.isArray(data.data?.carts)) {
    throw new Error('購物車資料格式不正確')
  }
  const { carts, total, final_total: finalTotal } = data.data
  return {
    count: carts.length,
    items: carts.slice(0, MAX_ITEMS).map((row) => ({
      id: row.product_id,
      title: row.product?.title,
      qty: row.qty,
      price: row.product?.price,
      subtotal: row.total,
    })),
    total: finalTotal ?? total,
  }
}

const idSchema = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      description: '商品 ID，請使用 search_products 回傳的 id。',
    },
  },
  required: ['id'],
}

export function createSearchProductsTool() {
  return {
    name: 'search_products',
    title: '搜尋茶品',
    description:
      '依關鍵字、分類或最高價格搜尋霧泊茶間的商品，條件可以合併，全部省略則列出所有商品。' +
      '只讀取資料。想看風味與沖泡方式，再用 id 呼叫 get_product。',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: {
          type: 'string',
          description: '比對名稱與介紹的單一關鍵字，例如「蜜香」。',
        },
        category: {
          type: 'string',
          enum: categoryValues,
          description:
            '商品分類：' +
            categories.map((c) => `${c.value}=${c.label}`).join('、'),
        },
        maxPrice: {
          type: 'number',
          description: '最高單價（新台幣，含），例如 500。',
        },
      },
    },
    annotations: { readOnlyHint: true },
    async execute(input, { signal } = {}) {
      const { keyword, category, maxPrice } = input ?? {}
      if (keyword !== undefined && typeof keyword !== 'string') {
        return fail('keyword 必須是文字。')
      }
      if (category !== undefined && !categoryValues.includes(category)) {
        return fail(`category 必須是 ${categoryValues.join('、')} 其中之一。`)
      }
      if (
        maxPrice !== undefined &&
        (!Number.isFinite(maxPrice) || maxPrice < 0)
      ) {
        return fail('maxPrice 必須是 0 以上的數字。')
      }

      let products
      try {
        const { data } = await axios.get(apiUrl('products/all'), {
          timeout: TIMEOUT,
          signal,
        })
        if (!data.success || !Array.isArray(data.products)) {
          throw new Error('商品資料格式不正確')
        }
        products = data.products
      } catch (error) {
        if (signal?.aborted) throw error
        return fail('目前無法讀取商品，請稍後再試。')
      }

      const found = filterCatalog(products, {
        category,
        maxPrice,
        keyword: keyword?.slice(0, 100),
      })
      const result = {
        ok: true,
        count: found.length,
        items: found.slice(0, MAX_ITEMS).map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          price: p.price,
        })),
      }
      if (!found.length) {
        result.message = '沒有符合的商品，請縮短關鍵字或放寬條件。'
      } else if (found.length > MAX_ITEMS) {
        result.message = `共 ${found.length} 筆，只列出前 ${MAX_ITEMS} 筆，請增加條件縮小範圍。`
      }
      return result
    },
  }
}

export function createGetProductTool() {
  return {
    name: 'get_product',
    title: '查看茶品介紹',
    description:
      '讀取一項商品的介紹、價格、規格、風味與沖泡方式。只讀取資料。' +
      '使用者想了解或比較特定茶品時使用。',
    inputSchema: idSchema,
    annotations: { readOnlyHint: true },
    async execute(input, { signal } = {}) {
      const id = input?.id
      if (!isProductId(id)) return fail('id 必須是商品 ID 文字。')

      let product
      try {
        product = await fetchProduct(id, signal)
      } catch (error) {
        if (signal?.aborted) throw error
        return fail('目前無法讀取這項商品，請稍後再試。')
      }
      if (!product) {
        return fail('找不到這項商品，請用 search_products 查詢 id。')
      }

      const flavor = getFlavor(product)
      return {
        ok: true,
        id: product.id,
        title: product.title,
        category: categoryLabel(product.category),
        price: product.price,
        originPrice: product.origin_price,
        unit: product.unit,
        description: product.description,
        content: product.content,
        // 1 到 5 分；沒有完整資料時為 null
        flavor: flavor && { tags: flavor.tags, profile: flavor.profile },
        brew: flavor?.brew ?? null,
      }
    },
  }
}

export function createGetCartTool() {
  return {
    name: 'get_cart',
    title: '查看購物車',
    description:
      '讀取目前購物車的商品、數量、小計與總額。只讀取資料，不會修改購物車或結帳。',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    async execute(_input, { signal } = {}) {
      try {
        const cart = await fetchCart(signal)
        return cart.count
          ? { ok: true, ...cart }
          : { ok: true, ...cart, message: '購物車是空的。' }
      } catch (error) {
        if (signal?.aborted) throw error
        return fail('目前無法讀取購物車，請稍後再試。')
      }
    },
  }
}

const UNKNOWN_RESULT =
  '無法確認是否已加入，請不要重試，先請使用者到購物車頁查看。'

export function createAddToCartTool() {
  const adding = new Set()

  return {
    name: 'add_to_cart',
    title: '加入購物車',
    description:
      '把一項商品加入購物車，固定加入 1 件，不會結帳。只在使用者明確要求時使用。' +
      '已在購物車的商品不會重複加入。使用者可以在購物車頁調整數量或移除。',
    inputSchema: idSchema,
    async execute(input, { signal } = {}) {
      const id = input?.id
      if (!isProductId(id)) return fail('id 必須是商品 ID 文字。')
      if (adding.has(id)) return fail('這項商品正在加入，請勿重複呼叫。')

      adding.add(id)
      try {
        let product
        try {
          product = await fetchProduct(id, signal)
        } catch (error) {
          if (signal?.aborted) throw error
          return fail('目前無法讀取這項商品，沒有加入購物車。')
        }
        if (!product) {
          return fail('找不到這項商品，請用 search_products 查詢 id。')
        }
        signal?.throwIfAborted()

        const status = await useCartStore().addConfirmedItem(product)
        if (status === 'unavailable') {
          return fail('目前無法讀取購物車或商品，沒有加入購物車。')
        }
        if (status === 'changed') {
          return fail('商品已下架或價格剛變動，沒有加入，請重新查詢。')
        }

        // 寫入後讀不到購物車時，仍要回報已知的加入結果
        const cart = await fetchCart().catch(() => null)
        await nextTick()
        const { title } = product
        if (status === 'added') {
          return {
            ok: true,
            added: true,
            message: `已加入「${title}」。`,
            cart,
          }
        }
        if (status === 'duplicate') {
          // 本機紀錄可能比伺服器舊，兩邊不一致時不能說商品已在購物車
          if (cart && cart.count <= MAX_ITEMS) {
            const inCart = cart.items.some((item) => item.id === id)
            if (!inCart) {
              return {
                ...fail('本機紀錄與購物車不一致，請使用者到購物車頁確認。'),
                cart,
              }
            }
          }
          return {
            ok: true,
            added: false,
            message: `「${title}」已在購物車中，沒有重複加入。`,
            cart,
          }
        }
        return { ...fail(UNKNOWN_RESULT), cart }
      } finally {
        adding.delete(id)
      }
    },
  }
}

// 註冊前台工具，回傳撤銷函式。瀏覽器不支援 WebMCP 時什麼都不做。
export function registerShopTools() {
  const context = document.modelContext
  if (!context?.registerTool) return () => {}

  const registration = new AbortController()
  const { signal } = registration
  const tools = [
    createSearchProductsTool(),
    createGetProductTool(),
    createGetCartTool(),
    createAddToCartTool(),
  ]
  const ready = Promise.allSettled(
    tools.map(async (tool) => context.registerTool(tool, { signal })),
  ).then((results) => {
    results.forEach((result, i) => {
      if (result.status === 'rejected' && !signal.aborted) {
        console.error(`WebMCP 工具 ${tools[i].name} 註冊失敗`, result.reason)
      }
    })
  })
  context.waitForToolsUntil?.(ready)

  return () => registration.abort()
}
