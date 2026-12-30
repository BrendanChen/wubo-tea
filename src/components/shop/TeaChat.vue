<template>
  <div class="tea-chat">
    <button v-show="!open" ref="launcher" class="launcher" @click="show">
      <i class="bi bi-chat-dots" aria-hidden="true"></i> 茶茶
    </button>
    <section
      v-show="open"
      aria-label="霧泊選茶助理"
      class="panel"
      :class="{ tracing: showEvents }"
    >
      <header>
        <i class="bi bi-cup-hot tea-icon" aria-hidden="true"></i>
        <div class="identity">
          <strong>茶茶</strong
          ><small>{{
            developer ? '開發者模式 · ' + mode : 'AI 選茶助理'
          }}</small>
        </div>
        <button
          v-if="localChat"
          class="mode-switch"
          :aria-pressed="developer"
          :disabled="busy"
          @click="toggleMode"
        >
          <i
            class="bi"
            :class="developer ? 'bi-bag' : 'bi-code-slash'"
            aria-hidden="true"
          ></i>
          {{ developer ? '購物' : '開發者' }}
        </button>
        <button aria-label="收合對話" @click="close">
          <i class="bi bi-chevron-down"></i>
        </button>
      </header>
      <button
        v-if="developer"
        class="lab-toggle"
        :disabled="busy"
        @click="lab = !lab"
      >
        {{ lab ? '回對話' : '狀態實驗' }}</button
      ><TeaPartsLab v-if="lab" />
      <div v-if="developer && !lab" class="px-3 py-1">
        <label>
          <input v-model="streaming" type="checkbox" :disabled="busy" />
          {{ streaming ? '串流 · 分段接收' : 'JSON · 一次接收' }}
        </label>
        <button
          v-if="streaming"
          type="button"
          class="event-toggle"
          :aria-pressed="eventsOpen"
          @click="eventsOpen = !eventsOpen"
        >
          {{ eventsOpen ? '收合事件流' : 'SSE 事件流' }}
        </button>
        <label v-if="streaming" class="d-block small mt-1"
          >搜尋事件格式
          <select v-model="lecture" :disabled="busy">
            <option :value="true">講者流程</option>
            <option :value="false">SDK 原始</option>
          </select>
        </label>
      </div>
      <div
        v-show="!lab"
        ref="log"
        class="history"
        role="log"
        aria-label="對話紀錄"
      >
        <div v-if="!messages.length" class="welcome">
          <strong>{{ greeting }}，我是茶茶。</strong>
          <div>今天想找什麼茶？</div>
          <small v-if="!localChat || mode === 'Mock'"
            >體驗模式 ·
            {{
              localChat ? '使用示範商品，僅供練習' : '使用預設回答與商城商品'
            }}</small
          >
        </div>
        <details
          v-if="localChat && streaming && (developer || demoCart.length)"
        >
          <summary ref="practiceSummary">
            練習購物車（{{ demoCart.length }} 件）
          </summary>
          <small>僅限本次對話。搜尋後可說「把第一款加入購物車」。</small>
          <div v-for="item in demoCart" :key="item.id">
            {{ item.title }} × 1
          </div>
        </details>
        <button
          v-if="developer && !messages.length"
          class="suggestion"
          @click="send(suggestion)"
        >
          {{ suggestion }}
        </button>
        <div v-for="(message, index) in messages" :key="message.id">
          <template
            v-for="(part, i) in message.parts"
            :key="part.toolCallId || i"
          >
            <p
              v-if="part.type === 'text'"
              :class="{ mine: message.role === 'user' }"
            >
              {{ part.text }}
            </p>
            <small v-else-if="part.state === 'output-error'">{{
              part.errorText
            }}</small>
            <template v-else-if="part.type === 'tool-searchProducts'">
              <template v-if="part.state === 'output-available'">
                <div v-if="part.output.products?.length" class="picks">
                  <div
                    v-for="(item, n) in part.output.products"
                    :key="item.id"
                    class="pick"
                  >
                    <span class="number">{{
                      String(n + 1).padStart(2, '0')
                    }}</span>
                    <div class="name">
                      <strong>{{ item.title }}</strong>
                      <div class="price">
                        NT$ {{ $filters.currency(item.price) }}
                      </div>
                      <small v-if="developer">{{ item.id }}</small>
                    </div>
                    <div class="actions">
                      <router-link
                        :to="productPath(item)"
                        :aria-label="'查看' + item.title"
                        >查看 <i class="bi bi-arrow-right"
                      /></router-link>
                      <button
                        v-if="
                          !demoItem(item) ||
                          (streaming && message.id === latestSearchId)
                        "
                        :disabled="busy || !!pendingChat || !!failed"
                        :aria-label="'加購' + item.title"
                        @click="propose(item, n)"
                      >
                        加購
                      </button>
                    </div>
                  </div>
                </div>
                <small v-else-if="!part.output.error"
                  >目前沒有符合條件的商品。</small
                >
                <small v-if="part.output.error">{{ part.output.error }}</small>
              </template>
              <small v-else>搜尋商品中…</small>
            </template>
            <small v-else-if="part.type === 'tool-navigateTo'">{{
              part.state === 'output-available' ? part.output : '確認商品中…'
            }}</small>
            <template v-else-if="part.type === 'tool-addToCart'">
              <div
                v-if="
                  part.state === 'approval-requested' && cartItem(message, part)
                "
                class="confirm"
              >
                <TeaCartConfirm
                  :item="cartItem(message, part)"
                  :demo="message.metadata?.context?.destination !== 'shop'"
                  :busy="busy"
                  @decide="decideCart(message, part, $event)"
                />
              </div>
              <small v-else-if="part.state === 'approval-requested'"
                >商品資料不符，請重新搜尋後再確認。</small
              >
              <small v-else-if="part.state === 'approval-responded' && busy"
                >正在送出決定…</small
              >
            </template>
          </template>
          <small v-if="message.metadata?.notice">{{
            message.metadata.notice
          }}</small>
          <details v-if="developer" class="small my-2">
            <summary>
              查看 messages[{{ index }}].parts · {{ message.role }}
            </summary>
            <pre class="text-wrap text-break">{{
              inspectParts(message.parts)
            }}</pre>
          </details>
          <small
            v-if="developer && message.metadata?.times"
            class="d-block text-muted"
            >{{ message.metadata?.times.join(' · ') }}</small
          >
          <small v-if="developer && message.metadata?.usage"
            >本次搜尋
            {{ message.metadata.usage.totalTokens ?? '未提供' }} Tokens</small
          >
          <details
            v-if="developer && message.metadata?.context"
            class="context small my-2 border rounded p-2"
          >
            <summary>
              本輪上下文 · 歷史 {{ message.metadata?.context.turns }} 輪 ·
              {{ message.metadata?.context.historyChars }} /
              {{ message.metadata?.context.historyLimit }} 字
            </summary>
            <strong>本輪開放的工具</strong>
            <code>{{ message.metadata?.context.allowedTool }}</code>
            <div>開放代表可以提出請求。實際加入商品仍須按下確認。</div>
            <strong>提示詞練習</strong>
            <div>
              本機模型用預設規則模擬回答。點選例句可帶入輸入框，送出後再觀察結果。
            </div>
            <div
              v-for="section in message.metadata?.context.rules"
              :key="section.title"
            >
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
            <div v-if="!message.metadata?.context.products.length">
              尚無商品
            </div>
            <div
              v-for="(item, i) in message.metadata?.context.products"
              :key="i"
            >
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
            <div v-if="message.metadata?.context.omitted">
              超出字數，已略過較早的
              {{ message.metadata?.context.omitted }} 輪。
            </div>
            <div
              v-for="(turn, i) in message.metadata?.context.history"
              :key="i"
              class="mt-1"
            >
              <div>你問「{{ turn.question }}」</div>
              <div>茶茶回覆「{{ turn.answer }}」</div>
            </div>
            <strong>本輪問題</strong>
            <div>{{ message.metadata.question }}</div>
          </details>
        </div>
        <div v-if="shopProposal" class="confirm">
          <TeaCartConfirm
            :item="shopProposal"
            :busy="busy"
            @decide="confirmShop"
          />
        </div>
        <div
          v-if="!messages.length || (choosing && !developer)"
          class="welcome-options"
        >
          <strong v-if="messages.length">這次想找什麼茶？</strong>
          <div class="starters">
            <button
              v-for="choice in starters"
              :key="choice.label"
              :disabled="busy"
              @click="send(choice.query)"
            >
              <i :class="'bi bi-' + choice.icon" aria-hidden="true"></i
              >{{ choice.label }}
            </button>
          </div>
        </div>
        <div
          v-else-if="
            !busy && !failed && !pendingChat && !shopProposal && !developer
          "
          class="follow"
        >
          <template v-if="cartDestination">
            <button @click="restartSelection">繼續選購</button>
            <router-link
              v-if="cartDestination === 'shop'"
              to="/cart"
              @click="close"
              >查看購物車</router-link
            >
            <button v-else @click="showPracticeCart">查看練習購物車</button>
          </template>
          <template v-else>
            <template v-for="choice in followUps" :key="choice.label">
              <router-link v-if="choice.to" :to="choice.to" @click="close"
                >{{ choice.label }} →</router-link
              >
              <button v-else @click="chooseFollowUp(choice)">
                {{ choice.label }}
              </button>
            </template>
            <template
              v-if="
                results.length > 1 &&
                !['green', 'black', 'bags'].includes(intent)
              "
            >
              <button v-if="!compared" @click="compare">比較價格</button>
              <router-link :to="productPath(results[0])" @click="close"
                >查看第一款 →</router-link
              >
            </template>
            <button @click="restartSelection">重新選茶</button>
          </template>
        </div>
        <small v-if="busy">處理中…</small>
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
          :disabled="!!shopProposal"
          aria-label="輸入問題"
          :placeholder="
            messages.length ? '繼續問茶茶…' : '輸入問題，或告訴我預算…'
          "
          maxlength="500"
        />
        <button
          aria-label="送出"
          :disabled="busy || !!failed || !draft.trim() || !!shopProposal"
        >
          <i class="bi bi-arrow-up"></i>
        </button>
      </form>
    </section>
    <TeaEventStream
      v-if="open && showEvents"
      :requests="requests"
      @close="eventsOpen = false"
    />
  </div>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { apiUrl, chatUrl } from '@/methods/api'
