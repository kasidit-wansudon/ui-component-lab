<script setup lang="ts">
import type { BadgeVariant } from '../../../shared/types'

const { variant = 'neutral' } = defineProps<{ variant?: BadgeVariant }>()
</script>

<template>
  <span class="kl-badge" :data-variant="variant"><slot /></span>
</template>
