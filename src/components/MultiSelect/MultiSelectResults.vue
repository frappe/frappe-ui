<script setup lang="ts">
import {
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxViewport,
} from 'reka-ui'
import Checkbox from '../Checkbox/Checkbox.vue'
import ItemListRow from '../ItemListRow/ItemListRow.vue'
import { Spinner } from '../Spinner'
import OptionIcon from '../shared/selection/OptionIcon.vue'
import type { MultiSelectItemSlotProps, MultiSelectSize } from './types'
import { createItemSlotRender } from '../shared/selection/createItemSlotRender'
import { useEmptyValueMapping } from '../shared/selection/useEmptyValueMapping'
import {
  EMPTY_VALUE_PREFIX,
  isCustomOption,
  isSelectableOption,
  itemClasses,
  itemRootSizeClasses,
  toCustomValue,
  toItemListSize,
} from './utils'
import type {
  NormalizedCustomOption,
  NormalizedGroup,
  NormalizedItem,
  NormalizedOption,
} from './utils'

type SlotFns = Record<string, ((props?: any) => any) | undefined>

const props = defineProps<{
  groups: NormalizedGroup[]
  size: MultiSelectSize
  query: string
  selectedValues: Array<string | number>
  loading: boolean
  hideSearch: boolean
  emptyText: string
  showEmpty: boolean
  /** Parent's `useSlots()` result — forwarded so nested templates can dispatch. */
  slotFns: SlotFns
  /** All selectable options across groups; drives value ↔ internal-id mapping. */
  allOptions: NormalizedOption[]
}>()

const emit = defineEmits<{
  selectCustom: [item: NormalizedCustomOption, event: Event]
}>()

const ItemSlotRender = createItemSlotRender('MultiSelectItemSlotRender')

function isItemSelected(item: NormalizedItem) {
  return isSelectableOption(item) && props.selectedValues.includes(item.value)
}

function getItemSlotProps(item: NormalizedItem): MultiSelectItemSlotProps {
  return {
    item,
    query: props.query,
    selected: isItemSelected(item),
  }
}

function getDynamicItemSlotName(item: NormalizedItem) {
  return item.slot ? `item-${item.slot}` : undefined
}

function shouldUseDynamicItemSlot(item: NormalizedItem) {
  const slotName = getDynamicItemSlotName(item)
  return Boolean(slotName && props.slotFns[slotName])
}

function getGroupKey(group: NormalizedGroup, index: number) {
  return group.key ?? `${group.group || 'group'}-${index}`
}

const { toInternal: getInternalValue } = useEmptyValueMapping(
  () => props.allOptions,
  EMPTY_VALUE_PREFIX,
)

function getItemKey(item: NormalizedItem) {
  return isSelectableOption(item) ? item.value : toCustomValue(item)
}

function getComboboxItemValue(item: NormalizedItem) {
  return isSelectableOption(item) ? getInternalValue(item) : toCustomValue(item)
}

function getItemState(item: NormalizedItem) {
  if (!isSelectableOption(item)) return undefined
  return isItemSelected(item) ? 'checked' : 'unchecked'
}

function getItemTextValue(item: NormalizedItem) {
  return isSelectableOption(item)
    ? `${item.label} ${item.value}`.trim()
    : item.label
}

function handleSelect(item: NormalizedItem, event: Event) {
  if (isCustomOption(item)) emit('selectCustom', item, event)
}
</script>