import { currency } from '@/methods/filters'
import { searchProducts } from '@/methods/searchProducts'
import { useCartStore } from '@/stores/cart'
import TeaPartsLab from './TeaPartsLab.vue'
import TeaEventStream from './TeaEventStream.vue'
import TeaCartConfirm from './TeaCartConfirm.vue'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()

const launcherEl = useTemplateRef('launcher')
const logEl = useTemplateRef('log')
const inputEl = useTemplateRef('input')
const practiceSummaryEl = useTemplateRef('practiceSummary')

const localChat = process.env.VUE_APP_LOCAL_CHAT === 'true'
const choosing = ref(false)
const intent = ref('')
const compared = ref(false)
const cartDestination = ref('')
const developer = ref(false)
const mode = ref('連線中')
const shopProposal = ref(null)
const latestSearchId = ref(null)
const lab = ref(false)
const streaming = ref(true)
const lecture = ref(true)
const eventsOpen = ref(false)
const requests = ref([])
const results = ref([])
const historyStart = ref(0)
const demoCart = ref([])
const open = ref(false)
const draft = ref('')
const messages = ref([])
const pendingChat = shallowRef(null)
let sequence = 0
const busy = ref(false)
const failed = ref('')

const greeting = computed(() => {
  const hour = new Date().getHours()
  return hour < 11 ? '早安' : hour < 18 ? '午安' : '晚安'
})

