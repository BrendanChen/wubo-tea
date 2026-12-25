<template>
  <footer class="shop-footer">
    <div class="ft-container">
      <p class="practice">
        這是前端練習作品，不會實際收款或出貨，請勿填寫真實個人資料。
      </p>
      <div class="promises">
        <div v-for="p in promises" :key="p.title" class="promise">
          <i class="bi" :class="p.icon" aria-hidden="true"></i>
          <div>
            <strong>{{ p.title }}</strong>
            <span>{{ p.text }}</span>
          </div>
        </div>
      </div>

      <div class="cols">
        <div>
          <p class="brand">
            <i class="bi bi-cup-hot-fill" aria-hidden="true"></i> 霧泊茶間
          </p>
          <p class="muted">精選台灣好茶，從產地直送到你的茶杯。</p>
        </div>
        <nav aria-label="購物說明">
          <h2>購物說明</h2>
          <router-link to="/faq">常見問題</router-link>
          <router-link to="/faq">運送與退換貨</router-link>
          <router-link to="/about">關於霧泊茶間</router-link>
        </nav>
        <nav aria-label="逛逛">
          <h2>逛逛</h2>
          <router-link to="/products">全部商品</router-link>
          <router-link to="/cart">購物車</router-link>
          <router-link to="/member">會員中心</router-link>
        </nav>
      </div>

      <p class="copy">© {{ year }} 霧泊茶間. All rights reserved.</p>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'ShopFooter',
  data() {
    return {
      year: new Date().getFullYear(),
      // 以下是示意文字，請改成你實際的運送與退換貨政策
      promises: [
        {
          icon: 'bi-truck',
          title: '宅配到府',
          text: '本島宅配，出貨後 2–3 天到貨',
        },
        { icon: 'bi-flower2', title: '產地直送', text: '茶農直接合作' },
        {
          icon: 'bi-arrow-repeat',
          title: '7 天鑑賞期',
          text: '可申請退貨，詳見常見問題',
        },
        { icon: 'bi-shield-check', title: '安心付款', text: '多種付款方式' },
      ],
    }
  },
}
</script>

<style scoped lang="scss">
.shop-footer {
  margin-top: var(--ft-space-7);
  padding: var(--ft-space-6) 0 var(--ft-space-5);
  border-top: 4px solid var(--ft-green);
  background: #fff;
  font-size: 0.875rem;
}

.promises {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--ft-space-4);
  padding-bottom: var(--ft-space-5);
  border-bottom: 1px solid var(--ft-line);

  @media (min-width: 768px) {
    grid-template-columns: repeat(4, 1fr);
  }
}
.promise {
  display: flex;
  gap: var(--ft-space-3);
  align-items: center;

  .bi {
    font-size: 1.75rem;
    color: var(--ft-green);
  }
  strong,
  span {
    display: block;
  }
  span {
    color: var(--ft-muted);
    font-size: 0.8125rem;
  }
}

.cols {
  display: grid;
  gap: var(--ft-space-5);
  padding: var(--ft-space-5) 0;

  @media (min-width: 768px) {
    grid-template-columns: 2fr 1fr 1fr;
  }

  h2 {
    font-size: 0.875rem;
    margin-bottom: var(--ft-space-2);
  }
  nav a {
    display: block;
    padding: var(--ft-space-1) 0;
    color: var(--ft-muted);

    &:hover {
      color: var(--ft-green);
    }
  }
}

.brand {
  margin-bottom: var(--ft-space-2);
  font-family: Georgia, 'Noto Serif TC', serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ft-green);
}
.muted,
.copy {
  color: var(--ft-muted);
}
.practice {
  margin-bottom: var(--ft-space-5);
  text-align: center;
}
.copy {
  margin: 0;
  font-size: 0.75rem;
  text-align: center;
}
</style>
