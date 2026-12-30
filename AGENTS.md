# 霧泊茶間 前端

若工作區有 `../AI/AGENTS.md`，先讀取個人合作規範。

霧泊茶間 是茶飲電商網站，使用 Vue 3（Composition API，`<script setup>`）、Pinia、Vue CLI 5、Bootstrap 5 與 SCSS。後端是課程提供的 API（`.env` 的 `VUE_APP_API`、`VUE_APP_PATH`），本專案只有前端，部署到 GitHub Pages。

回覆、介面文字與程式註解使用繁體中文。

## 開發與驗證

在本目錄執行指令：

```bash
npm install
npm run serve    # 開發伺服器（hot reload）
npm run build    # 打包到 dist/
npm run lint     # ESLint + Prettier（會自動修正檔案，執行後檢查差異）
npm run deploy   # 先 build，再用 gh-pages 推 dist/ 到 gh-pages 分支
```

- `npm run deploy` 會發布到公開網站，僅在使用者要求部署時執行。
- 沒有測試框架，也沒有 test 指令。以 `npm run build` 驗證建置，修改互動時另行確認相關操作。
- 程式風格由 `.eslintrc.js`（vue3-essential + standard + prettier）與 `.prettierrc` 決定：不加分號、單引號、縮排 2 格、LF 換行。

## 架構

### 前台與後台兩套版型（`src/router/index.js`）

- `/` → `UserboardVue.vue`：前台版型（ShopHeader、ShopFooter、手機底部選單 MobileTabBar）。路由設定 `meta.ownBottomBar: true` 的頁面（商品頁、購物車、填寫訂單、結帳）有自己的固定按鈕列，不顯示 MobileTabBar。
- `/dashboard` → `DashboardVue.vue`：後台版型。進入時從 cookie `hexToken` 讀 token，設成 axios 的 `Authorization` header，再呼叫 `api/user/check` 驗證，失敗就導到 `/login`。token 由 `LoginVue.vue` 寫入 cookie。
- 保留 hash history（`createWebHashHistory`），GitHub Pages 才不會 404。
- `meta.title` 由 `afterEach` 設定成 `document.title`。`meta.requiresMember` 由 `beforeEach` 檢查會員登入狀態。

### API 網址

一律用 `src/methods/api.js` 的 `apiUrl()`（前台）、`adminUrl()`（後台 admin）、`rootUrl()`（登入、驗證等根路徑）組網址，不在頁面裡自己拼字串。HTTP 直接 import axios。

### 共用狀態：Pinia（`src/stores/`）

只有跨元件的狀態放進 store。商品列表、後台資料、表單等單頁使用的狀態留在元件內。

- `toast.js`：`push({ style, title, content? })` 顯示訊息，由 `ToastMessages.vue` 呈現。切換前後台版型時會清空。API 回應可用 `src/methods/pushMessageState.js` 統一轉成成功或失敗訊息。
- `member.js`：會員登入狀態。
- `cart.js`：已加入購物車的商品 ID，以及加入購物車的流程。
- 在元件外（router、`webmcpTools.js`）使用 store 時，要在函式內呼叫 `useXxxStore()`，不要在模組最外層呼叫，那時 Pinia 還沒安裝。

### 購物車狀態分成兩處

- 購物車內容存在後端 API（`apiUrl('cart')`）。
- `src/stores/cart.js` 另外記住已加入的商品 ID，並同步到 localStorage（`cartItemIds`），用來顯示紅點與判斷「已在購物車中」。其他檔案不要直接讀寫這個 localStorage 欄位。
- 加入購物車使用 store 的 `addToCart()`，它會同時處理 API、本機紀錄和 toast。同一個商品不會重複加入，數量要到購物車頁調整。
- 讀取後端購物車後用 `sync(carts, since)` 更新本機紀錄，`since` 是查詢前的 `getVersion()`，避免較舊的結果蓋掉新紀錄。
- 修改購物車流程時，兩處要保持一致。例如清空時要呼叫 `clear()`，並檢查頁首與手機底部選單是否更新。

### WebMCP 工具（給瀏覽器 AI Agent）

- `src/methods/webmcpTools.js` 提供 `search_products`、`get_product`、`get_cart`、`add_to_cart`。由 `UserboardVue.vue` 註冊，離開前台就撤銷。瀏覽器不支援 `document.modelContext` 時不做任何事。
- 工具不開放送出訂單、優惠券、會員與後台功能。新增工具前先讓使用者確認清單。
- 工具與商品列表共用 `src/methods/productCatalog.js` 的 `filterCatalog()`，加入購物車共用 cart store 的 `addConfirmedItem()`。
- 購物車頁與填寫訂單頁會監看 cart store 的 `addedCount` 重新讀取購物車，避免送出畫面上沒有顯示的商品。

### 顧客會員是示範模式

課程 API 沒有顧客帳號功能，所以 `src/methods/memberAuth.js` 把會員資料存在 localStorage（密碼存 SHA-256 雜湊）。畫面透過 `src/stores/member.js` 存取會員，不直接呼叫 `memberAuth.js`。之後要換成真的驗證服務（例如 Firebase），只需要改這個檔案。後台登入與此無關，另用 hexToken 和 API 驗證。

### 其他全域設定（`src/main.js`）

- `$filters.currency`（`src/methods/filters.js`）。
- 全域元件：`LoadingComponent`（vue3-loading-overlay），以及 `VForm`、`VField`、`ErrorMessage`（VeeValidate，見 `src/assets/plugins/validate.js`）。所有 `@vee-validate/rules` 都已註冊，錯誤訊息語系從 `public/zh_TW.json` 載入。
- 使用 Bootstrap Modal 的元件套用 `src/composables/useModal.js`（需要 `ref="modal"`），並用 `defineExpose` 公開 `showModal`、`hideModal` 給父層呼叫。

### 樣式

`src/assets/all.scss` 的載入順序：Bootstrap functions → `helpers/_variables.scss`（覆寫 Bootstrap 變數）→ 完整 Bootstrap → `base/_base.scss`，請維持這個順序。要改主題色等設定，請改 `_variables.scss`，不要直接覆寫 Bootstrap class。版型用 `--ft-header-h`、`--ft-tabbar-h` 等 CSS 變數計算固定列的留白。
