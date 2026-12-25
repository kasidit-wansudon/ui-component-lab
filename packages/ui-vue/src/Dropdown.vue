<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { createMenu } from '../../../shared/menu'
import type { ButtonSize, ButtonVariant, MenuItem } from '../../../shared/types'
import Button from './Button.vue'

defineOptions({ inheritAttrs: false })
const { variant = 'secondary' } = defineProps<{
  label: string
  items: readonly MenuItem[]
  variant?: ButtonVariant
  size?: ButtonSize
}>()
const emit = defineEmits<{ select: [id: string] }>()
/** Takes the place of `label` on the button. */
defineSlots<{ default?(): unknown }>()

const button = useTemplateRef('button')
const menu = useTemplateRef('menu')
const open = ref(false)
const id = useId()
let control: ReturnType<typeof createMenu>

onMounted(() => {
  control = createMenu(button.value!.$el, menu.value!, {
    onToggle: (now) => (open.value = now),
    onSelect: (chosen) => emit('select', chosen),
  })
})
onBeforeUnmount(() => control.destroy())
</script>

<template>
  <Button
    v-bind="$attrs"
    :id="`${id}-button`"
    ref="button"
    :variant="variant"
    :size="size"
    aria-haspopup="menu"
    :aria-expanded="open"
    :aria-controls="`${id}-menu`"
  >
    <slot>{{ label }}</slot>
    <template #iconRight><span class="kl-chevron" /></template>
  </Button>
  <div
    :id="`${id}-menu`"
    ref="menu"
    class="kl-menu"
    role="menu"
    popover="auto"
    tabindex="-1"
    :aria-labelledby="`${id}-button`"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      role="menuitem"
      tabindex="-1"
      :data-id="item.id"
      :data-danger="item.danger ? '' : undefined"
      :aria-disabled="item.disabled || undefined"
    >
      {{ item.label }}
    </button>
  </div>
</template>
