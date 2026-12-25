<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue'
import { createMenu } from '../../../shared/menu'
import type { ButtonSize, ButtonVariant, MenuItem } from '../../../shared/types'
import Button from './Button.vue'
import { whileOnPage } from './whileOnPage'

defineOptions({ inheritAttrs: false })
const { variant = 'secondary', id } = defineProps<{
  id?: string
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
const base = useId()
const buttonId = computed(() => id ?? `${base}-button`)

whileOnPage(() => {
  const control = createMenu(button.value!.$el, menu.value!, {
    onToggle: (now) => (open.value = now),
    onSelect: (chosen) => emit('select', chosen),
  })
  return control.destroy
})
</script>

<template>
  <Button
    v-bind="$attrs"
    :id="buttonId"
    ref="button"
    :variant="variant"
    :size="size"
    aria-haspopup="menu"
    :aria-expanded="open"
    :aria-controls="`${base}-menu`"
  >
    <slot>{{ label }}</slot>
    <template #iconRight><span class="kl-chevron" /></template>
  </Button>
  <div
    :id="`${base}-menu`"
    ref="menu"
    class="kl-menu"
    role="menu"
    popover="auto"
    tabindex="-1"
    :aria-labelledby="buttonId"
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
