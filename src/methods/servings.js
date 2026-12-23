import { getFlavor } from './flavor'

// 換算「可以泡幾份」：茶包讀包數，散茶與茶餅用重量除以每次的茶葉克數。
// 資料不足就回傳 null，畫面改顯示原本的規格，不猜數字。
export function getServings(product) {
  const { title = '', unit = '', price } = product
  const pack = `${title}${unit}`.match(/(\d+)\s*(?:包入|顆入|入）)/)
  const weight = String(unit).match(/^(\d+)\s*g/i)
  const grams = getFlavor(product)?.brew?.grams

  let count = 0
  if (pack) count = Number(pack[1])
  else if (weight && grams) count = Math.floor(Number(weight[1]) / grams)
  if (count < 1 || !(price > 0)) return null

  const each = Math.round(price / count)
  if (pack) {
    const word = String(unit).includes('顆') ? '顆' : '包'
    return { amount: `${count} ${word}`, word, each }
  }
  return { amount: `${unit}，約泡 ${count} 份`, word: '份', each }
}

// 禮盒沒有單一沖泡克數，改顯示內容物的第一句
export function getGiftContents(product) {
  if (product.category !== 'gift') return ''
  const found = String(product.content || '').match(/^內容物：([^，。]+)/)
  return found ? found[1] : ''
}
