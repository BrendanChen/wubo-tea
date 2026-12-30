// 顧客會員登入（示範模式）
// ---------------------------------------------------------------
// 目前使用的課程 API 沒有「顧客帳號」功能，所以這裡先把帳號存在
// 這台裝置的瀏覽器（localStorage）。換裝置或清除瀏覽器資料，帳號就會消失。
// 密碼只存 SHA-256 雜湊，不存明碼；但這仍然只是示範，不是真正安全的登入。
//
// 之後要接真正的會員系統（例如 Firebase Authentication），
// 只要把下面 register / login / logout / current 換成呼叫該服務即可，
// 畫面元件都透過 stores/member.js 存取會員。
// ---------------------------------------------------------------
export const IS_DEMO = true

const USERS_KEY = 'ftMembers'
const SESSION_KEY = 'ftMemberSession'

// 預設示範帳號：任何人打開網站都能用 user / 1234 登入試玩
// password 是 '1234' 的 SHA-256 雜湊
export const DEMO_ACCOUNT = { account: 'user', password: '1234' }
const DEMO_USER = {
  name: '示範會員',
  email: 'user',
  password: '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',
  orders: [],
}

// 讀取會員清單；第一次使用時自動放入示範帳號
const readUsers = () => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || []
  if (!users.some((u) => u.email === DEMO_USER.email)) {
    users.unshift({ ...DEMO_USER })
  }
  return users
}
const writeUsers = (users) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

async function hash(text) {
  const data = new TextEncoder().encode(text)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

const publicProfile = (u) => ({
  name: u.name,
  email: u.email,
  orders: u.orders || [],
})

function current() {
  const email = localStorage.getItem(SESSION_KEY)
  if (!email) return null
  const user = readUsers().find((u) => u.email === email)
  return user ? publicProfile(user) : null
}

async function register({ name, email, password }) {
  const users = readUsers()
  const key = email.trim().toLowerCase()
  if (users.some((u) => u.email === key)) {
    throw new Error('這個 Email 已經註冊過了')
  }
  users.push({
    name: name.trim(),
    email: key,
    password: await hash(password),
    orders: [],
  })
  writeUsers(users)
  localStorage.setItem(SESSION_KEY, key)
  return current()
}

async function login({ email, password }) {
  const key = email.trim().toLowerCase()
  const user = readUsers().find((u) => u.email === key)
  if (!user || user.password !== (await hash(password))) {
    throw new Error('帳號或密碼錯誤')
  }
  localStorage.setItem(SESSION_KEY, key)
  return current()
}

function logout() {
  localStorage.removeItem(SESSION_KEY)
}

// 會員下單後，記下訂單編號，會員中心可以查看
function addOrder(orderId) {
  const email = localStorage.getItem(SESSION_KEY)
  if (!email) return
  const users = readUsers()
  const user = users.find((u) => u.email === email)
  if (!user) return
  user.orders = [{ id: orderId, at: Date.now() }, ...(user.orders || [])]
  writeUsers(users)
}

export default { current, register, login, logout, addOrder }
