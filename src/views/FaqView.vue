<template>
  <div class="ft-container faq-page">
    <h1 class="ft-section-title faq-title">常見問題</h1>
    <!-- 以下是示意內容，運送、付款、退換貨請改成你實際的規定 -->
    <div class="ft-panel">
      <details v-for="(q, i) in faqs" :key="i" class="faq">
        <summary>
          <span>{{ q.q }}</span>
          <i class="bi bi-chevron-down" aria-hidden="true"></i>
        </summary>
        <p>{{ q.a }}</p>
      </details>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      faqs: [
        {
          q: '怎麼下單？',
          a: '在商品頁選好數量後按「加入購物車」，到購物車確認品項與數量，按「去結帳」填寫收件資訊並送出訂單，最後在訂單頁完成付款。',
        },
        {
          q: '可以使用優惠券嗎？',
          a: '可以。在購物車頁面的「優惠券」欄位輸入優惠碼並按「套用」，折扣後的金額會顯示在下方的合計。',
        },
        {
          q: '同一個商品想多買幾份？',
          a: '在購物車頁面用數量的「＋」「－」調整即可，金額會自動更新。',
        },
        {
          q: '多久會收到商品？',
          a: [
            '付款後 1–2 個工作天出貨。',
            '只提供宅配，出貨後 2–3 天到貨。',
            '只配送台灣本島，不送離島與海外。',
            '週末與國定假日不出貨，順延至下個工作天。',
          ].join('\n'),
        },
        {
          q: '可以退換貨嗎？',
          a: [
            '收到商品 7 天內可以申請退貨。',
            '茶葉拆封後，只有商品瑕疵或寄錯商品可以退貨。',
            '退貨運費：商品瑕疵或寄錯商品由店家負擔，其他情況由客人負擔。',
            '商品瑕疵或寄錯商品可以換貨，限換同一款。',
            '換貨同樣須在收到商品 7 天內提出，運費由店家負擔。',
          ].join('\n'),
        },
        {
          q: '一定要註冊會員才能購買嗎？',
          a: '不用，不登入也可以直接下單。登入會員後，結帳時會自動帶入姓名與 Email，並可在會員中心查看訂單。',
        },
      ],
    }
  },
}
</script>

<style scoped lang="scss">
.faq-page {
  max-width: 800px;
  padding-top: var(--ft-space-5);
}
.faq-title {
  margin-bottom: var(--ft-space-4);
  font-size: 1.375rem;
}
.faq {
  border-bottom: 1px solid var(--ft-line);

  &:last-child {
    border-bottom: 0;
  }

  summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--ft-space-3);
    padding: var(--ft-space-4);
    font-weight: 500;
    cursor: pointer;
    list-style: none;

    &::-webkit-details-marker {
      display: none;
    }
  }
  .bi {
    transition: transform 0.2s;
  }
  &[open] .bi {
    transform: rotate(180deg);
  }
  p {
    margin: 0;
    padding: 0 var(--ft-space-4) var(--ft-space-4);
    color: var(--ft-muted);
    white-space: pre-line;
  }
}
</style>
