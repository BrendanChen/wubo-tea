<template>
  <section class="parts-lab" aria-label="茶茶工具狀態實驗">
    <div class="lab-toolbar">
      <strong>茶茶 · 模擬搜尋</strong>
      <select v-model="scenario" aria-label="搜尋情境" @change="move(0)">
        <option value="found">找到商品</option>
        <option value="empty">查無商品</option>
        <option value="failed">查詢失敗</option>
      </select>
    </div>
    <div class="lab-controls">
      <button type="button" @click="toggle">
        {{ timer !== null ? '暫停' : step === 3 ? '重播' : '播放' }}
      </button>
      <button type="button" :disabled="step === 0" @click="move(step - 1)">
        上一步
      </button>
      <button type="button" :disabled="step === 3" @click="move(step + 1)">
        下一步
      </button>
      <button type="button" @click="move(0)">重設</button>
    </div>
    <div class="lab-track" aria-hidden="true">
      <span v-for="n in 4" :key="n" :class="{ reached: n <= step + 1 }"></span>
    </div>
    <div class="lab-grid">
      <div>
        <div class="lab-question">推薦 {{ budget }} 元以內的茶禮盒</div>
        <div class="lab-answer" aria-live="polite">
          <template v-for="part in parts" :key="part.toolCallId || part.type">
            <div v-if="part.type === 'text'">{{ part.text }}</div>
            <template v-else-if="part.type === 'tool-searchProducts'">
              <div v-if="part.state === 'input-streaming'">
                正在整理搜尋條件…
              </div>
              <div v-else-if="part.state === 'input-available'">
                正在搜尋茶禮盒…
              </div>
              <template v-else-if="part.state === 'output-available'">
                <div v-if="!part.output.success">{{ part.output.error }}</div>
                <div v-else-if="!part.output.products.length">
                  目前沒有符合條件的商品。
                </div>
                <details
                  v-for="item in part.output.products"
                  v-else
                  :key="item.id"
                  class="lab-card"
                >
                  <summary>{{ item.title }} · NT$ {{ item.price }}</summary>
                  商品編號 {{ item.id }} ／ 分類 {{ item.category }}
                </details>
              </template>
            </template>
          </template>
        </div>
      </div>
      <div>
        <strong>{{ step + 1 }} / 4 · {{ labels[step] }}</strong>
        <div>
          <code>{{ parts[0].state }}</code>
        </div>
        <p class="lab-note">{{ note }}</p>
        <details open>
          <summary>message.parts · {{ parts.length }} 個區塊</summary>
          <pre>{{ JSON.stringify(parts, null, 2) }}</pre>
        </details>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  data() {
    return {
      scenario: 'found',
      step: 0,
      timer: null,
      labels: ['接收參數', '開始查詢', '收到工具結果', '追加文字'],
    }
  },
  computed: {
    budget() {
      return this.scenario === 'empty' ? 100 : 800
    },
    parts() {
      // 依播放位置重建快照，方便倒回比較。前三步沿用同一個工具呼叫。
      const tool = {
        type: 'tool-searchProducts',
        toolCallId: 'search-1',
        state: 'input-streaming',
        input: { category: 'gift' },
      }
      if (this.step === 0) return [tool]
      tool.state = 'input-available'
      tool.input = { category: 'gift', maxPrice: this.budget, limit: 3 }
      if (this.step === 1) return [tool]
      tool.state = 'output-available'
      const product = {
        id: 'P003',
        title: '雙茶禮盒',
        category: 'gift',
        price: 800,
      }
      tool.output =
        this.scenario === 'failed'
          ? { success: false, error: '目前無法查詢商品，請稍後再試。' }
          : {
              success: true,
              products: this.scenario === 'found' ? [product] : [],
            }
      if (this.step === 2) return [tool]
      const text = {
        found: '找到一款符合預算的禮盒，點開卡片就能查看商品編號。',
        empty: '要試試提高預算，或看看其他茶品嗎？',
        failed: '這次無法確認有哪些商品符合預算。',
      }
      return [tool, { type: 'text', text: text[this.scenario] }]
    },
    note() {
      if (this.step === 0) return '目前只有分類，預算還沒傳完。'
      if (this.step === 1) return '搜尋條件已齊全，工具還沒回傳結果。'
      if (this.step === 3) return '原本的工具區塊仍在，後面多了一個 text。'
      if (this.scenario === 'failed')
        return '工具有回傳結果，但 success 為 false，不能說查無商品。'
      if (this.scenario === 'empty') return '查詢成功，products 是空陣列。'
      return '先點開商品卡，再按下一步。文字還沒來，卡片已能操作。'
    },
  },
  beforeUnmount() {
    this.pause()
  },
  methods: {
    pause() {
      clearInterval(this.timer)
      this.timer = null
    },
    move(step) {
      this.pause()
      this.step = step
    },
    toggle() {
      if (this.timer !== null) return this.pause()
      if (this.step === 3) this.step = 0
      this.timer = setInterval(() => {
        this.step++
        if (this.step === 3) this.pause()
      }, 3000)
    },
  },
}
</script>

<style scoped>
.parts-lab {
  overflow: auto;
  padding: 18px;
  background: #faf8f1;
  color: #193e35;
  font:
    15px/1.65 system-ui,
    sans-serif;
}
.lab-toolbar,
.lab-controls,
.lab-track {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.parts-lab select,
.lab-controls button {
  font: inherit;
  border: 1px solid #b8cec2;
  border-radius: 12px;
  background: white;
  color: #194639;
  padding: 6px 10px;
  cursor: pointer;
}
.lab-controls button:first-child {
  background: #185444;
  color: white;
}
.lab-controls button:disabled {
  opacity: 0.42;
  cursor: default;
}
.lab-track span {
  flex: 1;
  height: 4px;
  border-radius: 2px;
  background: #dce5db;
}
.lab-track .reached {
  background: #248061;
}
.lab-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
}
.lab-question,
.lab-answer {
  padding: 14px;
  background: #fff;
  border-radius: 4px 16px 16px;
}
.lab-question {
  background: #deeee4;
  margin: 0 0 16px auto;
  width: fit-content;
  border-radius: 16px 4px 16px 16px;
}
.lab-card {
  background: #184d40;
  color: white;
  padding: 15px;
  border-radius: 12px;
  font-size: 13px;
}
.lab-card summary {
  font-size: 17px;
  font-weight: 600;
}
.lab-card + div {
  margin-top: 12px;
}
.parts-lab summary {
  cursor: pointer;
}
.lab-note {
  margin: 5px 0 14px;
}
.parts-lab pre {
  background: #152e2a;
  padding: 14px;
  border-radius: 12px;
  color: #daf2db;
  font: 13px/1.5 monospace;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 8px 0 0;
}
</style>
