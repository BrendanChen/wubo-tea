<template>
  <div class="tea-chat">
    <button v-show="!open" ref="launcher" class="launcher" @click="show">
      <i class="bi bi-chat-dots" aria-hidden="true"></i> 茶茶
    </button>
    <section v-show="open" aria-label="霧泊選茶助理" class="panel">
      <header>
        <i class="bi bi-cup-hot fs-4" aria-hidden="true"></i>
        <strong>霧泊選茶助理</strong>
        <button v-if="localChat" :disabled="busy" @click="lab = !lab">
          {{ lab ? '回對話' : '狀態實驗' }}
        </button>
        <small v-else>模擬對話</small>
        <button aria-label="收合對話" @click="close">
          <i class="bi bi-chevron-down"></i>
        </button>
      </header>
      <TeaPartsLab v-if="lab" />
      <label v-if="localChat && !lab" class="px-3 py-1">
        <input v-model="streaming" type="checkbox" :disabled="busy" />
        {{ streaming ? '串流 · 分段接收' : 'JSON · 一次接收' }}
      </label>
      <div
        v-show="!lab"
        ref="log"
        class="history"
        role="log"
        aria-label="對話紀錄"
      >
        <p>想挑一款茶送禮，還是自己喝？告訴我你的預算和喜歡的茶香。</p>
        <details v-if="localChat && streaming">
          <summary>練習購物車（{{ demoCart.length }} 件）</summary>
          <small>僅限本次對話。搜尋後可說「把第一款加入購物車」。</small>
          <div v-for="item in demoCart" :key="item.id">
            {{ item.title }} × 1
          </div>
        </details>
        <button
          v-if="!messages.length"
          class="suggestion"
          @click="send(suggestion)"
        >
          {{ suggestion }}
        </button>
        <div v-for="(message, index) in messages" :key="index">
          <p v-if="message.text" :class="{ mine: message.mine }">
            {{ message.text }}
          </p>
          <template v-for="part in message.parts" :key="part.key">
            <p v-if="part.text">{{ part.text }}</p>
            <small v-if="part.status">{{ part.status }}</small>
            <div v-if="part.pending" class="border rounded p-2">
              <p>
                將「{{ part.pending.title }}」× 1（NT$
                {{ part.pending.price }}）加入練習購物車嗎？
              </p>
              <button
                class="btn btn-success"
                :disabled="busy"
                @click="decideCart(part, true)"
              >
                確認加入
              </button>
              <button
                class="btn btn-outline-secondary ms-2"
                :disabled="busy"
                @click="decideCart(part, false)"
              >
                取消
              </button>
            </div>
            <ProductCard
              v-for="item in part.products"
              :key="item.id"
              :product="item"
              preview
            />
          </template>
          <small v-if="message.times" class="d-block text-muted">{{
            message.times.join(' · ')
          }}</small>
          <details
            v-if="message.context"
            class="context small my-2 border rounded p-2"
          >
            <summary>
              本輪上下文 · 歷史 {{ message.context.turns }} 輪 ·
              {{ message.context.historyChars }} /
              {{ message.context.historyLimit }} 字
            </summary>
            <strong>本輪開放的工具</strong>
            <code>{{ message.context.allowedTool }}</code>
            <div>開放代表可以提出請求。實際加入商品仍須按下確認。</div>
            <strong>提示詞練習</strong>
            <div>
              本機模型用預設規則模擬回答。點選例句可帶入輸入框，送出後再觀察結果。
            </div>
            <div v-for="section in message.context.rules" :key="section.title">
              <strong>{{ section.title }}</strong>
              <div>{{ section.rule }}</div>
              <button
                class="suggestion mt-1"
                :disabled="busy || !!failed || !!draft || !streaming"
                @click="fillExample(section.example)"
              >
                {{ section.example }}
              </button>
            </div>
            <strong>提問時的商品清單</strong>
            <div v-if="!message.context.products.length">尚無商品</div>
            <div v-for="(item, i) in message.context.products" :key="i">
              第 {{ i + 1 }} 款 ·
              <span v-if="item"
                >{{ item.title }}（{{ item.id }}）NT$ {{ item.price }}</span
              >
              <span v-else>查無商品</span>
            </div>
            <strong>送入模型的歷史對話</strong>
            <div>
              最多 4 輪，從最近一輪往前保留完整問答。字數只計歷史文字，並非
              token 數。
            </div>
            <div v-if="message.context.omitted">
              超出字數，已略過較早的 {{ message.context.omitted }} 輪。
            </div>
            <div
              v-for="(turn, i) in message.context.history"
              :key="i"
              class="mt-1"
            >
              <div>你問「{{ turn.question }}」</div>
              <div>茶茶回覆「{{ turn.answer }}」</div>
            </div>
            <strong>本輪問題</strong>
            <div>{{ message.question }}</div>
          </details>
        </div>
        <small v-if="busy">正在回覆…</small>
        <div v-if="failed" role="alert">
          回覆失敗，請稍後再試。<button
            class="suggestion"
            @click="reply(failed)"
          >
            重試
          </button>
        </div>
      </div>
      <form v-show="!lab" @submit.prevent="send(draft)">
        <input
          ref="input"
          v-model="draft"
          aria-label="輸入問題"
          placeholder="想問什麼茶？"
          maxlength="500"
        />
        <button aria-label="送出" :disabled="busy || !!failed || !draft.trim()">
          <i class="bi bi-arrow-up"></i>
        </button>
      </form>
    </section>
  </div>
