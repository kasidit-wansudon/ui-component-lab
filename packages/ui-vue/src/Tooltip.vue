<script setup lang="ts">
import { onBeforeUnmount, onMounted, useId, useTemplateRef } from 'vue'
import { createTooltip } from '../../../shared/tooltip'

defineProps<{ text: string }>()
/** One element that can have the focus. */
defineSlots<{ default(): unknown }>()

const wrapper = useTemplateRef('wrapper')
const tip = useTemplateRef('tip')
const id = useId()
let control: ReturnType<typeof createTooltip>

onMounted(() => (control = createTooltip(wrapper.value!, tip.value!)))
onBeforeUnmount(() => control.destroy())
</script>

<template>
  <span ref="wrapper" class="kl-tooltip-anchor">
    <slot />
    <span :id="id" ref="tip" class="kl-tooltip" role="tooltip" popover="manual">{{ text }}</span>
  </span>
</template>
