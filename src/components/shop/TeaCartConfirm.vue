<template>
  <section aria-label="確認商品">
    <strong>確認加入{{ demo ? '練習' : '' }}購物車</strong>
    <div class="title">{{ item.title }}</div>
    <div class="line"><span>數量</span><span>1</span></div>
    <div class="line">
      <span>小計</span><b>NT$ {{ $filters.currency(item.price) }}</b>
    </div>
    <div class="choices">
      <button type="button" :disabled="busy" @click="$emit('decide', false)">
        取消
      </button>
      <button type="button" :disabled="busy" @click="$emit('decide', true)">
        確認加入
      </button>
    </div>
  </section>
</template>
<script>
export default {
  props: {
    item: { type: Object, required: true },
    demo: Boolean,
    busy: Boolean,
  },
  emits: ['decide'],
}
</script>
<style scoped>
.title {
  margin: 12px 0 6px;
  overflow-wrap: anywhere;
}
.line {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  line-height: 1.8;
}
.choices {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 10px;
  margin-top: 14px;
}
button {
  background: var(--ft-green);
  color: white;
  border: 1px solid var(--ft-green);
  border-radius: 99px;
  min-height: 42px;
}
button:first-child {
  background: white;
  color: var(--ft-green);
}
button:disabled {
  opacity: 0.5;
}
</style>
