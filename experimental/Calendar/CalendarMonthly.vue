<template>
  <div
    class="flex min-h-0 flex-1 flex-col"
    :class="{ 'cursor-grabbing select-none': draggingId != null }"
  >
    <!-- Day List. Nothing marks a weekend: it was a wash down its cells, which
         is where the events are — an event's fill is a step of its colour barely
         above white, and on gray it had almost nothing left to be read by. Moved
         to the day's name it read as a day switched off rather than as a
         Saturday, and a grid whose columns are named does not have to say which
         two of them are the weekend twice. -->
    <div class="grid w-full grid-cols-7">
      <!-- A size down where the columns are: seven names across a phone is the
           widest thing in the grid, and the dates under them are 12px. -->
      <span
        v-for="day in dayNames"
        class="inline-flex items-center justify-center text-ink-gray-7 h-8"
        :class="isNarrow ? 'text-sm' : 'text-base'"
        data-day-name
      >
        {{ day }}
      </span>
    </div>

    <!--
      The strip. One row per week of the month, each at least as tall as its
      busiest day needs: a stay across several days is a bar in a lane at the
      top of the row, single-day events flow beneath it in their cells. Rows
      share whatever height is left over, and the strip scrolls once they
      outgrow it.
    -->
    <!-- Bordered, the box's corner goes with it — `overflow-y-auto` clips to the
         radius, so a rounded box with no border of its own cuts the ends off the
         rules its own rows draw. Unbordered it keeps the top one: that rule is
         what divides the weekday names from the first week under them, and
         without it the dates ran straight on from their own headings. -->
    <div
      ref="scroller"
      class="relative min-h-0 flex-1 overflow-y-auto border-outline-gray-1"
      :class="config.noBorder ? 'border-t-[1px]' : 'rounded-6 border-[1px]'"
    >
      <div class="flex min-h-full flex-col">
        <div
          v-for="row in laidOut"
          :key="row.key"
          class="relative grid flex-1 basis-0 grid-cols-7 border-b border-outline-gray-1 last:border-b-0"
          :data-strip-date="row.key"
          data-week-row
        >
          <div
            v-for="(date, col) in row.week"
            :key="parseDate(date)"
            class="flex min-w-0 flex-col border-outline-gray-1"
            :class="col > 0 && 'border-s'"
            @click="calendarActions.handleCellClick($event, date)"
          >
            <!-- Every number sits in the same 24px disc, filled only on today
                 and under the pointer on any other day: a number is the way
                 into its day, and a bubble that appears where the pointer is
                 says so before the click does — the same disc today wears,
                 so the hover reads as "this could be the marked one" rather
                 than as a button that happened to be round. One box for all of
                 them keeps the digits in one column whether or not a day is
                 today; the box gets a 3px inset in place of the 8px a bare
                 number took, which is what puts its digits where the bare
                 ones were. A first-of-the-month label is wider than a disc,
                 so the box is a floor, not a size, and that one is a pill.

                 The days the strip borrows from the months either side take a
                 lighter ink, so the month's own run of dates is the one the eye
                 follows. Only the number: their events keep their colour, as
                 they are as much on as any others.

                 Centred where the cell is narrow, so a date sits under the
                 weekday letter that names its column; a seventh of a phone's
                 width has no margin to hang a number off. Wider, the number
                 keeps to the end, where a month grid has always put it. -->
            <div
              class="flex shrink-0 items-center px-[3px] text-xs"
              :class="isNarrow ? 'justify-center' : 'justify-end'"
              :style="{ height: `${HEADER_HEIGHT}px` }"
            >
              <button
                class="flex h-6 min-w-6 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-1.5"
                data-day-number
                :class="
                  isToday(date)
                    ? 'bg-surface-gray-10 text-ink-gray-2 hover:bg-surface-gray-9'
                    : [
                        isInMonth(date) ? 'text-ink-gray-8' : 'text-ink-gray-5',
                        'hover:bg-surface-gray-2',
                      ]
                "
                @click.stop="openDay(date)"
              >
                {{ dayLabel(date) }}
              </button>
            </div>

            <!-- Room for the lanes of bars laid over this column — the ones
                 the row is drawing, which in a full week is not all of them. -->
            <div
              v-if="row.cells[col]!.lanes"
              class="shrink-0"
              :style="{ height: `${row.cells[col]!.lanes * lanePitch}px` }"
            />

            <!-- One line a title, cut where the cell ends. A grid cell is a
                 seventh of the width and holds however many events the day has,
                 so a title on two lines spends another event's row to finish a
                 name the first line had mostly said — and at a phone's 50px it
                 came out as two lines of four letters and an ellipsis. The stack
                 is where a title has room to wrap, and that is where `wrap` is
                 still passed. -->
            <div
              v-if="row.cells[col]!.shown.length || row.cells[col]!.hidden"
              class="flex flex-col pb-1.5"
              :class="isNarrow ? 'gap-0.5' : 'gap-1'"
              :style="{ paddingInline: `${cellInset}px` }"
            >
              <CalendarMonthEvent
                v-for="event in row.cells[col]!.shown"
                :key="event.id"
                :event="event"
                :date="date"
                :dense="isNarrow"
                :class="!draggingId && 'cursor-pointer'"
                :dragging="draggingId === event.id"
                @pointerdown="onPointerDown($event, event, row.week)"
              >
                <template #event-popover-content="slotProps">
                  <slot name="event-popover-content" v-bind="slotProps" />
                </template>
              </CalendarMonthEvent>
              <!-- What the cell could not hold, and the way to it: the day view,
                   where the whole of it fits. The all-day rows' own button —
                   outlined where the events are filled, and dashed for the thing
                   standing in for what is not drawn.

                   The count alone, without the "more" those rows can afford: a
                   column this narrow truncated the word to an ellipsis, and "+5"
                   beside four events says what the sentence was going to.

                   Its height is a lane's, from the same value the bars and the
                   pills are drawn at, so the rows of a cell are one rhythm down
                   to the last of them. Centred, as the date above it is: a count
                   is not a name, so there is no first letter for the eye to line
                   up on. -->
              <Button
                v-if="row.cells[col]!.hidden"
                variant="outline"
                :label="`+${row.cells[col]!.hidden}`"
                class="w-full cursor-pointer border-dashed !justify-center !rounded-4 !text-xs !text-ink-gray-6"
                :style="{ height: `${laneHeight}px` }"
                @click.stop="openDay(date)"
              />
            </div>
          </div>

          <!-- The bars laid across the row, drawn by the cells' own component and
               at the cells' own density: a bar and a pill are the same event
               written two ways, and the two came out a size apart. -->
          <CalendarMonthEvent
            v-for="bar in row.shownBars"
            :key="bar.event.id"
            :event="bar.event"
            :date="row.week[bar.startCol]!"
            :bar="bar"
            :dense="isNarrow"
            class="absolute"
            :class="!draggingId && 'cursor-pointer'"
            :style="barStyle(bar)"
            :dragging="draggingId === bar.event.id"
            @pointerdown="onPointerDown($event, bar.event, row.week)"
          >
            <template #event-popover-content="slotProps">
              <slot name="event-popover-content" v-bind="slotProps" />
            </template>
          </CalendarMonthEvent>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref } from 'vue'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { daysList, parseDate } from './calendarUtils'
