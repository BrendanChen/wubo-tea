import { onMounted, useTemplateRef } from 'vue'
import Modal from 'bootstrap/js/dist/modal'

// Bootstrap Modal 共用邏輯，模板的彈窗元素要加上 ref="modal"
// 父層要開關彈窗時，元件需用 defineExpose 公開 showModal、hideModal
export function useModal() {
  const element = useTemplateRef('modal')
  let modal

  onMounted(() => {
    modal = new Modal(element.value)
  })

  return {
    showModal: () => modal.show(),
    hideModal: () => modal.hide(),
  }
}