<template>
  <ComboboxViewport class="flex max-h-60 flex-col overflow-auto p-1">
    <div
      v-if="loading && hideSearch"
      data-slot="loading"
      class="flex items-center gap-2 px-2 py-1.5 text-base text-ink-gray-5"
    >
      <Spinner class="size-4" />
      <span>Loading...</span>
    </div>

    <template v-else>
      <div
        v-if="showEmpty"
        data-slot="empty"
        class="px-2 py-1.5 text-base text-ink-gray-5"
      >
        <component
          :is="ItemSlotRender"
          v-if="slotFns.empty"
          :render="slotFns.empty"
          :slot-props="{ query }"
        />
        <template v-else>{{ emptyText }}</template>
      </div>

      <template v-else>
        <template
          v-for="(group, groupIndex) in groups"
          :key="getGroupKey(group, groupIndex)"
        >
          <ComboboxGroup data-slot="group" class="flex flex-col">
            <ComboboxLabel
              v-if="group.group && !group.hideLabel"
              data-slot="group-label"
              class="flex h-7 items-center px-2 text-sm-medium leading-tighter text-ink-gray-4"
            >
              <component
                :is="ItemSlotRender"
                v-if="slotFns['group-label']"
                :render="slotFns['group-label']"
                :slot-props="{ group }"
              />
              <template v-else>{{ group.group }}</template>
            </ComboboxLabel>

            <ComboboxItem
              v-for="item in group.options"
              :key="getItemKey(item)"
              :value="getComboboxItemValue(item)"
              :disabled="item.disabled"
              :text-value="getItemTextValue(item)"
              data-slot="item"
              :data-size="size"
              :data-state="getItemState(item)"
              :class="[itemClasses, itemRootSizeClasses(size)]"
              @select="handleSelect(item, $event)"
            >
              <!--
                Full-row takeover precedence:
                  1. item.slot matches a `#item-<slot>` template slot →
                     default row shell with the named slot filling the
                     label region (handled below). Per-item slot dispatch
                     is intentionally more specific than the generic
                     `#item` fallback.
                  2. global `#item` template slot
                  3. item.slots.item
                  4. default row shell
              -->
              <component
                :is="ItemSlotRender"
                v-if="slotFns.item && !shouldUseDynamicItemSlot(item)"
                :render="slotFns.item"
                :slot-props="getItemSlotProps(item)"
              />

              <component
                :is="ItemSlotRender"
                v-else-if="item.resolvedSlots.item"
                :render="item.resolvedSlots.item"
                :slot-props="getItemSlotProps(item)"
              />

              <ItemListRow
                v-else
                :size="toItemListSize(size)"
                :selected="isItemSelected(item)"
                :disabled="item.disabled"
              >
                <template #prefix>
                  <span class="flex items-center gap-2">
                    <Checkbox
                      v-if="isSelectableOption(item)"
                      :model-value="isItemSelected(item)"
                      :disabled="item.disabled"
                      size="sm"
                      tabindex="-1"
                      aria-hidden="true"
                      class="pointer-events-none"
                    />
                    <component
                      :is="ItemSlotRender"
                      v-if="slotFns['item-prefix']"
                      :render="slotFns['item-prefix']"
                      :slot-props="getItemSlotProps(item)"
                    />
                    <component
                      :is="ItemSlotRender"
                      v-else-if="item.resolvedSlots.prefix"
                      :render="item.resolvedSlots.prefix"
                      :slot-props="getItemSlotProps(item)"
                    />
                    <OptionIcon v-else-if="item.icon" :icon="item.icon" />
                  </span>
                </template>

                <template #label>
                  <component
                    :is="ItemSlotRender"
                    v-if="shouldUseDynamicItemSlot(item)"
                    :render="slotFns[getDynamicItemSlotName(item)!]!"
                    :slot-props="getItemSlotProps(item)"
                  />

                  <component
                    :is="ItemSlotRender"
                    v-else-if="slotFns['item-label']"
                    :render="slotFns['item-label']"
                    :slot-props="getItemSlotProps(item)"
                  />

                  <component
                    :is="ItemSlotRender"
                    v-else-if="item.resolvedSlots.label"
                    :render="item.resolvedSlots.label"
                    :slot-props="getItemSlotProps(item)"
                  />

                  <div v-else class="min-w-0">
                    <div class="truncate">{{ item.label }}</div>
                    <div
                      v-if="item.description"
                      class="truncate text-p-sm text-ink-gray-5"
                    >
                      {{ item.description }}
                    </div>
                  </div>
                </template>

                <template #suffix>
                  <component
                    :is="ItemSlotRender"
                    v-if="slotFns['item-suffix']"
                    :render="slotFns['item-suffix']"
                    :slot-props="getItemSlotProps(item)"
                  />
                  <component
                    :is="ItemSlotRender"
                    v-else-if="item.resolvedSlots.suffix"
                    :render="item.resolvedSlots.suffix"
                    :slot-props="getItemSlotProps(item)"
                  />
                </template>
              </ItemListRow>
            </ComboboxItem>
          </ComboboxGroup>
        </template>
      </template>
    </template>
  </ComboboxViewport>
</template>

<style scoped>
/*
 * The outer item row paints its own bg via data-[highlighted]. Clear
 * ItemListRow's own bg, so a checked row is not filled: the checkbox shows
 * the state. Text emphasis on selected stays.
 */
[data-slot='item'] [data-slot='item-list-row'] {
  background-color: transparent;
}
</style>