import {
  COLUMN_INSET,
  COLUMN_RULE,
  barsInColumn,
  dayEvents,
  daysBetween,
  isSpan,
  layoutRow,
  shiftEventDays,
  weekLaneHeight,
  weekLanePitch,
} from './eventSpan'
import { shortMonth, stripWeeks } from './monthStrip'
import { useNow } from './composables/useNow'
import { useStripScroll } from './composables/useStripScroll'
import CalendarMonthEvent from './CalendarMonthEvent.vue'
import { Button } from '#components/Button/index.ts'
import { documentDir } from '#utils/document.ts'
import {
  CALENDAR_ACTIONS_KEY,
  type CalendarConfig,
  type CalendarEvent,
  type CalendarRowBar,
} from './types'

const props = defineProps<{
  events: CalendarEvent[]
  currentMonth: number
  currentYear: number
  /** The day navigation last landed on; the strip scrolls to its row. */
  currentDate?: Date
  /** Set by Today and the month picker; scrolls there even if it is the same day. */
  jumpDate?: Date
  config: CalendarConfig
}>()

/**
 * The date-number strip at the top of every cell — a lane's height, like every
 * other row a cell stacks, so a date and the events under it keep one rhythm.
 * It also sets where the bars laid across the row begin.
 */
const HEADER_HEIGHT = 28

/**
 * Whether a cell is narrow enough to need the denser treatment: a phone's
 * seventh of the width, where a month is still a grid but a tight one.
 */
