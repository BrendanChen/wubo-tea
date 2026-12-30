<template>
  <ol class="steps" aria-label="結帳步驟">
    <li
      v-for="(s, i) in steps"
      :key="s"
      :class="{ done: i < current, now: i === current }"
      :aria-current="i === current ? 'step' : null"
    >
      <span class="dot">
        <i v-if="i < current" class="bi bi-check-lg" aria-hidden="true"></i>
        <template v-else>{{ i + 1 }}</template>
      </span>
      <span class="label">{{ s }}</span>
    </li>
  </ol>
</template>

<script setup>
defineProps({
  // 0 購物車、1 填寫資料、2 付款、3 完成
  current: { type: Number, default: 0 },
})

const steps = ['購物車', '填寫資料', '確認付款', '訂購完成']
</script>

<style scoped lang="scss">
.steps {
  display: flex;
  margin: 0 0 var(--ft-space-4);
  padding: var(--ft-space-4) var(--ft-space-2);
  list-style: none;
  background: #fff;
  border-radius: var(--ft-radius);
  box-shadow: var(--ft-shadow-sm);
}
li {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ft-space-1);
  color: var(--ft-muted);
  font-size: 0.75rem;

  // 步驟之間的連線
  & + li::before {
    content: '';
    position: absolute;
    top: 14px;
    right: 50%;
    width: 100%;
    height: 2px;
    background: var(--ft-line);
    z-index: 0;
  }
  &.done + li::before,
  &.done::before {
    background: var(--ft-green);
  }

  &.now,
  &.done {
    color: var(--ft-green);
    font-weight: 700;
  }

  @media (min-width: 768px) {
    font-size: 0.875rem;
  }
}
.dot {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 2px solid currentColor;
  border-radius: 50%;
  background: #fff;
  font-weight: 700;

  .now & {
    background: var(--ft-green);
    color: #fff;
    border-color: var(--ft-green);
  }
  .done & {
    background: var(--ft-green-soft);
  }
}
</style>
