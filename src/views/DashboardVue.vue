<template>
  <div class="admin">
    <!-- 桌機：固定左側選單 -->
    <aside class="admin__side d-none d-lg-block">
      <AdminSidebar @logout="logout" />
    </aside>

    <!-- 手機：頂部列 + 抽屜選單 -->
    <header class="admin__top d-lg-none">
      <button
        type="button"
        class="btn btn-link text-white fs-3 p-0"
        data-bs-toggle="offcanvas"
        data-bs-target="#adminDrawer"
        aria-controls="adminDrawer"
        aria-label="開啟選單"
      >
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>
      <span class="admin__top-title">{{ $route.meta.title }}</span>
    </header>
    <div
      id="adminDrawer"
      ref="drawer"
      class="offcanvas offcanvas-start admin__drawer d-lg-none"
      tabindex="-1"
      aria-label="後台選單"
    >
      <AdminSidebar @logout="logout" @navigate="closeDrawer" />
    </div>

    <main class="admin__main">
      <ToastMessages />
      <div v-if="!checked" class="text-center py-5 text-secondary">
        <span class="spinner-border" aria-hidden="true"></span>
        <p class="mt-3">確認登入狀態中…</p>
      </div>
      <router-view v-else />
    </main>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Offcanvas from 'bootstrap/js/dist/offcanvas'
import ToastMessages from '@/components/ToastMessages.vue'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import { rootUrl } from '@/methods/api'

const router = useRouter()
const drawerEl = useTemplateRef('drawer')
const checked = ref(false)

// 讀取登入時存的 token，驗證失敗就回到登入頁（邏輯同原本）
const token = document.cookie.replace(
  /(?:(?:^|.*;\s*)hexToken\s*=\s*([^;]*).*$)|^.*$/,
  '$1',
)
axios.defaults.headers.common.Authorization = token
axios
  .post(rootUrl('api/user/check'))
  .then((res) => {
    if (!res.data.success) {
      router.push('/login')
    } else {
      checked.value = true
    }
  })
  .catch(() => {
    router.push('/login')
  })

onMounted(() => {
  document.body.classList.add('is-admin')
})
onBeforeUnmount(() => {
  document.body.classList.remove('is-admin')
})

function closeDrawer() {
  const drawer = Offcanvas.getInstance(drawerEl.value)
  if (drawer) drawer.hide()
}

function logout() {
  closeDrawer()
  axios.post(rootUrl('logout')).finally(() => {
    document.cookie = 'hexToken=; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    delete axios.defaults.headers.common.Authorization
    router.push('/login')
  })
}
</script>

<style lang="scss">
// 後台共用樣式（非 scoped，給各管理頁使用）
body.is-admin {
  --ft-header-h: 56px;
  background: #f3f4f2;

  @media (min-width: 992px) {
    --ft-header-h: 0px;
  }
}

.admin__side {
  position: fixed;
  inset: 0 auto 0 0;
  width: 240px;
  z-index: 1020;
}
.admin__drawer {
  --bs-offcanvas-width: 260px;
  background: #18201c;
}
.admin__top {
  position: sticky;
  top: 0;
  z-index: 1020;
  display: flex;
  align-items: center;
  gap: var(--ft-space-3);
  height: 56px;
  padding: 0 var(--ft-space-4);
  background: #18201c;
  color: #fff;
}
.admin__top-title {
  font-weight: 500;
}
.admin__main {
  padding: var(--ft-space-4);

  @media (min-width: 992px) {
    margin-left: 240px;
    padding: var(--ft-space-6);
  }
}

// 管理頁標題列
.admin-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--ft-space-3);
  margin-bottom: var(--ft-space-4);

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }
  p {
    margin: 0;
    color: var(--ft-muted);
    font-size: 0.875rem;
  }
}

// 管理頁的表格卡片
.admin-card {
  background: #fff;
  border-radius: var(--ft-radius);
  box-shadow: var(--ft-shadow-sm);
  overflow: hidden;

  .table {
    margin: 0;
    vertical-align: middle;

    th {
      background: #fafbf9;
      color: var(--ft-muted);
      font-size: 0.8125rem;
      font-weight: 500;
      white-space: nowrap;
    }
  }
}

.admin-thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: var(--ft-radius-sm);
  background: var(--ft-page);
}

// 手機版：表格每一列改成卡片
@media (max-width: 767.98px) {
  .admin-card .table-stack {
    thead {
      display: none;
    }
    tr {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: var(--ft-space-1) var(--ft-space-3);
      padding: var(--ft-space-3) var(--ft-space-4);
      border-bottom: 1px solid var(--ft-line);
    }
    td {
      padding: 0;
      border: 0;
    }
    td[data-label]::before {
      content: attr(data-label) '：';
      color: var(--ft-muted);
      font-size: 0.8125rem;
    }
    .cell-main {
      grid-column: 1 / -1;
    }
    .cell-actions {
      grid-column: 1 / -1;
      padding-top: var(--ft-space-2);
    }
  }
}
</style>
