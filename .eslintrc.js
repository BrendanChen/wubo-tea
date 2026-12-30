module.exports = {
  root: true,
  env: {
    node: true,
    // 讓 ESLint 認得 <script setup> 的 defineProps、defineEmits、defineExpose
    'vue/setup-compiler-macros': true,
  },
  extends: [
    'plugin:vue/vue3-essential',
    // 無障礙檢查（alt、label、鍵盤操作等）
    'plugin:vuejs-accessibility/recommended',
    '@vue/standard',
    'plugin:prettier/recommended',
  ],
  parserOptions: {
    parser: '@babel/eslint-parser',
  },
  rules: {
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    // label 用 for 對應 id，或把欄位包在 label 裡，任一種都算有關聯（外掛預設要求兩種都要）
    // VeeValidate 的 <v-field> 會輸出 <input>，要當成表單欄位
    'vuejs-accessibility/label-has-for': [
      'error',
      {
        components: ['label'],
        controlComponents: ['VField', 'v-field'],
        required: { some: ['nesting', 'id'] },
        allowChildren: false,
      },
    ],
    'vuejs-accessibility/form-control-has-label': [
      'error',
      { labelComponents: ['label'], controlComponents: ['VField', 'v-field'] },
    ],
  },
}
