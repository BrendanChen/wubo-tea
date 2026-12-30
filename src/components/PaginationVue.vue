<template>
  <nav v-if="pages && pages.total_pages > 1" aria-label="分頁">
    <ul class="pagination justify-content-center my-4">
      <li class="page-item" :class="{ disabled: !pages.has_pre }">
        <button
          type="button"
          class="page-link"
          aria-label="上一頁"
          :disabled="!pages.has_pre"
          @click="updatePage(pages.current_page - 1)"
        >
          <i class="bi bi-chevron-left" aria-hidden="true"></i>
        </button>
      </li>
      <li
        v-for="page in pages.total_pages"
        :key="page"
        class="page-item"
        :class="{ active: page === pages.current_page }"
      >
        <button
          type="button"
          class="page-link"
          :aria-current="page === pages.current_page ? 'page' : null"
          @click="updatePage(page)"
        >
          {{ page }}
        </button>
      </li>
      <li class="page-item" :class="{ disabled: !pages.has_next }">
        <button
          type="button"
          class="page-link"
          aria-label="下一頁"
          :disabled="!pages.has_next"
          @click="updatePage(pages.current_page + 1)"
        >
          <i class="bi bi-chevron-right" aria-hidden="true"></i>
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup>
// :pages="{ 頁碼資訊 }"
// @emit-pages="更新頁面事件"
const props = defineProps(['pages'])
const emit = defineEmits(['emit-pages'])

function updatePage(page) {
  if (page < 1 || page > props.pages.total_pages) return
  emit('emit-pages', page)
}
</script>
