// API 路徑集中在這裡，各頁面不用自己組字串
const base = process.env.VUE_APP_API
const path = process.env.VUE_APP_PATH
export const chatUrl = '/api/chat'

export const apiUrl = (p) => `${base}api/${path}/${p}`
export const adminUrl = (p) => `${base}api/${path}/admin/${p}`
export const rootUrl = (p) => `${base}${p}`
