<script setup lang="ts">
import { useId, useTemplateRef } from 'vue'
import { createTooltip } from '../../../shared/tooltip'
import { whileOnPage } from './whileOnPage'

defineProps<{ text: string }>()
/** One element that can have the focus. */
defineSlots<{ default(): unknown }>()

const wrapper = useTemplateRef('wrapper')
const tip = useTemplateRef('tip')
const id = useId()

whileOnPage(() => createTooltip(wrapper.value!, tip.value!).destroy)
</script>

<template>
  <span ref="wrapper" class="kl-tooltip-anchor">
    <slot />
    <span :id="id" ref="tip" class="kl-tooltip" role="tooltip" popover="manual">{{ text }}</span>
  </span>
</template>