const starters = computed(() => {
  return [
    { label: '送禮推薦', icon: 'gift', query: '推薦 1500 元以內的茶禮盒' },
    { label: '自己喝', icon: 'cup-hot', query: '推薦自己喝的紅茶' },
    {
      label: '新手入門',
      icon: 'flower1',
      query: '推薦新手入門的 800 元以內茶禮盒',
    },
    { label: '冷泡茶', icon: 'snow', query: '想找冷泡茶' },
  ]
})

const followUps = computed(() => {
  const cold = [
    { label: '冷泡紅茶', query: '冷泡紅茶' },
    { label: '冷泡綠茶', query: '冷泡綠茶' },
  ]
  const options = {
    personal: [
      {
        label: '清爽茶香',
        tip: '想喝清爽一點，可以先看看綠茶，挑選標有清香或花香的茶款。',
        toNext: 'green',
      },
      {
        label: '濃郁茶香',
        tip: '喜歡濃郁茶香，可以從紅茶開始，看看有炭焙或蜜香描述的茶款。',
        toNext: 'black',
      },
      { label: '適合冷泡', query: '想找冷泡茶' },
    ],
    gift: [
      { label: '送長輩', query: '推薦送長輩的茶禮盒' },
      { label: '送朋友', query: '推薦送朋友的茶禮盒' },
      { label: '預算 800 元內', query: '推薦 800 元以內的茶禮盒' },
    ],
    beginner: [
      {
        label: '容易沖泡',
        tip: '想省去秤茶葉的步驟，可以先選茶包，按包裝上的水量和時間沖泡。',
        toNext: 'bags',
      },
      { label: '預算 500 元內', query: '推薦 500 元以內的茶禮盒' },
    ],
    green: [{ label: '逛綠茶', to: '/products?category=green' }],
    black: [{ label: '逛紅茶', to: '/products?category=black' }],
    bags: [{ label: '查看茶包', to: '/products?q=茶包' }],
    cold,
  }
  return options[intent.value] || []
})