const isNarrow = useBreakpoints(breakpointsTailwind).smaller('sm')
const dayNames = daysList.map(
  (_, i) => daysList[(i + props.config.weekStart) % 7],
)

/**
 * A bar's height, and the pitch of the lanes it is laid in: the week's own, at
 * either size, since a bar and a single day's pill are the same thing said two
 * ways and a month cell stacks both under one date. 28px and 4 between where
 * the cell has the room the desktop gives it; 20 and 2 where a cell holds three
 * rows and a count.
 */
const laneHeight = computed(() => weekLaneHeight(isNarrow.value))
const lanePitch = computed(() => weekLanePitch(isNarrow.value))

/**
 * How far inside its cell an event is drawn, in pixels — the stacked pills and
 * the bars laid across the row alike, so the two read off one start edge.
 *
 * Four where the cell has the room the desktop gives it, and the 2px the grid's
 * other views inset by where it has not: a phone's cell is 50px wide, and 4
 * either side of a pill in it is a sixth of the column spent on air.
 */
const CELL_INSET = 4

const cellInset = computed(() => (isNarrow.value ? COLUMN_INSET : CELL_INSET))

/**
 * The fewest rows a cell will draw, however little room it has. Below three,
 * a day with anything on it is mostly a count of what it is not showing.
 *
 * Rows, not events: the count is one of them, so a full cell at the floor shows
 * two events and says how many more. Three events and a count needs 130px a week
 * row — 780px of grid for six of them — which a phone does not have, and a month
 * that scrolls to be read is not a month at a glance.
 */
const MIN_CELL_ROWS = 3

/** The cell's own padding under its last row — `pb-1.5`. */
const CELL_PAD = 6

/**
 * A week row's height, measured rather than assumed.
 *
 * How much a cell holds is a question about the window, not a number to choose
 * in advance: a phone in portrait fits three events under the date, the same
 * phone turned over fits one, and a short desktop window is somewhere between.
 *
 * The strip over the number of weeks in it: a row's share, which is a row's
 * height, since `flex-1 basis-0` gives every week the same share whatever is in
 * it and nothing a cell draws now comes to more than that. (`flex-auto` gave
 * each row its content *plus* a share of what was left, so a busy week was
 * taller than a quiet one and this figure was neither.)
 *
 * The strip and not a row of it, though a row is what the question is about: a
 * row can be grown by its content and cannot then shrink back below it, so a
 * capacity read off one is a capacity reading its own last answer. The same
 * month in the same window came out with a different number of events shown on
 * a reload than on a switch from another view, having arrived at it from a
 * different height. The scroller has no such memory: it is as tall as the
 * window leaves it.
 */
const rowHeight = ref(0)

let stripObserver: ResizeObserver | null = null

onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !scroller.value) return
  stripObserver = new ResizeObserver(([entry]) => {
    rowHeight.value =
      (entry?.contentRect.height ?? 0) / Math.max(rows.value.length, 1)
  })
  stripObserver.observe(scroller.value)
})

onUnmounted(() => stripObserver?.disconnect())

/**
 * How many rows a cell can draw under its date — bars, events and the count
 * alike, since they are all a lane tall.
 *
 * Never fewer than `MIN_CELL_ROWS`, and otherwise whatever the window gives it.
 */
const cellCapacity = computed(() => {
  const room = rowHeight.value - HEADER_HEIGHT - CELL_PAD
  // n rows are n heights and the n-1 gaps between them, so the room is asked
  // about with one gap added back: dividing by the pitch alone charged a gap
  // under the last row, and a cell with exactly four rows' worth of space was
  // told it had three, leaving most of a row empty beneath them.
  const gap = lanePitch.value - laneHeight.value
  return Math.max(Math.floor((room + gap) / lanePitch.value), MIN_CELL_ROWS)
})

/**
 * What a cell shows, and how many it does not.
 *
 * The bars laid across the row count against the room: they are drawn over the
 * top of the cell, so a day under two of them holds two fewer of its own. And
 * the count itself takes a row, so a cell one event over its capacity hides two
 * — the last event, and the one whose place the count took. A bar the row is not
 * drawing is one of them too: it is over this day, and this day is not showing
 * it.
 */
