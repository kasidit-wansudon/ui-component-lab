<script setup lang="ts">
import { useId, useTemplateRef, watch } from 'vue'
import { createDialog } from '../../../shared/dialog'
import type { CloseReason } from '../../../shared/types'
import { whileOnPage } from './whileOnPage'

const {
  open,
  dismissible = true,
  closeLabel = 'Close',
} = defineProps<{ open: boolean; title: string; dismissible?: boolean; closeLabel?: string }>()
const emit = defineEmits<{ ask: [reason: CloseReason] }>()

const dialog = useTemplateRef('dialog')
const titleId = useId()
let control: ReturnType<typeof createDialog> | undefined

whileOnPage(() => {
  const created = createDialog(dialog.value!, {
    dismissible: () => dismissible,
    onAsk: (reason) => emit('ask', reason),
  })
  created.sync(open)
  control = created
  return () => {
    control = undefined
    created.destroy()
  }
})
watch(
  () => open,
  (now) => control?.sync(now),
  { flush: 'post' },
)
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="open ? titleId : undefined">
    <div v-if="open" class="kl-panel" tabindex="-1">
      <header class="kl-header">
        <h2 :id="titleId">
          <slot name="title">{{ title }}</slot>
        </h2>
        <button v-if="dismissible" type="button" class="kl-close" :aria-label="closeLabel" @click="emit('ask', 'button')" />
      </header>
      <div class="kl-body"><slot /></div>
      <footer v-if="$slots.footer" class="kl-footer"><slot name="footer" /></footer>
    </div>
  </dialog>
</template>
