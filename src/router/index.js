import { createRouter, createWebHashHistory } from 'vue-router'
import { useMemberStore } from '../stores/member'

const routes = [
  // ---------- 前台 ----------
  {
    path: '/',
    component: () => import('../views/UserboardVue.vue'),
    children: [
      {
        path: '',
        component: () => import('../views/ShopHome.vue'),
        meta: { title: '首頁' },
      },
      {
        path: 'products',
        component: () => import('../views/UserProducts.vue'),
        meta: { title: '所有商品' },
      },
      ...(process.env.VUE_APP_LOCAL_CHAT === 'true'
        ? [
            {
              path: 'tea-demo/:id',
              name: 'tea-demo-product',
              component: () => import('../views/TeaDemoProduct.vue'),
              meta: { title: '茶茶商品預覽' },
            },
          ]
        : []),
      {
        path: 'product/:id',
        component: () => import('../views/UserProduct.vue'),
        meta: { title: '商品', ownBottomBar: true },
      },
      {
        path: 'cart',
        component: () => import('../views/UserCartVue.vue'),
        meta: { title: '購物車', ownBottomBar: true },
      },
      // 舊網址 /shop 導到購物車
      { path: 'shop', redirect: '/cart' },
      {
        path: 'order',
        component: () => import('../views/UserOrderForm.vue'),
        meta: { title: '填寫收件資訊', ownBottomBar: true },
      },
      {
        path: 'checkout/:orderId',
        component: () => import('../views/UserCheckOut.vue'),
        meta: { title: '訂單付款', ownBottomBar: true },
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('../views/AboutView.vue'),
        meta: { title: '關於我們' },
      },
      {
        path: 'faq',
        component: () => import('../views/FaqView.vue'),
        meta: { title: '常見問題' },
      },
      {
        path: 'member',
        component: () => import('../views/member/MemberCenter.vue'),
        meta: { title: '會員中心', requiresMember: true },
      },
      {
        path: 'member/login',
        component: () => import('../views/member/MemberLogin.vue'),
        meta: { title: '會員登入' },
      },
      {
        path: 'member/register',
        component: () => import('../views/member/MemberRegister.vue'),
        meta: { title: '註冊會員' },
      },
    ],
  },

  // ---------- 後台 ----------
  {
    path: '/login',
    component: () => import('../views/LoginVue.vue'),
    meta: { title: '管理員登入' },
  },
  {
    path: '/dashboard',
    component: () => import('../views/DashboardVue.vue'),
    children: [
      { path: '', redirect: '/dashboard/products' },
      {
        path: 'products',
        component: () => import('../views/ProductsVue.vue'),
        meta: { title: '產品管理' },
      },
      {
        path: 'orders',
        component: () => import('../views/admin/OrdersVue.vue'),
        meta: { title: '訂單管理' },
      },
      {
        path: 'coupons',
        component: () => import('../views/admin/CouponsVue.vue'),
        meta: { title: '優惠券管理' },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }, // catch-all
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  // 換頁時回到頁面頂端；按上一頁時回到原本位置
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path) return false // 只改篩選條件時不跳動
    return { top: 0 }
  },
})

// 會員中心需要先登入
router.beforeEach((to) => {
  if (to.meta.requiresMember && !useMemberStore().refresh()) {
    return { path: '/member/login', query: { redirect: to.fullPath } }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title}｜霧泊茶間` : '霧泊茶間'
})

export default router
