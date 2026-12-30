<template>
  <aside class="events" aria-label="SSE 事件流">
    <div class="heading">
      <strong>SSE 事件流</strong>
      <span>{{ current?.events.length || 0 }} events</span>
      <button aria-label="收合事件流" @click="$emit('close')">×</button>
    </div>
    <nav v-if="requests.length > 1" aria-label="選擇請求">
      <button
        v-for="(request, i) in requests"
        :key="i"
        :aria-pressed="i === selected"
        @click="selected = i"
      >
        POST {{ i + 1 }}
      </button>
    </nav>
    <p v-if="!current">送出問題後，這裡會逐筆顯示本輪事件。</p>
    <template v-else>
      <div class="timing">
        首段文字 {{ duration(current.first) }} &nbsp;
        {{
          current.failed
            ? '串流中斷'
            : current.finish === null
              ? '接收中…'
              : '完成 ' + duration(current.finish)
        }}
      </div>
      <div :key="selected" ref="list" class="list">
        <details
          v-for="(event, i) in current.events"
          :key="i"
          :class="color(event.type)"
        >
          <summary>
            <time>+{{ event.ms }}ms</time>{{ event.type }}
          </summary>
          <pre>{{ event.json }}</pre>
        </details>
      </div>
    </template>
  </aside>
</template>

<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'

const props = defineProps({ requests: { type: Array, required: true } })
defineEmits(['close'])

const listEl = useTemplateRef('list')
const selected = ref(Math.max(props.requests.length - 1, 0))
const current = computed(() => props.requests[selected.value])

watch(
  () => props.requests.length,
  (length) => {
    selected.value = Math.max(length - 1, 0)
  },
)
watch(
  () => current.value?.events.length,
  () => {
    const list = listEl.value
    if (
      list &&
      list.scrollHeight - list.scrollTop - list.clientHeight < 45 &&
      !list.querySelector('details[open]')
    ) {
      nextTick(() => {
        list.scrollTop = list.scrollHeight
      })
    }
  },
)

function duration(ms) {
  return ms === null ? '—' : ms + ' ms'
}

function color(type) {
  if (type.includes('error') || type === 'abort') return 'error'
  if (type.includes('approval')) return 'approval'
  if (type.includes('step')) return 'step'
  if (type.startsWith('text')) return 'text'
  return 'tool'
}
</script>

<style scoped>
.events {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 358px;
  height: min(500px, 85dvh);
  display: flex;
  flex-direction: column;
  padding: 14px 16px;
  border-radius: 18px;
  background: #19232c;
  color: #acc8db;
  font-size: 13px;
  box-shadow: 0 10px 44px #142f2933;
}
.heading {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-bottom: 10px;
}
strong {
  font-size: 18px;
  color: white;
}
.events button {
  background: transparent;
  border: 1px solid #537184;
  color: #daf1ff;
  border-radius: 9px;
  cursor: pointer;
  padding: 3px 9px;
}
.heading button {
  margin-left: auto;
  font-size: 21px;
  border: none;
}
nav {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
nav button[aria-pressed='true'] {
  background: #344c60;
}
.timing {
  margin-bottom: 5px;
}
.list {
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-color: #516878 transparent;
}
summary {
  font:
    12px/25px Consolas,
    monospace;
  cursor: pointer;
  list-style: inside disclosure-closed;
}
details[open] summary {
  list-style-type: disclosure-open;
}
time {
  display: inline-block;
  min-width: 62px;
  font-size: 11px;
  color: #b1cadd;
}
pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 12px;
  padding: 10px;
  background: #101920;
  color: #edf6ff;
  border-radius: 8px;
  margin: 2px 0 8px;
}
.step {
  color: #edaae0;
}
.tool {
  color: #83d0ff;
}
.text {
  color: #84e9bc;
}
.approval {
  color: #ffd56c;
}
.error {
  color: #ff9c99;
}
@media (max-width: 991.98px) {
  .events {
    position: fixed;
    inset: auto 0 0;
    width: 100%;
    height: min(68dvh, 540px);
    padding-bottom: calc(12px + env(safe-area-inset-bottom));
    border-radius: 22px 22px 0 0;
  }
}
</style>
