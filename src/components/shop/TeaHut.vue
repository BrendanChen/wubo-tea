<template>
  <section
    ref="hut"
    class="hut"
    :class="{ 'hut--part': parting }"
    aria-label="選茶類"
  >
    <!-- 首頁主視覺：從霧裡的小屋望出去，點茶湯換茶 -->
    <img class="hut__lake" src="@/assets/images/hut/mountain.svg" alt="" />
    <img
      v-for="n in 3"
      :key="n"
      class="hut__fog"
      :class="`hut__fog--${n}`"
      src="@/assets/images/hut/fog.svg"
      alt=""
    />
    <img class="hut__deck" src="@/assets/images/hut/deck.svg" alt="" />
    <span class="hut__wall hut__wall--left"></span>
    <span class="hut__wall hut__wall--right"></span>
    <span class="hut__beam"></span>
    <svg class="hut__lamp" viewBox="0 0 160 220" aria-hidden="true">
      <defs>
        <radialGradient id="hut-glow">
          <stop stop-color="#ffd48a" stop-opacity="0.75" />
          <stop offset="1" stop-color="#ffd48a" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="hut-paper" cx="0.5" cy="0.58" r="0.62">
          <stop stop-color="#fff6dc" />
          <stop offset="0.6" stop-color="#fbe0a6" />
          <stop offset="1" stop-color="#e2b76f" />
        </radialGradient>
        <!-- 兩杯茶與下方茶湯共用的漸層 -->
        <linearGradient id="hut-body">
          <stop stop-color="#d9d3c4" />
          <stop offset="0.22" stop-color="#f6f3ea" />
          <stop offset="0.6" stop-color="#fffdf7" />
          <stop offset="1" stop-color="#cfc7b5" />
        </linearGradient>
        <linearGradient id="hut-inside" x2="0" y2="1">
          <stop stop-color="#cdc5b3" />
          <stop offset="1" stop-color="#fbf8f0" />
        </linearGradient>
        <radialGradient id="hut-deep" cx="0.5" cy="0.62" r="0.6">
          <stop stop-color="#fff" stop-opacity="0.2" />
          <stop offset="0.6" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#2c1a0c" stop-opacity="0.34" />
        </radialGradient>
        <radialGradient id="hut-shade" cx="0.38" cy="0.34" r="0.74">
          <stop stop-color="#fff" stop-opacity="0.18" />
          <stop offset="0.58" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#352516" stop-opacity="0.36" />
        </radialGradient>
        <filter id="hut-shadow" x="-40%" y="-120%" width="180%" height="340%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id="hut-steam" x="-150%" y="-20%" width="400%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <circle cx="80" cy="130" r="80" fill="url(#hut-glow)" />
      <path d="M80 0V94" stroke="#4d3823" stroke-width="2" />
      <ellipse cx="80" cy="130" rx="36" ry="33" fill="url(#hut-paper)" />
      <path
        d="M47 117Q80 124 113 117M44 130Q80 138 116 130M47 143Q80 151 113 143"
        fill="none"
        stroke="#c99a55"
        opacity="0.55"
      />
      <path
        d="M68 98h24M70 162h20"
        stroke="#4d3823"
        stroke-width="4"
        stroke-linecap="round"
      />
    </svg>
    <span class="hut__warm"></span>

    <h1 class="hut__title">渺渺霧裡，<br />喝杯茶。</h1>

    <svg
      v-for="cup in ['far', 'near']"
      :key="cup"
      class="hut__cup"
      :class="`hut__cup--${cup}`"
      viewBox="0 0 300 270"
      aria-hidden="true"
    >
      <ellipse
        cx="172"
        cy="246"
        rx="112"
        ry="15"
        fill="#6d5431"
        opacity="0.34"
        filter="url(#hut-shadow)"
      />
      <ellipse cx="152" cy="247" rx="50" ry="8" fill="#5b4425" opacity="0.4" />
      <path
        d="M40 118C42 178 78 232 104 242Q150 254 196 242C222 232 258 178 260 118Z"
        fill="url(#hut-body)"
      />
      <path
        d="M100 238Q150 256 200 238L197 247Q150 262 103 247Z"
        fill="#c9bfa9"
      />
      <ellipse cx="150" cy="118" rx="110" ry="37" fill="#fffdf8" />
      <ellipse cx="150" cy="119" rx="104" ry="33" fill="url(#hut-inside)" />
      <ellipse
        class="hut__liquor"
        cx="150"
        cy="126"
        rx="95"
        ry="25"
        :style="{ fill: tea.color }"
      />
      <ellipse cx="150" cy="126" rx="95" ry="25" fill="url(#hut-deep)" />
      <path
        d="M78 118q30-13 70-13"
        stroke="#fff"
        stroke-width="4"
        stroke-linecap="round"
        fill="none"
        opacity="0.4"
      />
      <g
        v-if="cup === 'near'"
        class="hut__steam"
        fill="none"
        stroke="#fff"
        stroke-linecap="round"
        filter="url(#hut-steam)"
      >
        <path
          d="M130 104C108 74 156 54 136 18C126 -2 140 -20 146 -34"
          stroke-width="13"
          opacity="0.85"
        />
        <path
          d="M172 106C192 82 158 60 176 32"
          stroke-width="10"
          opacity="0.7"
        />
      </g>
    </svg>

    <!-- 目前這杯：商品資料還沒到或載入失敗時，仍可前往該茶類 -->
    <div class="hut__now" aria-live="polite">
      <template v-if="product">
        <h2>{{ product.title }}</h2>
        <p>{{ note }}</p>
        <p class="hut__price">
          NT${{ $filters.currency(product.price) }}
          <s v-if="product.origin_price > product.price"
            ><span class="visually-hidden">原價</span>NT${{
              $filters.currency(product.origin_price)
            }}</s
          >
        </p>
        <router-link :to="`/product/${product.id}`">看看這款茶</router-link>
      </template>
      <h2 v-else>{{ tea.label }}</h2>
      <router-link
        :to="{ path: '/products', query: { category: tea.category } }"
        >所有{{ tea.label }}</router-link
      >
    </div>

    <fieldset class="hut__teas">
      <legend class="visually-hidden">看茶湯，選茶類</legend>
      <label v-for="(t, i) in teas" :key="t.category">
        <input
          type="radio"
          name="hut-tea"
          :value="i"
          :checked="i === current"
          @change="pour(i)"
        />
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          <circle r="98" fill="#fff" stroke="#d8cfba" />
          <circle r="70" fill="#fffdf8" stroke="#ded8ca" />
          <circle r="61" :fill="t.color" />
          <circle r="61" fill="url(#hut-shade)" />
          <ellipse
            cx="-19"
            cy="-22"
            rx="21"
            ry="8"
            transform="rotate(-28 -19 -22)"
            fill="#fff"
            opacity="0.3"
          />
        </svg>
        <span>{{ t.label }}</span>
      </label>
    </fieldset>

    <p class="hut__more">
      <router-link to="/products">全部商品</router-link>
      <router-link :to="{ path: '/products', query: { category: 'gift' } }"
        >找禮盒</router-link
      >
    </p>
  </section>