const showEvents = computed(() => {
  return developer.value && streaming.value && !lab.value && eventsOpen.value
})

const suggestion = computed(() => {
  if (localChat) return '推薦 800 元以內的茶禮盒'
  return route.params.id ? '這款茶適合冷泡嗎？' : '想挑千元內的茶禮盒'
})

function recordRequest() {
  const start = performance.now()
  requests.value.push({
    events: [],
    first: null,
    finish: null,
    failed: false,
  })
  const trace = requests.value.at(-1)
  return {
    event(chunk) {
      const ms = Math.round(performance.now() - start)
      if (chunk.type === 'text-delta' && trace.first === null) trace.first = ms
      if (chunk.type === 'finish') trace.finish = ms
      if (['error', 'abort'].includes(chunk.type)) trace.failed = true
      const json = JSON.stringify(
        chunk,
        (key, value) =>
          ['approvalId', 'navigationId', 'executionId'].includes(key)
            ? '（已隱藏）'
            : value,
        2,
      )
      trace.events.push({ ms, type: chunk.type, json })
    },
    fail() {
      trace.failed = true
    },
  }
}

function fillExample(example) {
  draft.value = example
  inputEl.value.focus()
}

function onEscape(event) {
  if (open.value && event.key === 'Escape') close()
}

function toggleMode() {
  developer.value = !developer.value
  lab.value = false
  eventsOpen.value = false
  if (!developer.value) streaming.value = true
  scrollDown()
}

function demoItem(item) {
  return /^P[0-9]{3}$/.test(item.id)
}

function productPath(item) {
  return (
    (demoItem(item) ? '/tea-demo/' : '/product/') + encodeURIComponent(item.id)
  )
}

function propose(item, n) {
  if (demoItem(item)) return send('把第' + (n + 1) + '款加入購物車')
  shopProposal.value = item
  scrollDown()
}

function say(text) {
  messages.value.push({
    role: 'assistant',
    id: 'note-' + ++sequence,
    parts: [{ type: 'text', state: 'done', text }],
  })
  scrollDown()
}

function restartSelection() {
  choosing.value = true
  cartDestination.value = ''
  intent.value = ''
  results.value = []
  latestSearchId.value = null
  historyStart.value = messages.value.length
  scrollDown()
}