const cellEvents = (row: StripRow, col: number, laneLimit: number) => {
  const days = row.days[col] ?? []
  const lanes = Math.min(row.lanes[col] ?? 0, laneLimit)
  if (!isNarrow.value) return { shown: days, hidden: 0, lanes }

  const hiddenBars = barsInColumn(row.bars, col).filter(
    (bar) => bar.lane >= laneLimit,
  ).length
  const room = Math.max(cellCapacity.value - lanes, 0)
  if (!hiddenBars && days.length <= room)
    return { shown: days, hidden: 0, lanes }

  const shown = Math.max(room - 1, 0)
  return {
    shown: days.slice(0, shown),
    hidden: days.length - shown + hiddenBars,
    lanes,
  }
}

/**
 * The rows, told how much of themselves to draw.
 *
 * A cell is a stack of rows — bars first, then the day's own events, then the
 * count — and the whole stack has to fit in `cellCapacity`, bars included. Left
 * out of the reckoning, they were what pushed a week past its share: the last
 * column stood under three lanes and still drew a count beneath them, so its
 * cell ran a row longer than the six beside it, the row stretched to hold it,
 * and those six — capped at a capacity measured before the stretch — left the
 * extra row empty.
 *
 * So a bar can be dropped, and the count is what says so. It goes from the row
 * rather than from a cell, since a bar is one thing drawn across several days
 * and cannot be shown in one of them and not the next. The row keeps as many
 * lanes as it can while every column still has somewhere to put its count:
 * a quiet week draws all its bars, a full one trades its last lane for the
 * seven counts that stand in for it.
 */
const laidOut = computed(() =>
  rows.value.map((row) => {
    const maxLanes = row.lanes.length ? Math.max(...row.lanes) : 0

    const fits = (limit: number) =>
      row.week.every((_, col) => {
        const lanes = Math.min(row.lanes[col] ?? 0, limit)
        const dropped = (row.lanes[col] ?? 0) > limit
        const needsRow = dropped || !!row.days[col]?.length
        return lanes + (needsRow ? 1 : 0) <= cellCapacity.value
      })

    let laneLimit = maxLanes
    if (isNarrow.value) while (laneLimit > 0 && !fits(laneLimit)) laneLimit--

    return {
      ...row,
      shownBars: row.bars.filter((bar) => bar.lane < laneLimit),
      cells: row.week.map((_, col) => cellEvents(row, col, laneLimit)),
    }
  }),
)

// Seven columns do not survive a phone's width; the days stack instead.

interface StripRow {
  key: string
  week: Date[]
  /** Multi-day events, packed into lanes across the row. */
  bars: CalendarRowBar[]
  /** Single-day events per column. */
  days: CalendarEvent[][]
  /** Lanes of bars each column has to leave room for. */
  lanes: number[]
}

const rows = computed<StripRow[]>(() => {
  const events = shownEvents.value
  const spans = events.filter(isSpan)
  return stripWeeks(
    props.currentMonth,
    props.currentYear,
    props.config.weekStart,
  ).map((week) => {
    const { bars } = layoutRow(spans, week)
    return {
      key: parseDate(week[0]!),
      week,
      bars,
      days: week.map((date) => dayEvents(events, date)),
      lanes: week.map((_, col) => {
        const inColumn = barsInColumn(bars, col)
        return inColumn.length
          ? Math.max(...inColumn.map((bar) => bar.lane)) + 1
          : 0
      }),
    }
  })
})

function barStyle(bar: CalendarRowBar) {
  const span = bar.endCol - bar.startCol + 1
  return {
    // The rule's own pixel comes off the end as well: a bar is laid against
    // the boundary the cell's border sits on, where the stacked pills above it
    // are inside the content box and clear of it — see `COLUMN_RULE`.
    insetInlineStart: `calc(${(bar.startCol / 7) * 100}% + ${cellInset.value}px)`,
    width: `calc(${(span / 7) * 100}% - ${cellInset.value * 2 + COLUMN_RULE}px)`,
    top: `${HEADER_HEIGHT + bar.lane * lanePitch.value}px`,
    height: `${laneHeight.value}px`,
  }
}

const now = useNow()

function isToday(date: Date) {
  return parseDate(date) === parseDate(now.value)
}

function isInMonth(date: Date) {
  return (
    date.getMonth() === props.currentMonth &&
    date.getFullYear() === props.currentYear
  )
}

/**
 * The first of a month says which month, since the strip runs across them —
 * day first, as the event card writes a date ("Tue, 1 Dec").
 */
function dayLabel(date: Date) {
  if (date.getDate() === 1 && !isToday(date)) {
    return `1 ${shortMonth(date)}`
  }
  return date.getDate()
}

const calendarActions = inject(CALENDAR_ACTIONS_KEY)

