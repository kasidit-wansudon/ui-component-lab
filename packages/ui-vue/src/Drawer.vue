<script setup lang="ts">
import type { CloseReason } from '../../../shared/types'
import Overlay from './Overlay.vue'

const { side = 'right', dismissible = true } = defineProps<{
  title: string
  side?: 'left' | 'right'
  /** With false only your own buttons close it. */
  dismissible?: boolean
  closeLabel?: string
}>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ close: [reason: CloseReason] }>()
defineSlots<{ default?(): unknown; title?(): unknown; footer?(): unknown }>()

function ask(reason: CloseReason) {
  emit('close', reason)
  open.value = false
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