function showPracticeCart() {
  const summary = practiceSummaryEl.value
  if (!summary) return
  summary.parentElement.open = true
  summary.focus()
  summary.scrollIntoView({ block: 'nearest' })
}

function chooseFollowUp(choice) {
  if (choice.query) return send(choice.query, true)
  intent.value = choice.toNext
  messages.value.push({
    id: 'user-' + ++sequence,
    role: 'user',
    parts: [{ type: 'text', text: choice.label }],
  })
  say(choice.tip)
}

function compare() {
  compared.value = true
  const sorted = [...results.value].sort((a, b) => a.price - b.price)
  say(
    '價格由低到高：\n' +
      sorted
        .map((item) => item.title + '　NT$ ' + currency(item.price))
        .join('\n') +
      '\n最高與最低相差 NT$ ' +
      currency(sorted.at(-1).price - sorted[0].price) +
      '。',
  )
}

function cartNotice(item, status) {
  return {
    added: '已將「' + item.title + '」× 1 加入購物車。',
    duplicate: '商品已在購物車中，請到購物車調整數量。',
    changed: '商品資料有變動，請重新搜尋並確認。',
    unavailable: '無法核對商品，沒有加入購物車。',
    unknown: '無法確認加購結果，請先查看購物車。',
  }[status]
}

async function confirmShop(approved) {
  if (busy.value || !shopProposal.value) return
  const item = shopProposal.value
  shopProposal.value = null
  if (!approved) return say('已取消，沒有加入購物車。')
  busy.value = true
  try {
    const status = await cart.addConfirmedItem(item)
    if (status === 'added') cartDestination.value = 'shop'
    say(cartNotice(item, status))
  } finally {
    busy.value = false
  }
}

function show() {
  if (localChat)
    axios
      .get(chatUrl + '/mode')
      .then(({ data }) => {
        mode.value = data.mode
      })
      .catch(() => {
        mode.value = '未連線'
      })
  open.value = true
  nextTick(() => inputEl.value.focus())
  scrollDown()
}

function close() {
  open.value = false
  nextTick(() => launcherEl.value.focus())
}

function scrollDown() {
  nextTick(() => {
    const log = logEl.value
    if (log) log.scrollTop = log.scrollHeight
  })
}

function send(value, followUp = false) {
  const question = value.trim()
  if (!question || busy.value || failed.value || shopProposal.value) return
  choosing.value = false
  compared.value = false
  cartDestination.value = ''
  if (/冷泡/.test(question))
    intent.value = /紅茶|綠茶/.test(question) ? '' : 'cold'
  else if (/新手|入門/.test(question)) intent.value = 'beginner'
  else if (/自己喝|自用/.test(question)) intent.value = 'personal'
  else if (followUp || /送長輩|送朋友/.test(question)) intent.value = ''
  else if (/送禮|禮盒/.test(question)) intent.value = 'gift'
  else if (!/打開|開啟|加入購物車/.test(question)) intent.value = ''
  messages.value.push({
    id: 'user-' + ++sequence,
    role: 'user',
    parts: [{ type: 'text', text: question }],
  })
  draft.value = ''
  reply(question)
}

async function reply(question) {
  if (busy.value) return
  busy.value = true
  if (pendingChat.value) {
    const message = messages.value.at(-2)
    const part = message.parts.find((p) => p.state === 'approval-requested')
    if (part) await resolveCart(message, part, false)
  }
  failed.value = ''
  scrollDown()
  try {
    if (localChat && streaming.value) {
      await streamReply(question)
      return
    }
    const start = performance.now()
    const answer = await askTea(question)
    results.value = answer.products || []
    historyStart.value = messages.value.length + 1
    const parts = []
    if (answer.products?.length)
      parts.push({
        type: 'tool-searchProducts',
        toolCallId: 'json-' + sequence,
        state: 'output-available',
        input: {},
        output: { products: answer.products },
      })
    parts.push({ type: 'text', text: answer.text, state: 'done' })
    const times = localChat
      ? ['JSON 完成 ' + Math.round(performance.now() - start) + ' ms']
      : undefined
    messages.value.push({
      id: 'assistant-' + sequence,
      role: 'assistant',
      parts,
      metadata: { times },
    })
  } catch {
    failed.value = question
  } finally {
    busy.value = false
    scrollDown()
  }
}