if (!calendarActions) {
  throw new Error('CalendarMonthly must be rendered inside Calendar.')
}

function openDay(date: Date) {
  calendarActions!.setCalendarDate(date)
  calendarActions!.updateActiveView('Day', date)
}

const scroller = ref<HTMLElement | null>(null)

useStripScroll(scroller, {
  target: () => props.currentDate,
  jump: () => props.jumpDate,
})

/** The day under a pointer, from its position across a week row. */
function dateAtPointer(row: HTMLElement, clientX: number, week: Date[]) {
  const rect = row.getBoundingClientRect()
  const fromStart =
    documentDir() === 'rtl' ? rect.right - clientX : clientX - rect.left
  const col = Math.floor((fromStart / rect.width) * 7)
  return parseDate(week[Math.max(0, Math.min(6, col))]!)
}

/**
 * Moving an event, the way the week view moves one: the event leaves its day
 * and is drawn where it would land, snapped to the cell under the pointer, and
 * nothing stays behind. The week view slides its card there; a month cell is a
 * stack rather than a grid of hours, so here the grid is laid out again with
 * the event already moved, and a stay re-flows across the rows as it would
 * once dropped.
 *
 * A drop moves the event by the days dragged from the day it was picked up on,
 * not to wherever its start lands — grabbing the third day of a stay and moving
 * it one cell on moves the stay one day, not three. A stay across several weeks
 * is a bar per row, so the drag is keyed on the event rather than on the piece
 * that was grabbed.
 */
const draggingId = ref<CalendarEvent['id'] | null>(null)
const dragShift = ref(0)
let stopDrag: (() => void) | null = null

onUnmounted(() => stopDrag?.())

const shownEvents = computed(() => {
  if (!draggingId.value || !dragShift.value) return props.events
  return props.events.map((event) =>
    event.id === draggingId.value
      ? shiftEventDays({ ...event }, dragShift.value)
      : event,
  )
})

/** The week row under a pointer, or the nearest one above or below the strip. */
function rowAtPointer(clientY: number) {
  const elements = Array.from(
    scroller.value?.querySelectorAll<HTMLElement>('[data-week-row]') ?? [],
  )
  if (!elements.length) return null
  const index = elements.findIndex(
    (element) => clientY < element.getBoundingClientRect().bottom,
  )
  const element = elements[index === -1 ? elements.length - 1 : index]!
  const row = rows.value.find((r) => r.key === element.dataset.stripDate)
  return row ? { element, week: row.week } : null
}

function onPointerDown(
  event: PointerEvent,
  calendarEvent: CalendarEvent,
  week: Date[],
) {
  if (!props.config.isEditMode || !calendarEvent.id) return
  if (!event.isPrimary || event.button !== 0) return
  const row = (event.currentTarget as HTMLElement).closest(
    '[data-week-row]',
  ) as HTMLElement | null
  if (!row) return
  const grabDate = dateAtPointer(row, event.clientX, week)
  let moved = false

  const move = (e: PointerEvent) => {
    const target = rowAtPointer(e.clientY)
    if (!target) return
    const shift = daysBetween(
      grabDate,
      dateAtPointer(target.element, e.clientX, target.week),
    )
    if (shift) moved = true
    if (!moved) return
    draggingId.value = calendarEvent.id
    dragShift.value = shift
  }

  const drop = () => {
    const shift = dragShift.value
    stop()
    if (!shift) return
    const dropped = props.events.find((e) => e.id === calendarEvent.id)
    if (!dropped) return
    shiftEventDays(dropped, shift)
    calendarActions!.updateEventState(dropped)
  }

  const cancel = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key !== 'Escape') return
    stop()
  }

  // The click that ends a drag is not a click on what it ends over: on the
  // cell it would start a new event, on the pill open it.
  const swallowClick = (e: MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
  }

  function stop() {
    stopDrag = null
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', drop)
    window.removeEventListener('pointercancel', cancel)
    window.removeEventListener('keydown', cancel)
    draggingId.value = null
    dragShift.value = 0
    if (!moved) return
    window.addEventListener('click', swallowClick, {
      capture: true,
      once: true,
    })
    setTimeout(() =>
      window.removeEventListener('click', swallowClick, { capture: true }),
    )
  }

  stopDrag?.()
  stopDrag = stop
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', drop)
  window.addEventListener('pointercancel', cancel)
  window.addEventListener('keydown', cancel)
}
</script>
