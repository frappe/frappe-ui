<template>
  <section
    data-slot="kanban-column"
    :aria-label="column.label"
    class="flex min-h-0 min-w-[13rem] max-w-[20rem] flex-1 basis-0 flex-col rounded-6 bg-surface-gray-1 dark:border dark:bg-transparent max-sm:min-w-0 max-sm:max-w-none max-sm:shrink-0 max-sm:basis-[85%] max-sm:snap-center"
  >
    <slot name="column-header" :column="column" :items="items">
      <header
        data-slot="kanban-column-header"
        class="flex h-10 shrink-0 items-center gap-2 px-3"
      >
        <Icon
          v-if="column.icon"
          :icon="column.icon"
          class="size-4 shrink-0 text-ink-gray-6"
        />
        <span
          v-else
          class="size-2 shrink-0 rounded-full"
          :class="dotClasses[column.color ?? 'gray']"
          aria-hidden="true"
        />
        <span class="truncate text-base-medium text-ink-gray-8">
          {{ column.label }}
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
      <div class="px-2 pb-2" :class="{ 'pt-2': $slots['column-header'] }">
        <div
          v-if="ctx.loading()"
          class="flex flex-col gap-2"
          data-slot="kanban-loading"
        >
          <Skeleton v-for="n in 3" :key="n" class="h-[4.5rem] rounded-6" />
        </div>
        <template v-else>
          <div
            role="list"
            :aria-label="column.label"
            class="flex flex-col gap-2"
          >
            <div
              v-for="(item, index) in items"
              :key="ctx.drag.keyOf(item)"
              role="listitem"
              data-slot="kanban-card"
              :data-key="ctx.drag.keyOf(item)"
              :data-dragging="isHeld(item) ? '' : undefined"
              :data-state="isHeld(item) ? ctx.drag.state.mode : undefined"
              tabindex="0"
              :aria-describedby="
                ctx.disabled() ? undefined : ctx.instructionsId
              "
              :class="cardClasses(item)"
              :style="isPlaceholder(item) ? placeholderStyle : undefined"
              @pointerdown="ctx.onPointerDown($event, item)"
              @keydown="ctx.onCardKeydown($event, item)"
              @click="ctx.onCardClick($event, item)"
              @dragstart.prevent
              @contextmenu="ctx.drag.state.item && $event.preventDefault()"
            >
              <template v-if="!isPlaceholder(item)">
                <slot name="card" :item="item" :column="column" :index="index">
                  <KanbanCardBody :item="item" :item-key="itemKey" />
                </slot>
              </template>
            </div>
          </div>
          <div v-if="!items.length" data-slot="kanban-empty">
            <slot name="empty" :column="column">
              <p class="px-1 py-2 text-base text-ink-gray-4">No items</p>
            </slot>
          </div>
        </template>
      </div>
    </ScrollArea>

    <div
      v-if="$slots['column-footer']"
      data-slot="kanban-column-footer"
      class="shrink-0 px-2 pb-2"
    >
      <slot name="column-footer" :column="column" :items="items" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { Icon } from '../Icon'
import { ScrollArea } from '../ScrollArea'
import { Skeleton } from '../Skeleton'
import KanbanCardBody from './KanbanCardBody.vue'
import { KanbanContextKey } from './context'
import type { KanbanColumn, KanbanItem, KanbanSlots } from './types'

defineProps<{
  column: KanbanColumn
  /** The items shown in this column, with a held card where it now sits. */
  items: KanbanItem[]
  itemKey: string
}>()

defineSlots<KanbanSlots>()

const ctx = inject(KanbanContextKey)!

const dotClasses: Record<NonNullable<KanbanColumn['color']>, string> = {
  gray: 'bg-surface-gray-5',
  blue: 'bg-surface-blue-7',
  green: 'bg-surface-green-7',
  amber: 'bg-surface-amber-7',
  red: 'bg-surface-red-7',
  violet: 'bg-surface-violet-7',
}

const placeholderStyle = computed(() => ({
  height: `${ctx.lifted.height}px`,
}))

const isHeld = (item: KanbanItem) =>
  ctx.drag.dragKey.value !== null &&
  ctx.drag.keyOf(item) === ctx.drag.dragKey.value

// A card lifted by a pointer leaves a dashed slot; the copy under the pointer
// carries its content.
const isPlaceholder = (item: KanbanItem) =>
  isHeld(item) && ctx.drag.state.mode === 'pointer'

function cardClasses(item: KanbanItem) {
  if (isPlaceholder(item))
    return 'shrink-0 rounded-6 border-2 border-dashed border-outline-gray-2 bg-surface-gray-2'
  return [
    'shrink-0 rounded-6 border bg-surface-elevation-1 p-3 text-start [-webkit-touch-callout:none] outline-none transition-[border-color,box-shadow] hover:border-outline-gray-2 focus-visible:focus-ring',
    isHeld(item) && 'border-outline-gray-3 shadow-lg',
    ctx.disabled() ? 'cursor-pointer' : 'cursor-grab',
  ]
}
</script>