function inspectParts(parts) {
  return JSON.stringify(
    parts,
    (key, value) =>
      key === 'approval' ? { ...value, id: '（已隱藏）' } : value,
    2,
  )
}

async function decideCart(message, part, approved) {
  if (busy.value) return
  busy.value = true
  try {
    await resolveCart(message, part, approved)
  } finally {
    busy.value = false
    scrollDown()
  }
}

async function resolveCart(message, part, approved) {
  const chat = pendingChat.value
  if (!chat || chat.lastMessage.id !== message.id) return
  const item = cartItem(message, part)
  if (approved && !item) return
  pendingChat.value = null
  const metadata = message.metadata
  try {
    await chat.addToolApprovalResponse({ id: part.approval.id, approved })
    await chat.sendMessage()
    if (chat.error) throw chat.error
    if (metadata.context?.destination === 'shop') {
      if (!approved) return
      const grant = chat.lastMessage.metadata?.grant
      if (
        !grant?.executionId ||
        grant.toolCallId !== part.toolCallId ||
        !sameCartItem(item, grant.item)
      )
        throw new Error('cart')
      const status = await cart.addConfirmedItem(item)
      if (['added', 'duplicate', 'unknown'].includes(status))
        cartDestination.value = 'shop'
      // 回報中斷時保留商城結果，絕不重送寫入。
      try {
        await chat.sendMessage(undefined, { body: { status } })
        if (
          chat.error ||
          !chat.lastMessage.parts.some((p) => p.type === 'text' && p.text)
        )
          throw new Error('cart-report')
      } catch {
        messages.value.find((m) => m.id === message.id).metadata.notice =
          cartNotice(item, status)
      }
      return
    }
    const result = chat.lastMessage.parts.find(
      (p) => p.toolCallId === part.toolCallId,
    )
    if (result?.state === 'output-available') {
      if (!approved || result.output?.id !== item.id) throw new Error('cart')
      cartDestination.value = 'demo'
      if (demoCart.value.some((p) => p.id === item.id)) {
        metadata.notice = '商品已在練習購物車中，未重複加入。'
      } else {
        demoCart.value.push(result.output)
        metadata.notice = '練習購物車共 ' + demoCart.value.length + ' 件。'
      }
    }
  } catch {
    const current = messages.value.find((m) => m.id === message.id)
    if (current)
      current.metadata.notice = '確認失效或連線失敗，請重新提出要求。'
  }
}

function productAt(match) {
  const order = match?.[1] || ''
  const position =
    Number(order) || '零一二三四五六七八九'.indexOf(order.replace('兩', '二'))
  return results.value[position - 1]
}

function sameCartItem(item, snapshot) {
  return (
    snapshot?.qty === 1 &&
    snapshot.id === item.id &&
    snapshot.title === item.title &&
    snapshot.price === item.price
  )
}

function cartItem(message, part) {
  const question = message.metadata.question
  const item = productAt(
    question
      .replace(/\s/g, '')
      .match(
        /^(?:請)?(?:幫我)?(?:把|將)?第([一二兩三四五六七八九]|[0-9]+)(?:款|個|件)(?:商品)?加入購物車[。！!？?]?$/,
      ),
  )
  if (!item || item.id !== part.input?.productId) return null
  const context = message.metadata.context
  if (context?.destination === 'shop' && !sameCartItem(item, context.item))
    return null
  return item
}

async function navigateTo(target, context, match) {
  const item = productAt(match)
  const prefix = context.destination === 'shop' ? '/product/' : '/tea-demo/'
  if (!item || target !== prefix + encodeURIComponent(item.id))
    return '商品不符'
  try {
    const path = router.resolve(target).path
    await router.push(target)
    if (route.path === path) {
      return
    }
  } catch {
    // 路由載入失敗也要回報。
  }

  return '導頁失敗'
}

