<script setup lang="ts">
import { ref } from 'vue'
import { Badge, Button, Drawer, Dropdown, Modal, Tabs, Tooltip } from '../packages/ui-vue/src/index'
import { actions, invoices as all, pause, tabs, tone, type Invoice } from './invoices'

const invoices = ref(all)
const chosen = ref(all[0]!)
const details = ref(false)
const confirm = ref(false)
const deleting = ref(false)

function choose(invoice: Invoice, id: string) {
  chosen.value = invoice
  if (id === 'details') details.value = true
  else confirm.value = true
}

async function remove() {
  deleting.value = true
  await pause()
  invoices.value = invoices.value.filter((invoice) => invoice.number !== chosen.value.number)
  deleting.value = confirm.value = false
}
</script>

<template>
  <h1>Vue</h1>
  <Tooltip text="Brings deleted invoices back">
    <Button size="sm" @click="invoices = all">Reset</Button>
  </Tooltip>
  <ul>
    <li v-for="invoice in invoices" :key="invoice.number">
      <span>{{ invoice.number }}</span>
      <Badge :variant="tone[invoice.state]">{{ invoice.state }}</Badge>
      <Dropdown label="Actions" size="sm" :items="actions" @select="(id) => choose(invoice, id)" />
    </li>
  </ul>

  <Drawer v-model:open="details" :title="`Invoice ${chosen.number}`">
    <Tabs label="Invoice" :items="tabs">
      <template #summary>
        <dl>
          <dt>Customer</dt>
          <dd>{{ chosen.customer }}</dd>
          <dt>Total</dt>
          <dd>{{ chosen.total }}</dd>
        </dl>
      </template>
      <template #note><textarea aria-label="Note" rows="5" /></template>
    </Tabs>
  </Drawer>

  <Modal v-model:open="confirm" :dismissible="!deleting" :title="`Delete invoice ${chosen.number}?`">
    {{ chosen.customer }} will not see it any more.
    <template #footer>
      <Button variant="secondary" :disabled="deleting" @click="confirm = false">Cancel</Button>
      <Button variant="danger" :loading="deleting" @click="remove">Delete</Button>
    </template>
  </Modal>
</template>