</template>

<script>
import { categoryLabel } from '@/methods/categories'

// 每種茶先推一款。後台下架該商品時，改推同類的第一款，說明改用商品自己的風味。
const teas = [
  ['black', '#b5481c', '-P8a3LeO3R7zbDb9o50z', '天然蜜香，不加糖也順口'],
  [
    'oolong',
    '#d3a83f',
    '-P8a3NFil1nKnLRunqlD',
    '清甜滑順，第一次喝烏龍也會喜歡',
  ],
  ['green', '#a9bd4e', '-P8a3PD-e7Jk-9zSXZ7z', '花香清雅，飯後來一杯特別舒服'],
  ['white', '#e3cf92', '-P8a61gaPMIUTulbrLME', '花香清新，口感柔順'],
  ['puer', '#6a2a18', '-P8a63ggsDhr0kG9LwI2', '柑皮清香，一顆就是一壺'],
  ['herbal', '#bd3148', '-P8a64_K-lgYWrZ1zjwX', '酸甜鮮明，沒有咖啡因'],
].map(([category, color, id, note]) => ({
  category,
  color,
  id,
  note,
  label: categoryLabel(category),
}))

export default {
  name: 'TeaHut',
  props: {
    products: { type: Array, default: () => [] },
  },
  data: () => ({ teas, current: 0, parting: false }),
  computed: {
    tea() {
      return this.teas[this.current]
    },
    product() {
      return (
        this.products.find((p) => p.id === this.tea.id) ||
        this.products.find((p) => p.category === this.tea.category)
      )
    },
    note() {
      if (this.product.id === this.tea.id) return this.tea.note
      return this.product.flavor?.tags?.join('、') || ''
    },
  },
  methods: {
    // 換茶：茶湯變色，霧讓開一下再停住
    pour(i) {
      this.current = i
      this.parting = false
      this.$nextTick(() => {
        this.$refs.hut.getBoundingClientRect() // 強制重排，動畫才會重新播放
        this.parting = true
      })
    },
  },
}
</script>