</template>

<script>
import { apiUrl, chatUrl } from '@/methods/api'
import { searchProducts } from '@/methods/searchProducts'
import TeaPartsLab from './TeaPartsLab.vue'
import ProductCard from './ProductCard.vue'

export default {
  components: { TeaPartsLab, ProductCard },
  data() {
    return {
      localChat: process.env.VUE_APP_LOCAL_CHAT === 'true',
      lab: false,
      streaming: true,
      results: [],
      historyStart: 0,
      demoCart: [],
      open: false,
      draft: '',
      messages: [],
      busy: false,
      failed: '',
    }
  },
  computed: {
    suggestion() {
      if (this.localChat) return '推薦 800 元以內的茶禮盒'
      return this.$route.params.id ? '這款茶適合冷泡嗎？' : '想挑千元內的茶禮盒'
    },
  },
  watch: {
    open(value) {
      if (!value) this.lab = false
    },
    '$route.path'() {
      if (window.matchMedia('(max-width: 991.98px)').matches) this.open = false
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onEscape)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onEscape)
  },
  methods: {
    fillExample(example) {
      this.draft = example
      this.$refs.input.focus()
    },
    onEscape(event) {
      if (this.open && event.key === 'Escape') this.close()
    },
    show() {
      this.open = true
      this.$nextTick(() => this.$refs.input.focus())
      this.scrollDown()
    },
    close() {
      this.open = false
      this.$nextTick(() => this.$refs.launcher.focus())
    },
    scrollDown() {
      this.$nextTick(() => {
        const log = this.$refs.log
        if (log) log.scrollTop = log.scrollHeight
      })
    },
    send(value) {
      const question = value.trim()
      if (!question || this.busy || this.failed) return
      this.messages.push({ mine: true, text: question })
      this.draft = ''
      this.reply(question)
    },
    async reply(question) {
      if (this.busy) return
      this.busy = true
      for (const message of this.messages) {
        for (const part of message.parts || []) {
          if (part.pending) await this.decideCart(part, false)
        }
      }
      this.failed = ''
      this.scrollDown()
      try {
        if (this.localChat && this.streaming) {
          await this.streamReply(question)
          return
        }
        const start = performance.now()
        const answer = await this.askTea(question)
        this.results = []
        this.historyStart = this.messages.length + 1
        if (this.localChat)
          answer.times = [
            `JSON 完成 ${Math.round(performance.now() - start)} ms`,
          ]
        this.messages.push({ mine: false, ...answer })
      } catch {
        this.failed = question
      } finally {
        this.busy = false
        this.scrollDown()
      }
    },
    async decideCart(part, approved) {
      const item = part.pending
      if (!item) return
      part.pending = null
      part.status = '正在送出決定…'
      try {
        const { data } = await this.$http.post(
          chatUrl,
          { approvalId: part.approvalId, approved },
          { timeout: 10000 },
        )
        if (typeof data.text !== 'string' || !data.text.trim())
          throw new Error('cart reply')
        if (data.item !== null) {
          if (!approved || data.item?.id !== item.id) throw new Error('cart')
          if (this.demoCart.some((p) => p.id === item.id)) {
            part.status = '「' + item.title + '」已在練習購物車中，未重複加入。'
            return
          }
          this.demoCart.push(data.item)
        }
        part.text = data.text
        part.status = data.item
          ? '練習購物車共 ' + this.demoCart.length + ' 件。'
          : ''
      } catch {
        part.status = '確認失效或連線失敗，未加入商品。請重新提出要求。'
      }
    },
    async handleProduct(question, event, part) {
      const cart = event.toolName === 'addToCart'
      const match = question
        .replace(/\s/g, '')
        .match(
          cart
            ? /^(?:請)?(?:幫我)?(?:把|將)?第([一二兩三四五六七八九]|[0-9]+)(?:款|個|件)(?:商品)?加入購物車[。！!？?]?$/
            : /^(?:請)?(?:幫我)?(?:打開|開啟)第([一二兩三四五六七八九]|[0-9]+)(?:款|個|件)(?:商品)?[。！!？?]?$/,
        )
      const order = match?.[1] || ''
      const position =
        Number(order) ||
        '零一二三四五六七八九'.indexOf(order.replace('兩', '二'))
      const item = this.results[position - 1]
      const expectedId = item?.id
      if (!expectedId || expectedId !== event.input?.productId) {
        part.status = '無法確認商品，請重新指定第幾款。'
        return
      }
      if (cart) {
        part.status = '等待 SDK 請求確認…'
        part.candidate = item
        return
      }
      await this.$router.push({
        name: 'tea-demo-product',
        params: { id: expectedId },
      })
      part.status =
        this.$route.name === 'tea-demo-product' &&
        this.$route.params.id === expectedId
          ? '已前往商品預覽頁。'
          : '未能開啟商品預覽頁。'
    },
    async streamReply(question) {
      const productIds = this.results.map((item) => item.id)
      // 只取本次搜尋後已完成的對話，當前問題另外送出。
      const history = this.messages
        .slice(this.historyStart, -1)
        .filter((message) => message.question)
        .slice(-4)
        .map((message) => ({
          question: message.question.slice(0, 500),
          answer: message.parts
            .map((part) => part.text || part.status)
            .filter(Boolean)
            .join(' ')
            .slice(0, 500),
        }))
        .filter((turn) => turn.answer)
      let nextResults = this.results
      const start = performance.now()
      this.messages.push({ question, parts: [], times: [] })
      const message = this.messages[this.messages.length - 1]
      const mark = (label) =>
        message.times.push(
          `${label} ${Math.round(performance.now() - start)} ms`,
        )
      let first = true
      try {
        const { data } = await this.$http.post(
          chatUrl,
          { question, productIds, history },
          {
            adapter: 'fetch',
            responseType: 'stream',
            timeout: 15000,
            headers: { Accept: 'text/event-stream' },
          },
        )
        const reader = data.pipeThrough(new TextDecoderStream()).getReader()
        // 網路分段可能切在事件中間，保留尚未讀完的那一行。
        let pending = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) throw new Error('incomplete stream')
          const lines = (pending + value).split('\n')
          pending = lines.pop()
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const payload = line.slice(6).trim()
            if (payload === '[DONE]') throw new Error('missing finish')
            const event = JSON.parse(payload)
            if (event.type === 'start' && event.messageMetadata?.context) {
              const context = event.messageMetadata.context
              const omitted = history.length - context.turns
              message.context = {
                ...context,
                omitted,
                history: history.slice(omitted),
              }
            }
            if (event.type === 'error' || event.type === 'abort')
              throw new Error('stream')
            if (event.type === 'finish') {
              if (nextResults !== this.results)
                this.historyStart = this.messages.length - 1
              this.results = nextResults
              mark('完成')
              await reader.cancel()
              return
            }
            const key = event.toolCallId
              ? 'tool-' + event.toolCallId
              : 'text-' + event.id
            const part = message.parts.find((p) => p.key === key)
            if (event.type === 'tool-input-start')
              message.parts.push({
                key,
                status:
                  event.toolName !== 'searchProducts'
                    ? '確認商品中…'
                    : '整理搜尋條件中…',
              })
            if (event.type === 'tool-input-available') {
              if (event.toolName === 'searchProducts')
                part.status = '搜尋商品中…'
              if (['openProduct', 'addToCart'].includes(event.toolName))
                await this.handleProduct(question, event, part)
            }
            if (
              event.type === 'tool-approval-request' &&
              part?.candidate &&
              event.approvalId
            ) {
              part.approvalId = event.approvalId
              part.pending = part.candidate
              part.status = '請在 5 分鐘內決定，送出新問題會取消這次操作。'
            }
            if (event.type === 'tool-output-available') {
              mark('工具')
              part.status = ''
              part.products = event.output.products || []
              nextResults = part.products
            }
            if (event.type === 'text-start')
              message.parts.push({ key, text: '' })
            if (event.type === 'text-delta') {
              if (first) mark('首段')
              first = false
              part.text += event.delta
            }
            this.scrollDown()
          }
        }
      } catch (error) {
        this.messages.pop()
        throw error
      }
    },
    async askTea(question) {
      if (this.localChat) {
        const { data } = await this.$http.post(
          chatUrl,
          { question },
          { timeout: 10000 },
        )
        if (typeof data?.text !== 'string' || !Array.isArray(data.products)) {
          throw new Error('chat')
        }
        return data
      }
      return this.localReply(question)
    },
    async localReply(question) {
      const isGiftSearch =
        /(?:^|[^\d一二兩三四五六七八九十百萬])(?:一?千|1,?000)元?以?內的?茶?禮盒/.test(
          question.replace(/\s/g, ''),
        )
      return isGiftSearch
        ? await this.findGifts()
        : { text: await this.mockReply(question) }
    },
    async findGifts() {
      const { data } = await this.$http.get(apiUrl('products/all'), {
        timeout: 10000,
      })
      if (!data.success || !Array.isArray(data.products)) throw new Error('api')
      const products = searchProducts(
        data.products.filter(
          (p) => p?.title && Number.isFinite(p.price) && p.price >= 0,
        ),
        { category: 'gift', maxPrice: 1000, limit: 3 },
      )
      const lines = products.map(
        (p, i) => `${i + 1}. ${p.title} NT$ ${p.price}`,
      )
      const text = products.length
        ? ['1,000 元以內的茶禮盒', ...lines].join('\n')
        : '目前找不到 1,000 元以內的茶禮盒。'
      return { text, products }
    },
    async mockReply(question) {
      await new Promise((resolve) => setTimeout(resolve, 600))
      if (!navigator.onLine) throw new Error('offline')
      if (question.includes('冷泡'))
        return '可以先試試冷泡烏龍。你喜歡清爽的花香，還是濃一點的焙火香？'
      if (question.includes('禮'))
        return '送禮可以從口味挑起。對方平常喝紅茶還是烏龍茶？'
      return '目前可以試著問我「想挑千元內的茶禮盒」。'
    },
  },
}
</script>

