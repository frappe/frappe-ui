<template>
  <CalendarEventPopover
    v-model:open="isPopoverOpen"
    side="inline-start"
    :calendar-event="calendarEvent"
    :date="date"
    @open="registerDeleteShortcut"
    @close="unregisterDeleteShortcut"
    @edit="handleEventEdit"
    @delete="handleEventDelete"
  >
    <div
      v-bind="$attrs"
      class="event flex cursor-pointer select-none rounded-4 transition-all duration-75 overflow-hidden"
      :class="{
        'h-5 gap-1 px-1 py-0.5': dense,
        'h-7 gap-1.5 px-1.5 py-1': !dense,
        active: activeEvent == (props.event?.id || props.event?.name),
        hovered: isHovered,
        'rounded-s-none': bar && !bar.isStart,
        'rounded-e-none': bar && !bar.isEnd,
        'event-draft': !!props.event.isDraft,
        'event-declined': !props.event.isDraft && !!props.event.isDeclined,
        'event-unanswered':
          !props.event.isDraft &&
          !props.event.isDeclined &&
          !!props.event.isUnanswered,
      }"
      :style="eventBgStyle"
      @mouseenter="handleEventMouseEnter"
      @mouseleave="handleEventMouseLeave"
      @click.stop="
        handleEventClick(
          $event,
          () => (isPopoverOpen = !isPopoverOpen),
          isPopoverOpen,
        )
      "
      @dblclick.prevent="handleEventEdit($event)"
    >
      <div
        class="relative flex h-full min-w-0 items-center gap-1 overflow-hidden"
      >
        <!-- Not in a dense cell: a phone's is 41px inside its padding, and
             the icon and its gap took half of it. The calendar's colour says
             what the icon would, a leave or a holiday. -->
        <div
          v-if="config.showIcon && eventIcon && !dense"
          class="event-subtitle flex shrink-0"
        >
          <component :is="eventIcon" class="h-4 w-4" />
        </div>
        <!-- Dense, the title is a size down and runs to the pill's edge,
             where it fades out rather than stopping at an ellipsis: in a
             phone's cell the ellipsis cost one of the four letters there was
             room for. The title spans the pill, so the fade is at the pill's
             edge and a short title, which ends before it, keeps every
             letter. -->
        <p
          class="event-title min-w-0"
          :class="[
            dense
              ? 'event-fade flex-1 overflow-hidden whitespace-nowrap text-2xs-medium leading-4'
              : 'truncate text-sm-medium leading-5',
            {
              italic: !props.event.title,
              'line-through': props.event.isDeclined,
            },
          ]"
        >
          {{ props.event.title || '[No title]' }}
        </p>
      </div>
    </div>
    <template #event-popover-content="slotProps">
      <slot name="event-popover-content" v-bind="slotProps" />
    </template>
  </CalendarEventPopover>

  <NewEventModal v-model="showEventModal" :event="updatedEvent" />
</template>

<script setup lang="ts">
import './style.css'

import CalendarEventPopover from './CalendarEventPopover.vue'
import NewEventModal from './NewEventModal.vue'
import { useEventBase } from './useEventBase'
import { computed, ref, watch } from 'vue'
import type { CalendarEvent, CalendarRowBar } from './types'

const isPopoverOpen = ref(false)

const props = defineProps<{
  event: CalendarEvent
  date: Date
  /**
   * The bar this pill draws in a week row. A side the event runs past is
   * squared off, so a stay that began last week reads as continuing.
   */
  bar?: CalendarRowBar
  /**
   * Drawn for a cell a seventh of a phone's width: a size down and a couple of
   * pixels off every side, which is two more events in the same cell.
   *
   * Either way the pill is exactly as tall as the lane it is laid in — 28px, or
   * 20 dense — rather than as tall as what is in it. A month cell is a stack of
   * rows and they have to be one rhythm; a floor let a pill grow past its lane
   * the moment its padding and line came to more.
   */
  dense?: boolean
  /** Picked up and being moved: its popover closes, as the week view's does. */
  dragging?: boolean
}>()

defineOptions({ inheritAttrs: false })

const {
  activeEvent,
  isHovered,
  handleEventMouseEnter,
  handleEventMouseLeave,
  config,
  calendarEvent,
  updatedEvent,
  eventIcons,
  showEventModal,
  eventBgStyle,
  handleEventClick,
  handleEventEdit,
  handleEventDelete,
  registerDeleteShortcut,
  unregisterDeleteShortcut,
} = useEventBase(props)

watch(
  () => props.dragging,
  (dragging) => dragging && (isPopoverOpen.value = false),
)

const eventIcon = computed(() =>
  props.event.type ? eventIcons[props.event.type] : null,
)
</script>
