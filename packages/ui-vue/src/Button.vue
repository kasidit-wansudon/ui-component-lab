<script setup lang="ts">
import type { ButtonSize, ButtonVariant } from '../../../shared/types'

const {
  variant = 'primary',
  size = 'md',
  loading = false,
} = defineProps<{
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows a spinner and ignores clicks, but keeps the focus, which a disabled button would lose. */
  loading?: boolean
  /** As wide as its container. */
  full?: boolean
}>()

// Declared, so that a listener of the parent is not put on the button beside ours.
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default?(): unknown; icon?(): unknown; iconRight?(): unknown }>()

function handleClick(event: MouseEvent) {
  if (!loading) return emit('click', event)
  event.preventDefault() // no second submit, not even with Enter in a field
  event.stopPropagation()
}
</script>

<template>
  <button
    type="button"
    class="kl-button"
    :data-variant="variant"
    :data-size="size"
    :data-full="full ? '' : undefined"
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
    @click="handleClick"
  >
    <span v-if="loading" class="kl-spinner" />
    <span v-else-if="$slots.icon" class="kl-icon" aria-hidden="true"><slot name="icon" /></span>
    <slot />
    <span v-if="$slots.iconRight" class="kl-icon" aria-hidden="true"><slot name="iconRight" /></span>
  </button>
</template>
