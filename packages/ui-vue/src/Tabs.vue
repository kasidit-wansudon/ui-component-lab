<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUpdated, useId, useTemplateRef } from 'vue'
import { createTabs } from '../../../shared/tabs'
import { activeTab, type TabItem } from '../../../shared/types'

const { items } = defineProps<{
  /** Name of the tab list for screen readers. */
  label: string
  /** The content of a tab goes into the slot with the name of its id. */
  items: readonly TabItem[]
}>()
/** Leave it out to let the component remember the tab. */
const value = defineModel<string>()

const list = useTemplateRef('list')
const base = useId()
const active = computed(() => activeTab(items, value.value))
let control: ReturnType<typeof createTabs>

function select(index: number) {
  const { id } = items[index]!
  if (id !== active.value) value.value = id
}

onMounted(() => {
  control = createTabs(list.value!, select)
  control.sync()
})
onUpdated(() => control.sync())
onBeforeUnmount(() => control.destroy())
</script>

<template>
  <div class="kl-tabs">
    <div ref="list" class="kl-tablist" role="tablist" :aria-label="label">
      <button
        v-for="(item, index) in items"
        :id="`${base}-tab-${index}`"
        :key="item.id"
        type="button"
        role="tab"
        :aria-controls="`${base}-panel-${index}`"
        :aria-selected="item.id === active"
        :tabindex="item.id === active ? 0 : -1"
        :disabled="item.disabled"
        @click="select(index)"
      >
        {{ item.label }}
      </button>
    </div>
    <div
      v-for="(item, index) in items"
      :id="`${base}-panel-${index}`"
      :key="item.id"
      role="tabpanel"
      :aria-labelledby="`${base}-tab-${index}`"
      tabindex="0"
      :hidden="item.id !== active"
    >
      <slot :name="item.id" />
    </div>
  </div>
</template>
