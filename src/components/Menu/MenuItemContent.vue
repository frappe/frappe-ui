<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { hasRenderableContent } from '../../utils/vnode'
import {
  isEmojiIconString,
  isLucideIconString,
  warnUnsupportedIconString,
} from '../../utils/iconString'
import ItemListRow from '../ItemListRow/ItemListRow.vue'
import Switch from '../Switch/Switch.vue'
import MenuRenderContent from './MenuRenderContent.vue'
import type { MenuOption } from './types'
import { menuClasses, getMenuIconColor, getMenuTextColor } from './utils'

const props = withDefaults(
  defineProps<{
    item: MenuOption
    close: () => void
    reserveIconSpace?: boolean
    trailing?: 'none' | 'submenu' | 'switch'
    slotFns?: import('./types').MenuSlots
  }>(),
  {
    reserveIconSpace: false,
    trailing: 'none',
  },
)

const itemSlotName = computed<`item-${string}` | undefined>(() => {
  return props.item.slot ? `item-${props.item.slot}` : undefined
})

const isSelected = computed(() => {
  return Boolean(props.item.selected)
})

watchEffect(() => {
  warnUnsupportedIconString('Dropdown', 'item.icon', props.item.icon)
})

const userPrefixContent = computed(() => {
  return props.slotFns?.['item-prefix']?.({
    item: props.item,
    close: props.close,
    selected: isSelected.value,
  })
})

const userLabelContent = computed(() => {
  return props.slotFns?.['item-label']?.({
    item: props.item,
    close: props.close,
    selected: isSelected.value,
  })
})

const dynamicLabelContent = computed(() => {
  if (!itemSlotName.value) return undefined

  return props.slotFns?.[itemSlotName.value]?.({
    item: props.item,
    close: props.close,
    selected: isSelected.value,
  })
})

const userSuffixContent = computed(() => {
  return props.slotFns?.['item-suffix']?.({
    item: props.item,
    close: props.close,
    selected: isSelected.value,
  })
})

const itemSlotsContext = computed(() => ({
  item: props.item,
  close: props.close,
  selected: isSelected.value,
}))

const itemSlotsPrefixContent = computed(() => {
  return props.item.slots?.prefix?.(itemSlotsContext.value)
})

const itemSlotsLabelContent = computed(() => {
  return props.item.slots?.label?.(itemSlotsContext.value)
})

const itemSlotsSuffixContent = computed(() => {
  return props.item.slots?.suffix?.(itemSlotsContext.value)
})

const hasUserPrefix = computed(() => {
  return hasRenderableContent(userPrefixContent.value)
})

const hasItemSlotsPrefix = computed(() => {
  return hasRenderableContent(itemSlotsPrefixContent.value)
})

const hasDynamicLabel = computed(() => {
  return hasRenderableContent(dynamicLabelContent.value)
})

const hasUserLabel = computed(() => {
  return hasRenderableContent(userLabelContent.value)
})

const hasItemSlotsLabel = computed(() => {
  return hasRenderableContent(itemSlotsLabelContent.value)
})

const hasUserSuffix = computed(() => {
  return hasRenderableContent(userSuffixContent.value)
})

const hasItemSlotsSuffix = computed(() => {
  return hasRenderableContent(itemSlotsSuffixContent.value)
})

// A slot on a switch row can hold its own control, such as a `Switch` in a
// custom suffix. That control handles the event, so the row must not toggle too.
// The built-in switch is `inert` and leaves the event to the row.
const slotControl =
  ':is(button, a, input, select, textarea, label, [tabindex]):not([inert])'

function keepControlEvent(event: Event) {
  if (props.trailing !== 'switch') return
  const control = (event.target as HTMLElement).closest(slotControl)
  const row = event.currentTarget as HTMLElement
  if (control && row.contains(control)) event.stopPropagation()
}
</script>

<template>
  <ItemListRow
    :selected="isSelected"
    :disabled="item.disabled"
    @click="keepControlEvent"
    @keydown.enter="keepControlEvent"
    @keydown.space="keepControlEvent"
  >
    <template #prefix>
      <MenuRenderContent v-if="hasUserPrefix" :content="userPrefixContent" />
      <MenuRenderContent
        v-else-if="hasItemSlotsPrefix"
        :content="itemSlotsPrefixContent"
      />
      <span
        v-else-if="isLucideIconString(item.icon)"
        :class="[item.icon, menuClasses.itemIcon, getMenuIconColor(item)]"
        aria-hidden="true"
      />
      <span
        v-else-if="isEmojiIconString(item.icon)"
        :class="[
          menuClasses.itemIcon,
          'inline-flex items-center justify-center text-base leading-none',
        ]"
        aria-hidden="true"
        >{{ item.icon }}</span
      >
      <component
        :is="item.icon"
        v-else-if="item.icon && typeof item.icon !== 'string'"
        :class="[menuClasses.itemIcon, getMenuIconColor(item)]"
      />
      <div
        v-else-if="reserveIconSpace"
        :class="menuClasses.itemIconPlaceholder"
      />
    </template>

    <template #label>
      <MenuRenderContent
        v-if="hasDynamicLabel"
        :content="dynamicLabelContent"
      />
      <MenuRenderContent v-else-if="hasUserLabel" :content="userLabelContent" />
      <MenuRenderContent
        v-else-if="hasItemSlotsLabel"
        :content="itemSlotsLabelContent"
      />
      <div v-else class="min-w-0">
        <div
          :class="['truncate leading-tighter', getMenuTextColor(item)]"
          :title="item.label"
        >
          {{ item.label }}
        </div>
        <div
          v-if="item.description"
          class="truncate text-p-sm text-ink-gray-5"
          :title="item.description"
        >
          {{ item.description }}
        </div>
      </div>
    </template>

    <template #suffix>
      <MenuRenderContent v-if="hasUserSuffix" :content="userSuffixContent" />
      <MenuRenderContent
        v-else-if="hasItemSlotsSuffix"
        :content="itemSlotsSuffixContent"
      />
      <!-- The row is the control. This switch only shows its value. -->
      <Switch
        v-else-if="trailing === 'switch'"
        class="ms-auto"
        inert
        :disabled="item.disabled"
        :model-value="item.switchValue || false"
      />
      <span
        v-else-if="trailing === 'submenu'"
        :class="[
          'lucide-chevron-right rtl:rotate-180',
          menuClasses.chevronIcon,
          getMenuIconColor(item),
        ]"
        aria-hidden="true"
      />
    </template>
  </ItemListRow>
</template>

<style scoped>
/*
 * The outer MenuItem paints the row background via
 * data-[highlighted] / data-[state=checked] utilities — including the
 * combined hover+selected state. Clear ItemListRow's own bg so the outer
 * color always shows through; text emphasis on selected stays.
 */
[data-slot='item-list-row'] {
  background-color: transparent;
}
</style>