async function streamReply(question) {
  requests.value = []
  const productIds = results.value.map((item) => item.id)
  const history = messages.value
    .slice(historyStart.value, -1)
    .filter((m) => m.role === 'assistant' && m.metadata?.question)
    .map((m) => ({
      question: m.metadata.question.slice(0, 500),
      answer: m.parts
        .filter((p) => p.type === 'text')
        .map((p) => p.text)
        .join(' ')
        .slice(0, 500),
    }))
    .filter((t) => t.answer)
    .slice(-4)
  const start = performance.now()
  const index = messages.value.length
  const match = question
    .replace(/\s/g, '')
    .match(
      /^(?:請)?(?:幫我)?(?:打開|開啟)第([一二兩三四五六七八九]|[0-9]+)(?:款|個|件)(?:商品)?[。！!？?]?$/,
    )
  const { createTeaChat } = await import('@/methods/teaChat')
  const metadata = { question, times: [] }
  const mark = (label) =>
    metadata.times.push(
      label + ' ' + Math.round(performance.now() - start) + ' ms',
    )
  let first = true
  let tool = true
  const chat = createTeaChat({
    api: chatUrl,
    onRequest: () => recordRequest(),
    lecture: lecture.value,
    onError: () => {
      const trace = requests.value.at(-1)
      if (trace) trace.failed = true
    },
    request: { question, productIds, history },
    navigate: (path, context) => navigateTo(path, context, match),
    render: (reply) => {
      if (reply.role !== 'assistant') return
      if (reply.metadata?.usage) metadata.usage = reply.metadata.usage
      const context = reply.metadata?.context
      if (context && !metadata.context) {
        const omitted = history.length - context.turns
        metadata.context = {
          ...context,
          omitted,
          history: history.slice(omitted),
        }
      }
      if (first && reply.parts.some((p) => p.type === 'text' && p.text)) {
        mark('首段')
        first = false
      }
      if (tool && reply.parts.some((p) => p.state === 'output-available')) {
        mark('工具')
        tool = false
      }
      messages.value[index] = { ...reply, metadata }
      scrollDown()
    },
  })
  await chat.sendMessage({ text: question })
  if (chat.error || !messages.value[index]) {
    if (metadata.context?.navigationId) {
      messages.value[index].metadata.notice = '導頁流程中斷，未收到完整回覆。'
      return
    }
    messages.value.splice(index, 1)
    throw chat.error || new Error('incomplete stream')
  }
  const parts = chat.lastMessage.parts
  const search = parts.find(
    (p) => p.type === 'tool-searchProducts' && p.state === 'output-available',
  )
  if (search) {
    latestSearchId.value = chat.lastMessage.id
    results.value = search.output.products || []
    historyStart.value = index
  }
  if (
    parts.some(
      (p) => p.type === 'tool-addToCart' && p.state === 'approval-requested',
    )
  )
    pendingChat.value = chat
  mark('完成')
}

async function askTea(question) {
  if (localChat) {
    const { data } = await axios.post(chatUrl, { question }, { timeout: 10000 })
    if (typeof data?.text !== 'string' || !Array.isArray(data.products)) {
      throw new Error('chat')
    }
    return data
  }
  return localReply(question)
}

async function localReply(question) {
  if (!/禮盒|紅茶|冷泡/.test(question))
    return { text: await mockReply(question) }
  const cold = question.includes('冷泡')
  const category = question.includes('禮盒')
    ? 'gift'
    : question.includes('紅茶')
      ? 'black'
      : question.includes('綠茶')
        ? 'green'
        : 'all'
  const amount = question.match(/(\d+)\s*元?以?內/)
  const maxPrice = amount
    ? Number(amount[1])
    : /千元以?內/.test(question)
      ? 1000
      : null
  const { data } = await axios.get(apiUrl('products/all'), {
    timeout: 10000,
  })
  if (!data.success || !Array.isArray(data.products)) throw new Error('api')
  const products = searchProducts(
    data.products.filter(
      (p) =>
        p?.title &&
        (!cold || p.title.includes('冷泡')) &&
        Number.isFinite(p.price) &&
        p.price >= 0,
    ),
    { category, maxPrice, limit: 3 },
  )
  const text = products.length
    ? '找到 ' + products.length + ' 款商品，點「查看」了解詳情。'
    : '換個預算或茶種試試看。'
  return { text, products }
}

