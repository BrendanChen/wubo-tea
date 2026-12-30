<template>
  <div
    ref="modal"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="orderModalLabel"
    aria-hidden="true"
  >
    <div
      class="modal-dialog modal-lg modal-dialog-scrollable modal-fullscreen-md-down"
    >
      <div class="modal-content border-0">
        <div class="modal-header">
          <h2 id="orderModalLabel" class="modal-title h5">訂單細節</h2>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="關閉"
          ></button>
        </div>
        <div class="modal-body">
          <div class="row g-4">
            <div class="col-md-5">
              <h3 class="h6 text-secondary">訂購人</h3>
              <dl class="kv">
                <dt>姓名</dt>
                <dd>{{ user.name }}</dd>
                <dt>Email</dt>
                <dd class="text-break">{{ user.email }}</dd>
                <dt>電話</dt>
                <dd>{{ user.tel }}</dd>
                <dt>地址</dt>
                <dd>{{ user.address }}</dd>
              </dl>
              <h3 class="h6 text-secondary mt-4">訂單</h3>
              <dl class="kv">
                <dt>編號</dt>
                <dd class="text-break small">{{ order.id }}</dd>
                <dt>下單時間</dt>
                <dd>{{ formatDate(order.create_at) }}</dd>
                <dt>付款時間</dt>
                <dd>
                  {{ order.paid_date ? formatDate(order.paid_date) : '—' }}
                </dd>
                <dt>留言</dt>
                <dd>{{ order.message || '—' }}</dd>
              </dl>
            </div>
            <div class="col-md-7">
              <h3 class="h6 text-secondary">商品</h3>
              <table class="table table-sm align-middle">
                <thead>
                  <tr>
                    <th scope="col">品名</th>
                    <th scope="col" class="text-end">數量</th>
                    <th scope="col" class="text-end">小計</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in order.products" :key="item.id">
                    <td>{{ item.product?.title }}</td>
                    <td class="text-end">
                      {{ item.qty }} {{ item.product?.unit }}
                    </td>
                    <td class="text-end">
                      {{ $filters.currency(item.final_total) }}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row" colspan="2">總金額</th>
                    <td class="text-end fw-bold">
                      ${{ $filters.currency(order.total) }}
                    </td>
                  </tr>
                </tfoot>
              </table>
              <div class="form-check form-switch mt-3">
                <input
                  id="order-paid"
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  :checked="order.is_paid"
                  :disabled="saving"
                  @change="
                    $emit('toggle-paid', {
                      ...order,
                      is_paid: $event.target.checked,
                    })
                  "
                />
                <label class="form-check-label" for="order-paid">
                  {{ order.is_paid ? '已付款' : '尚未付款' }}
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-outline-secondary"
            data-bs-dismiss="modal"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useModal } from '@/composables/useModal'

const props = defineProps({
  order: { type: Object, default: () => ({}) },
  saving: { type: Boolean, default: false },
})
defineEmits(['toggle-paid'])

const { showModal, hideModal } = useModal()
defineExpose({ showModal, hideModal })

const user = computed(() => props.order.user || {})

function formatDate(unix) {
  return unix ? new Date(unix * 1000).toLocaleString('zh-TW') : ''
}
</script>

<style scoped>
.kv {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 0.25rem 0.75rem;
  margin: 0;
}
.kv dt {
  color: var(--ft-muted);
  font-weight: 400;
}
.kv dd {
  margin: 0;
}
</style>