<style scoped lang="scss">
.hut {
  // 只有小屋會用到的顏色
  --hut-ink: #26332e;
  --hut-soft: #4b5650;
  --hut-beam: 1.75rem;
  --hut-wall: 14px;
  --hut-deck: 45%;

  position: relative;
  height: calc(100svh - var(--ft-header-h) - var(--ft-tabbar-h));
  min-height: 510px;
  max-height: 900px;
  overflow: hidden;
  background: #f1f3ef;
  color: var(--hut-ink);

  @media (min-width: 768px) {
    --hut-wall: clamp(40px, 6.5vw, 124px);
    --hut-deck: 38%;
  }
  @media (min-width: 992px) {
    --hut-deck: 36%;
    height: calc(100svh - var(--ft-header-h));
    min-height: 580px;
  }

  // 木地板往下淡進頁面底色
  &::after {
    position: absolute;
    inset: auto 0 0;
    height: 72px;
    background: linear-gradient(transparent, var(--ft-page));
    content: '';
    pointer-events: none;
  }
}

// ---- 場景 ----
.hut__lake,
.hut__fog,
.hut__deck,
.hut__lamp,
.hut__warm {
  position: absolute;
  pointer-events: none;
}
.hut__lake {
  inset: 0;
  width: 100%;
  height: 78%;
  object-fit: cover;
  object-position: 50% 100%;
}
.hut__fog {
  left: -15%;
  width: 130%;
  max-width: none;
  height: 30%;
}
.hut__fog--1 {
  top: 12%;
}
.hut__fog--2 {
  top: 29%;
  opacity: 0.8;
  transform: scaleX(-1);
}
.hut__fog--3 {
  top: 40%;
  height: 26%;
  opacity: 0.7;
}
.hut__deck {
  bottom: 0;
  left: 0;
  width: 100%;
  height: var(--hut-deck);
}
.hut__wall {
  position: absolute;
  top: 0;
  bottom: var(--hut-deck);
  width: var(--hut-wall);
  background:
    linear-gradient(90deg, transparent calc(100% - 9px), rgba(0, 0, 0, 0.13) 0),
    repeating-linear-gradient(
      90deg,
      rgba(77, 56, 35, 0.15) 0 1px,
      transparent 1px 26px
    ),
    linear-gradient(#80603f, #a07c55);
  box-shadow: 5px 0 16px rgba(58, 42, 24, 0.19);
}
.hut__wall--left {
  left: 0;
}
.hut__wall--right {
  right: 0;
  transform: scaleX(-1);
}
.hut__beam {
  position: absolute;
  inset: 0 0 auto;
  height: var(--hut-beam);
  background:
    repeating-linear-gradient(
      1deg,
      rgba(58, 42, 24, 0.08) 0 2px,
      transparent 2px 9px
    ),
    linear-gradient(#5f452b, #6f5235);
  box-shadow: 0 5px 16px rgba(58, 42, 24, 0.25);
}
.hut__lamp {
  top: var(--hut-beam);
  left: 5%;
  width: 100px;

  @media (max-width: 767.98px) and (max-height: 700px) {
    width: 56px;
  }

  @media (min-width: 768px) {
    left: clamp(5rem, 30vw, 32rem);
    width: 140px;
  }
}
.hut__warm {
  inset: 0;
  background:
    radial-gradient(
      70% 45% at 50% 100%,
      rgba(255, 217, 154, 0.22),
      transparent
    ),
    radial-gradient(38% 42% at 34% 24%, rgba(255, 224, 168, 0.18), transparent);
}

// ---- 標題與目前這杯 ----
.hut__title {
  position: absolute;
  top: 10%;
  right: 1.75rem;
  margin: 0;
  color: var(--ft-green-dark);
  font-family: 'Noto Serif TC', Georgia, serif;
  font-size: 1.75rem;
  font-weight: 500;
  line-height: 1.9;
  letter-spacing: 0.2em;
  writing-mode: vertical-rl;

  // 較矮的手機縮小標題，才不會碰到茶名
  @media (max-width: 767.98px) and (max-height: 700px) {
    top: 8%;
    font-size: 1.375rem;
  }

  @media (min-width: 768px) {
    top: 14%;
    right: 16vw;
    font-size: clamp(2rem, 1.2rem + 2vw, 2.75rem);
  }
}
.hut__now {
  position: absolute;
  bottom: calc(var(--hut-deck) + 4%);
  left: 1.75rem;
  width: min(13rem, 52vw);

  h2 {
    margin: 0;
    color: var(--ft-green-dark);
    font-family: 'Noto Serif TC', Georgia, serif;
    font-size: 1.375rem;
    font-weight: 600;
    line-height: 1.5;
  }
  p {
    margin: 0;
  }
  s {
    color: var(--hut-soft);
    font-size: 0.875em;
  }
  @media (min-width: 768px) {
    left: 14vw;
    width: 17rem;
  }
}
.hut__price {
  font-variant-numeric: tabular-nums;
}
.hut__now a,
.hut__more a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-right: var(--ft-space-4);
  color: var(--ft-green-dark);
  text-decoration: underline;
  text-underline-offset: 0.35em;
}

// ---- 兩杯茶 ----
.hut__cup {
  position: absolute;
  overflow: visible;
  transform: translateX(-50%);
}
.hut__cup--near {
  bottom: 27%;
  left: 36%;
  width: 138px;

  @media (min-width: 768px) {
    bottom: 22%;
    left: 46%;
    width: clamp(160px, 18vw, 240px);
  }
}
.hut__cup--far {
  bottom: 33%;
  left: 73%;
  width: 108px;

  @media (min-width: 768px) {
    bottom: 27%;
    left: 60.5%;
    width: clamp(122px, 13.5vw, 184px);
  }
}
.hut__liquor {
  transition: fill 1.4s ease;
}

// ---- 茶湯 ----
.hut__teas {
  position: absolute;
  inset: auto 0 88px;
  z-index: 1;
  display: flex;
  justify-content: space-evenly;
  margin: 0;
  padding: 0;
  border: 0;

  label {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    min-width: 48px;
    cursor: pointer;
    font-size: 0.875rem;
    line-height: 1.4;
  }
  svg {
    width: 44px;
    height: 44px;
    border-radius: 50%;
  }
  span {
    border-bottom: 2px solid transparent;
  }
  input {
    position: absolute;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  label:hover span {
    border-color: #b9a67f;
  }
  input:checked ~ span {
    border-color: var(--ft-green);
    color: var(--ft-green-dark);
    font-weight: 700;
  }
  input:focus-visible ~ svg {
    outline: 3px solid var(--ft-green);
    outline-offset: 3px;
  }

  @media (min-width: 768px) {
    bottom: 60px;
    justify-content: center;
    gap: clamp(1rem, 2.5vw, 2.25rem);

    label {
      font-size: 0.9375rem;
    }
    svg {
      width: 52px;
      height: 52px;
    }
  }
}
// 手機放左下，右下角留給茶茶按鈕
.hut__more {
  position: absolute;
  bottom: 28px;
  left: 1.75rem;
  z-index: 1;
  margin: 0;

  @media (min-width: 768px) {
    right: 0;
    bottom: 8px;
    left: 0;
    text-align: center;

    a {
      margin-inline: var(--ft-space-3);
    }
  }
}

// ---- 霧飄進來，四秒多就停住；換茶時讓開一下再停 ----
@media (prefers-reduced-motion: no-preference) {
  .hut__fog--1,
  .hut__fog--3 {
    animation: hut-in 4.6s cubic-bezier(0.15, 0.5, 0.2, 1) both;
  }
  .hut__fog--2 {
    animation: hut-in-flip 4.6s cubic-bezier(0.15, 0.5, 0.2, 1) both;
  }
  .hut__steam path {
    animation: hut-rise 4.6s ease-out backwards;
  }
  .hut--part {
    .hut__fog--1,
    .hut__fog--3 {
      animation: hut-part 4.4s ease-in-out;
    }
    .hut__fog--2 {
      animation: hut-part-flip 4.4s ease-in-out;
    }
    .hut__steam path {
      animation-name: hut-pour;
    }
  }
}
@keyframes hut-in {
  from {
    transform: translateX(-11%);
  }
}
@keyframes hut-in-flip {
  from {
    transform: scaleX(-1) translateX(-10%);
  }
}
@keyframes hut-part {
  45% {
    opacity: 0.45;
    transform: translateX(-7%);
  }
}
@keyframes hut-part-flip {
  45% {
    opacity: 0.5;
    transform: scaleX(-1) translateX(-7%);
  }
}
@keyframes hut-rise {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
}
@keyframes hut-pour {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
}
</style>
