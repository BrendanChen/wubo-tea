// 示範包裝圖：霧泊茶間沒有實體包裝，圖片為設計示意，後台的商品資料不變。
// 格式為 商品 ID: [包裝圖檔名, 後台原本的圖檔名]
const packs = {
  // 晨光蜜韻紅茶
  '-P8a3LeO3R7zbDb9o50z': ['black', '1797009081698.jpg'],
  // 琥珀炭焙紅茶
  '-P8a3LxKM0zqACDM8KHz': ['charcoal', '1797009083975.jpg'],
  // 狐狸早餐紅茶
  '-P8a3MCsYGMIHg6De64g': ['fox', '1797009085929.jpg'],
  // 月下紅玉
  '-P8a3MTNv6GJrpKNFGtq': ['ruby', '1797009087879.jpg'],
  // 冷泡紅茶包（10 入）
  '-P8a3MyeQSqRgqd2Nbxb': ['cold', '1797009089837.jpg'],
  // 柔韻金萱
  '-P8a3NFil1nKnLRunqlD': ['jinxuan', '1797009091824.jpg'],
  // 春映四季春
  '-P8a3NWH-HOW3nnPeFQy': ['spring', '1797009093717.jpg'],
  // 老欉焙火烏龍
  '-P8a3Nlk-Yi66kBDMTeb': ['roast', '1797009095839.jpg'],
  // 雲頂高山烏龍
  '-P8a3O1RGi64l7yXORKw': ['mountain', '1797009097998.jpg'],
  // 白毫琥珀美人
  '-P8a3OGsPUarM6IkmxRa': ['beauty', '1797009099865.jpg'],
  // 秋桂烏龍茶包（15 入）
  '-P8a3OWhrakq2bOjPhFQ': ['osmanthus', '1797009101763.jpg'],
  // 春芽碧螺
  '-P8a3OkYfaNsHHOtIC_B': ['biluo', '1797009103677.jpg'],
  // 翠影煎茶
  '-P8a3OzAsBrVjy7cJHjI': ['sencha', '1797009105675.jpg'],
  // 夜香茉莉綠茶
  '-P8a3PD-e7Jk-9zSXZ7z': ['jasmine', '1797009107517.jpg'],
  // 冷泡綠茶包（10 入）
  '-P8a3PTssfv7dlu5kZth': ['coldgreen', '1797009110177.jpg'],
  // 山嵐阿薩姆紅茶
  '-P8a5zzYTUJRE4huHfkj': ['assam', '1797009439558.jpg'],
  // 柑香伯爵紅茶
  '-P8a6-SOzMGkJP26qgAX': ['earlgrey', '1797009441822.jpg'],
  // 玫瑰晚霞紅茶
  '-P8a6-vCjbFp7UbYYOSx': ['rose', '1797009443737.jpg'],
  // 深山野放紅茶
  '-P8a60NV0lLKkeexUCTc': ['wild', '1797009445635.jpg'],
  // 暖冬香料紅茶
  '-P8a60mhWiChdTKjd8ij': ['spice', '1797009447506.jpg'],
  // 雪芽銀針
  '-P8a61EnQtFkOXHmt-sm': ['needle', '1797009449181.jpg'],
  // 月光白牡丹
  '-P8a61gaPMIUTulbrLME': ['peony', '1797009451018.jpg'],
  // 陳年壽眉餅
  '-P8a6285h-XPeAYvyq7F': ['shoumei', '1797009452874.jpg'],
  // 陳韻熟普
  '-P8a62hbXS7XbyNz459D': ['shou', '1797009454698.jpg'],
  // 雲峰生普
  '-P8a63HfW755kDbbxSK1': ['sheng', '1797009457604.jpg'],
  // 小青柑普洱
  '-P8a63ggsDhr0kG9LwI2': ['mandarin', '1797009459421.jpg'],
  // 洋甘菊晚安茶
  '-P8a647wLiEmdZfXpvk3': ['chamomile', '1797009461057.jpg'],
  // 洛神莓果茶
  '-P8a64_K-lgYWrZ1zjwX': ['roselle', '1797009462876.jpg'],
  // 檸檬香茅薄荷
  '-P8a650rfRSdb8UUnrpQ': ['lemon', '1797009464715.jpg'],
  // 四季品茗禮盒
  '-P8a65X0UVY2nnc4fA1M': ['gift', '1797009466521.jpg'],
  // 新手試飲組（6 款）
  '-P8a65za0_hxABNIWLOS': ['starter', '1797009468656.jpg'],
  // 紅茶飄香禮盒
  '-P8a66P-WIWy9y0CL0gy': ['redgift', '1797009470475.jpg'],
}

// 後台換過圖片時，檔名就對不上，改用後台的新圖
function findPack(id, imageUrl) {
  const pack = packs[id]
  if (!pack || !String(imageUrl || '').endsWith(`/${pack[1]}`)) return ''
  return require(`@/assets/images/packs/${pack[0]}.webp`)
}

export function getProductImage(product) {
  if (!product) return ''
  return findPack(product.id, product.imageUrl) || product.imageUrl || ''
}

export function isPackImage(product) {
  return Boolean(product && findPack(product.id, product.imageUrl))
}
