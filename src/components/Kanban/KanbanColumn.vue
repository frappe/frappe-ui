<template>
  <section
    ref="el"
    data-slot="kanban-column"
    :aria-label="label"
    class="flex min-h-0 min-w-[13rem] max-w-[20rem] flex-1 basis-0 flex-col rounded-6 bg-surface-gray-1 dark:border dark:bg-transparent max-sm:min-w-0 max-sm:max-w-none max-sm:shrink-0 max-sm:basis-[85%] max-sm:snap-center"
  >
    <slot name="header" :column="props" :items="items">
      <header
        data-slot="kanban-column-header"
        class="flex h-10 shrink-0 items-center gap-2 px-3"
      >
        <Icon
          v-if="icon"
          :icon="icon"
          class="size-4 shrink-0 text-ink-gray-6"
        />
        <span
          v-else
          class="size-2 shrink-0 rounded-full"
          :class="dotClasses[color ?? 'gray']"
          aria-hidden="true"
        />
        <span class="truncate text-base-medium text-ink-gray-8">
          {{ label }}
        </span>
        <span
          v-if="!ctx.loading()"
          data-slot="kanban-column-count"
          class="shrink-0 text-base tabular-nums text-ink-gray-5"
        >
          {{ items.length }}
        </span>
      </header>
    </slot>

    <ScrollArea class="min-h-0 flex-1">
      <div class="px-2 pb-2" :class="{ 'pt-2': $slots.header }">
        <slot><KanbanCards /></slot>
      </div>
    </ScrollArea>

    <div
      v-if="$slots.footer"
      data-slot="kanban-column-footer"
      class="shrink-0 px-2 pb-2"
    >
      <slot name="footer" :column="props" :items="items" />
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  shallowReactive,
  useTemplateRef,
} from 'vue'
import { Icon } from '../Icon'
import { ScrollArea } from '../ScrollArea'
import KanbanCards from './KanbanCards.vue'
import {
  provideKanbanColumn,
  useKanbanContext,
  type KanbanColumnEntry,
} from './kanban-context'
import type { KanbanColumnProps, KanbanColumnSlotProps } from './types'

const props = defineProps<KanbanColumnProps>()

defineSlots<{
  /** Replaces the header: the dot or icon, the label and the count */
  header?: (props: KanbanColumnSlotProps) => unknown
  /** The column's content. Defaults to `KanbanCards`, which shows its cards. */
  default?: () => unknown
  /** Below the cards, such as an add button */
  footer?: (props: KanbanColumnSlotProps) => unknown
}>()

const ctx = useKanbanContext()
const el = useTemplateRef<HTMLElement>('el')

const entry: KanbanColumnEntry = shallowReactive({ props, el: null })
provideKanbanColumn(entry)
onBeforeUnmount(ctx.registerColumn(entry))
onMounted(() => (entry.el = el.value))

const items = computed(() => ctx.itemsIn(props.value))

const dotClasses: Record<NonNullable<KanbanColumnProps['color']>, string> = {
  gray: 'bg-surface-gray-5',
  blue: 'bg-surface-blue-7',
  green: 'bg-surface-green-7',
  amber: 'bg-surface-amber-7',
  red: 'bg-surface-red-7',
  violet: 'bg-surface-violet-7',
}
</script>
