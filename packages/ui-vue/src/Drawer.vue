<script setup lang="ts">
import type { CloseReason } from '../../../shared/types'
import Overlay from './Overlay.vue'

const { side = 'right', dismissible = true } = defineProps<{
  /** `v-model:open` closes it at once. With `:open` and `@close` you decide. */
  open: boolean
  title: string
  side?: 'left' | 'right'
  /** With false only your own buttons close it. */
  dismissible?: boolean
  closeLabel?: string
}>()
// Not defineModel: that would close the dialog by itself when the parent only listens to `close`.
const emit = defineEmits<{ close: [reason: CloseReason]; 'update:open': [open: boolean] }>()
defineSlots<{ default?(): unknown; title?(): unknown; footer?(): unknown }>()

function ask(reason: CloseReason) {
  emit('close', reason)
  emit('update:open', false)
}
</script>

<template>
  <Overlay
    class="kl-dialog kl-drawer"
    :data-side="side"
    :open="open"
    :title="title"
    :dismissible="dismissible"
    :close-label="closeLabel"
    @ask="ask"
  >
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </Overlay>
</template>