<style scoped lang="scss">
.tea-chat {
  position: fixed;
  z-index: 1031;
  right: 24px;
  bottom: 24px;
  color: var(--ft-ink);
  button {
    border: 0;
    border-radius: 99px;
    background: var(--ft-green);
    color: white;
    min-width: 42px;
    min-height: 42px;
    &:disabled {
      opacity: 0.45;
    }
  }
  .launcher {
    padding: 12px 20px;
    box-shadow: var(--ft-shadow);
    font-weight: bold;
  }
  .suggestion {
    background: white;
    color: var(--ft-green);
    border: 1px solid currentColor;
    padding: 6px 14px;
  }
}
.panel {
  display: flex;
  flex-direction: column;
  width: min(380px, 94vw);
  height: min(500px, 85dvh);
  background: var(--ft-page);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 44px #142f2933;
}
header,
form {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
}
header {
  background: var(--ft-green);
  color: white;
  button {
    margin-left: auto;
  }
}
.context {
  overflow-wrap: anywhere;
  white-space: pre-line;
  strong {
    display: block;
    margin-top: 0.5rem;
  }
}
.history {
  flex: 1;
  overflow: auto;
  padding: 18px;
  overscroll-behavior: contain;
  p {
    background: white;
    border-radius: 4px 16px 16px;
    width: fit-content;
    max-width: 88%;
    padding: 10px 14px;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  .mine {
    margin-left: auto;
    background: var(--ft-green-soft);
    border-radius: 16px 4px 16px 16px;
  }
}
form {
  background: white;
  border-top: 1px solid var(--ft-line);
}
input {
  flex: 1;
  min-width: 0;
  border: 0;
  padding: 8px;
}
@media (max-width: 991.98px) {
  .tea-chat {
    right: 14px;
    bottom: calc(88px + env(safe-area-inset-bottom));
  }
  .panel {
    position: fixed;
    inset: auto 0 0;
    width: 100%;
    height: min(68dvh, 540px);
    border-radius: 22px 22px 0 0;
    padding-bottom: env(safe-area-inset-bottom);
  }
}
</style>
