<template>
  <div class="ft-qty" role="group" :aria-label="label">
    <button
      type="button"
      :disabled="disabled || modelValue <= min"
      aria-label="減少數量"
      @click="set(modelValue - 1)"
    >
      <i class="bi bi-dash" aria-hidden="true"></i>
    </button>
    <input
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :value="modelValue"
      :disabled="disabled"
      aria-label="數量"
      @change="onChange"
    />
    <button
      type="button"
      :disabled="disabled || modelValue >= max"
      aria-label="增加數量"
      @click="set(modelValue + 1)"
    >
      <i class="bi bi-plus" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup>
// 數量選擇器：v-model 綁定數量，數值會限制在 min ~ max 之間
const props = defineProps({
  modelValue: { type: Number, default: 1 },
  min: { type: Number, default: 1 },
  max: { type: Number, default: 99 },
  disabled: { type: Boolean, default: false },
  label: { type: String, default: '選擇數量' },
})
const emit = defineEmits(['update:modelValue'])

function set(value) {
  const n = Number.isFinite(value) ? Math.round(value) : props.min
  const clamped = Math.min(props.max, Math.max(props.min, n))
  if (clamped === props.modelValue) return false
  emit('update:modelValue', clamped)
  return true
}

function onChange(event) {
  // 輸入不合法時把輸入框還原成目前的數量
  if (!set(Number(event.target.value))) event.target.value = props.modelValue
}
</script>