async function mockReply(question) {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!navigator.onLine) throw new Error('offline')
  if (question.includes('冷泡'))
    return '可以先試試冷泡烏龍。你喜歡清爽的花香，還是濃一點的焙火香？'
  if (question.includes('禮'))
    return '送禮可以從口味挑起。對方平常喝紅茶還是烏龍茶？'
  return '目前可以試著問我「想挑千元內的茶禮盒」。'
}

watch(open, (value) => {
  if (!value) lab.value = false
})
watch(
  () => route.path,
  () => {
    if (window.matchMedia('(max-width: 991.98px)').matches) open.value = false
  },
)

onMounted(() => {
  window.addEventListener('keydown', onEscape)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onEscape)
})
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
.tea-chat {
  .identity {
    display: grid;
    gap: 1px;
    margin-right: auto;
    line-height: 1.35;
  }
  .identity strong {
    font-size: 18px;
    letter-spacing: 0.1em;
  }
  .identity small {
    color: #e3eee7;
    font-size: 12px;
  }
  .tea-icon {
    display: grid;
    place-items: center;
    background: #ffffff1c;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 21px;
  }
  header button {
    margin: 0;
    background: transparent;
    padding: 0;
  }
  .mode-switch {
    font-size: 12px;
    border: 1px solid #ffffff68;
    min-height: 32px;
    padding: 0 10px;
  }
  .lab-toggle {
    background: var(--ft-green-soft);
    color: var(--ft-green);
    font-size: 13px;
    min-height: 28px;
    border-radius: 0;
  }
  .welcome {
    padding: 18px 0 8px;
    line-height: 1.7;
  }
  .welcome strong {
    font-size: 21px;
    letter-spacing: 0.04em;
    color: var(--ft-green);
  }
  .welcome small {
    font-size: 12px;
    color: #58695e;
  }
  .starters {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin: 22px 0 14px;
  }
  .starters button,
  .follow button,
  .actions button {
    background: white;
    color: var(--ft-green);
    border: 1px solid #d6e1d9;
    font-weight: 500;
  }
  .starters button {
    border-radius: 14px;
    min-height: 65px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    font-size: 15px;
  }
  .starters i {
    font-size: 19px;
    color: #647d56;
  }
  .follow {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
    margin: 12px 0 2px;
    font-size: 13px;
  }
  .follow button {
    min-height: 36px;
    padding: 4px 10px;
  }
  .starters button:hover,
  .actions button:hover,
  .follow button:hover {
    background: var(--ft-green-soft);
    border-color: var(--ft-green);
  }
  .picks,
  .confirm {
    background: white;
    border: 1px solid #dce5dc;
    border-radius: 16px;
    padding: 0 13px;
    margin: 10px 0;
  }
  .pick {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 0;
  }
  .pick + .pick {
    border-top: 1px solid var(--ft-line);
  }
  .number {
    align-self: flex-start;
    color: #748461;
    font:
      italic 17px Georgia,
      serif;
    padding-top: 3px;
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    font-size: 15px;
  }
  .price {
    font-size: 14px;
    color: var(--ft-green);
    font-variant-numeric: tabular-nums;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }
  .actions a,
  .follow a {
    color: var(--ft-green);
    text-decoration: none;
  }
  .actions button {
    min-height: 34px;
    padding: 2px 9px;
  }
  .actions a:hover {
    text-decoration: underline;
  }
  .confirm {
    padding: 14px;
  }
  form input {
    background: #f5f7f3;
    border-radius: 22px;
    padding: 10px 14px;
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
.tea-chat .event-toggle {
  float: right;
  font-size: 13px;
  min-height: 26px;
  padding: 0 10px;
}
@media (min-width: 992px) {
  .panel.tracing {
    margin-right: 370px;
  }
}
@media (max-width: 991.98px) {
  .panel.tracing {
    visibility: hidden;
  }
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
