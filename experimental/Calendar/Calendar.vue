<template>
  <!-- No overflow-hidden here: each view scrolls itself, and clipping at the
       root only cut the focus outline off the header's buttons. -->
  <div class="flex h-full flex-col">
    <!-- v-if on the slot, not a fallback inside it: `renderSlot` falls back whenever a
         slot renders nothing, so a consumer passing an empty <template #header /> — a
         phone, which draws its own — got this header anyway and had to cover it with an
         element that renders nothing. Asking whether the slot was passed at all is the
         question that was being asked. -->
    <slot
      v-if="$slots.header"
      name="header"
      v-bind="{
        currentMonthYear,
        currentYear,
        currentMonth,
        enabledModes,
        activeView,
        decrement,
        increment,
        updateActiveView,
        setCalendarDate,
        onMonthYearChange,
        selectedMonthDate,
      }"
    />
    <template v-else>
      <div class="mb-2 flex justify-between">
        <!-- Year, Month -->
        <div class="flex items-center">
          <DatePicker
            :modelValue="selectedMonthDate"
            @update:modelValue="(val) => onMonthYearChange(val)"
            :clearable="false"
          >
            <template #trigger="{ open, setOpen }">
              <Button
                variant="ghost"
                class="text-lg-medium text-ink-gray-7"
                :label="currentMonthYear"
                iconRight="lucide-chevron-down"
                @click="setOpen(!open)"
              />
            </template>
          </DatePicker>
        </div>
        <!-- actions buttons for calendar -->
        <div class="flex gap-x-1">
          <!-- Increment and Decrement Button-->

          <Button
            @click="decrement"
            variant="ghost"
            icon="lucide-chevron-left rtl:rotate-180"
          />
          <Button label="Today" @click="setCalendarDate()" variant="ghost" />
          <Button
            @click="increment"
            variant="ghost"
            icon="lucide-chevron-right rtl:rotate-180"
          />

          <!--  View change button, default is months or can be set via props!  -->
          <TabButtons
            :options="enabledModes"
            class="ms-2"
            v-model="activeView"
          />
        </div>
      </div>
    </template>

    <CalendarMonthly
      v-if="activeView === 'Month'"
      :events="events"
      :currentMonth="currentMonth"
      :currentYear="currentYear"
      :currentDate="selectedDay"
      :jumpDate="currentDate"
      :config="overrideConfig"
    >
      <template #event-popover-content="slotProps">
        <slot name="event-popover-content" v-bind="slotProps" />
      </template>
    </CalendarMonthly>

    <CalendarWeekly
      v-else-if="activeView === 'Week'"
      :events="events"
      :weeklyDates="datesInWeeks[week]"
      :config="overrideConfig"
      :to-now="toNow"
    >
      <template #event-popover-content="slotProps">
        <slot name="event-popover-content" v-bind="slotProps" />
      </template>
    </CalendarWeekly>

    <CalendarDaily
      v-else-if="activeView === 'Day'"
      :events="events"
      :current-date="selectedDay"
      :config="overrideConfig"
      :to-now="toNow"
    >
      <template #event-popover-content="slotProps">
        <slot name="event-popover-content" v-bind="slotProps" />
      </template>
    </CalendarDaily>

    <CalendarAgenda
      v-else-if="activeView === 'Agenda'"
      :events="events"
      :anchor="agendaAnchor"
      :jump="agendaJump"
      :loading="loading"
    >
      <template #event-description="slotProps">
        <slot name="event-description" v-bind="slotProps" />
      </template>
      <template #event-suffix="slotProps">
        <slot name="event-suffix" v-bind="slotProps" />
      </template>
      <template #event-participant="slotProps">
        <slot name="event-participant" v-bind="slotProps" />
      </template>
      <template #event-popover-content="slotProps">
        <slot name="event-popover-content" v-bind="slotProps" />
      </template>
    </CalendarAgenda>

    <NewEventModal
      v-if="showEventModal"
      v-model="showEventModal"
      :event="newEvent"
    />
  </div>
</template>
<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  provide,
  ref,
  watch,
  nextTick,
} from 'vue'
import { Button } from '#components/Button/index.ts'
import { TabButtons } from '#components/TabButtons/index.ts'
import {
  getCalendarDates,
  monthList,
  handleSeconds,
  formatMonthYear,
  getWeekMonthParts,
} from './calendarUtils'
import { dayjs } from '#utils/dayjs.ts'
import { documentDir } from '#utils/document.ts'
import { isTargetEditable } from '#composables/useKeyboardShortcut.ts'
import DatePicker from '#components/DatePicker/DatePicker.vue'
import CalendarMonthly from './CalendarMonthly.vue'
import CalendarWeekly from './CalendarWeekly.vue'
import CalendarDaily from './CalendarDaily.vue'
import CalendarAgenda from './CalendarAgenda.vue'
import NewEventModal from './NewEventModal.vue'
import useEventModal from './composables/useEventModal'
import { isAnyPopoverOpen } from './useEventBase'
import { stripPlacement } from './eventSpan'
import { stripRange } from './monthStrip'
import { activeEvent } from './composables/useCalendarData'
import { agendaMonths, agendaRange } from './agendaDays'
import {
  ACTIVE_VIEW_KEY,
  CALENDAR_ACTIONS_KEY,
  CALENDAR_CONFIG_KEY,
  type CalendarCellClickData,
  type CalendarConfig,
  type CalendarEvent,
  type CalendarMode,
  type CalendarPublicProps,
} from './types'

const props = withDefaults(defineProps<CalendarPublicProps>(), {
  events: () => [],
  config: () => ({}),
})

const emit = defineEmits<{
  create: [event: CalendarEvent]
  update: [event: CalendarEvent]
  delete: [eventID: CalendarEvent['id']]
  rangeChange: [
    payload: { view: CalendarMode; startDate: string; endDate: string },
  ]
}>()

/** Bumped by setCalendarDate; the Agenda scrolls back to its anchor on every bump. */
const agendaJump = ref(0)

/**
 * Bumped by Today and by the arrows; the Week and Day views bring the current
 * time back into view on a bump that lands on today. Not by a jump to a given
 * date: a host re-dating the calendar under the reader — a phone sliding its
 * panes along — would see the hours move under them.
 */
const toNow = ref(0)

const defaultConfig: CalendarConfig = {
  scrollToHour: 8,
  disableModes: [],
  defaultMode: 'Month',
  isEditMode: false,
  eventIcons: {},
  hourHeight: 50,
  enableShortcuts: true,
  showIcon: true,
  timeFormat: '12h',
  weekends: ['sunday'],
  weekStart: 0,
}

const overrideConfig: CalendarConfig = { ...defaultConfig, ...props.config }
let activeView = ref<CalendarMode>(overrideConfig.defaultMode)

function updateActiveView(
  value: CalendarMode,
  d?: Date,
  isPreviousMonth?: boolean,
  isNextMonth?: boolean,
) {
  activeView.value = value
  if (value == 'Day' && d) {
    date.value = findIndexOfDate(d)
    isPreviousMonth && decrementMonth()
    isNextMonth && incrementMonth()
  }
  if (value === 'Week') {
    week.value = findCurrentWeek(currentMonthDates.value[date.value])
  }
}

const selectedMonthDate = ref(dayjs().format('YYYY-MM-DD'))

function onMonthYearChange(val: string | Date = '') {
  const d = dayjs(val)
  selectedMonthDate.value = d.format('YYYY-MM-DD')

  setCalendarDate(selectedMonthDate.value)
}

function syncSelectedMonth(year: number, month: number) {
  // Keep same day if possible; otherwise clamp to last day
  if (typeof year === 'number' && typeof month === 'number') {
    const currentDay = dayjs(selectedMonthDate.value).date()

    let tentative = dayjs(
      `${year}-${String(month + 1).padStart(2, '0')}-01`,
    ).date(currentDay)

    if (tentative.month() !== month) {
      // overflowed into next month, use last day of target month
      tentative = tentative.startOf('month').month(month).endOf('month')
    }

    selectedMonthDate.value = tentative.format('YYYY-MM-DD')
  }
}

// Anything layered over the calendar owns the keyboard while it is up — a modal,
// a dropdown, an event's own popover, the header's month picker. The shortcuts are
// bare letters, so a press meant for the thing on top switched the view behind it,
// and an arrow key moved the month under an open picker.
//
// Asked of the document rather than of the event's ancestors: an overlay is
// portalled to <body>, a sibling of the calendar rather than a descendant, and a
// press with nothing focused reports <body> itself as the target — `closest()`
// from there would see neither.
//
// By role, which is what tells an overlay apart from the rest of the page: reka
// gives dialogs and popovers `dialog`, menus `menu`, selects `listbox`, and each
// is in the DOM only while open. Tooltips are `tooltip` and so are left out — one
// showing under the pointer is not something the keyboard is talking to.
const OVERLAY_SELECTOR =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

function isOverlayOpen() {
  return !!document.querySelector(OVERLAY_SELECTOR)
}

// shortcuts for changing the active view and navigating through the calendar
onMounted(() => {
  if (!overrideConfig.enableShortcuts) return
  window.addEventListener('keydown', handleShortcuts)
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleShortcuts)
})
function handleShortcuts(e: KeyboardEvent) {
  if (isOverlayOpen()) return
  if (isTargetEditable(e)) return

  const view = viewShortcuts[e.key.toLowerCase()]
  if (view) activeView.value = view
  if (e.key.toLowerCase() === 't') setCalendarDate()
  // Back is toward the reading start: ArrowRight on an RTL page.
  const [back, forward] =
    documentDir() === 'rtl'
      ? ['ArrowRight', 'ArrowLeft']
      : ['ArrowLeft', 'ArrowRight']
  if (e.key === back) decrement()
  if (e.key === forward) increment()
}
const viewShortcuts: Record<string, CalendarMode> = {
  m: 'Month',
  w: 'Week',
  a: 'Agenda',
  d: 'Day',
}

provide(ACTIVE_VIEW_KEY, activeView)
provide(CALENDAR_CONFIG_KEY, overrideConfig)

watch(activeView, (value) => {
  if (value === 'Week') {
    week.value = findCurrentWeek(currentMonthDates.value[date.value])
  }
})

/**
 * A fresh internal copy of the events prop. A function rather than a computed
 * on purpose: the views edit the copy in place (a drag shifts its dates), and
 * `reloadEvents` must hand back the prop's values, not the edited objects a
 * cached computed would return again.
 */
function parseEvents(): CalendarEvent[] {
  return (
    props.events?.map((event) => {
      const { fromDate, toDate, fromTime, toTime, ...rest } = event
      const timed = !!(fromTime && toTime)
      return {
        ...rest,
        date: fromDate,
        fromDateTime: fromDate + ' ' + fromTime,
        toDateTime: toDate + ' ' + toTime,
        fromDate,
        toDate,
        fromTime: timed ? handleSeconds(fromTime) : fromTime,
        toTime: timed ? handleSeconds(toTime) : toTime,
      }
    }) || []
  )
}
const events = ref<CalendarEvent[]>(parseEvents())

watch(
  () => props.events,
  () => reloadEvents(),
  { deep: true },
)

function reloadEvents() {
  events.value = parseEvents()
}

const { showEventModal, newEvent, openNewEventModal } = useEventModal()

provide(CALENDAR_ACTIONS_KEY, {
  createNewEvent,
  updateEventState,
  deleteEvent,
  handleCellClick,
  updateActiveView,
  setCalendarDate,
  props,
})

// CRUD actions on an event
function createNewEvent(event: CalendarEvent) {
  events.value.push(event)
  event.fromDateTime = event.fromDate + ' ' + event.fromTime
  event.toDateTime = event.toDate + ' ' + event.toTime
  emit('create', event)
}

function updateEventState(event: CalendarEvent) {
  // A view may hand back one day's piece of the event; store the whole one.
  event = stripPlacement(event)
  const eventID = event.id
  let eventIndex = events.value.findIndex((e) => e.id === eventID)
  event.fromDateTime = event.fromDate + ' ' + event.fromTime
  event.toDateTime = event.toDate + ' ' + event.toTime
  if (eventIndex >= 0) {
    events.value[eventIndex] = event
  }
  emit('update', event)
}

function deleteEvent(eventID: CalendarEvent['id']) {
  // Delete event
  const eventIndex = events.value.findIndex((event) => event.id === eventID)
  if (eventIndex >= 0) events.value.splice(eventIndex, 1)
  emit('delete', eventID)
}

function openModal(data: CalendarCellClickData) {
  const { e, view, date, time, isFullDay } = data
  const config = overrideConfig.isEditMode
  openNewEventModal(e, view, date, config, time, isFullDay)
}

function handleCellClick(
  e: MouseEvent,
  date: Date | string,
  time = '',
  isFullDay = false,
) {
  if (isAnyPopoverOpen.value) {
    isAnyPopoverOpen.value = false
    return
  }

  // Clicking the list or the grid itself is how you let go of the event.
  activeEvent.value = ''

  const data: CalendarCellClickData = {
    e,
    view: activeView.value,
    date,
    time,
    isFullDay,
  }

  if (props.onCellClick) {
    props.onCellClick(data)
    return
  }
  openModal(data)
}

type CalendarActionOption = {
  label: CalendarMode
  value: CalendarMode
  iconLeft: string
}

// Calendar View Options.
//
// Named lucide icons rather than four SVGs of the library's own: the set draws each
// view as the shape of what it lays out — one pane, columns, a grid, a stack of
// rows. Being lucide they also carry the same weight and
// optical size as every other icon on the page, which hand-drawn glyphs at a fixed
// 16px did not.
const actionOptions: CalendarActionOption[] = [
  { label: 'Day', value: 'Day', iconLeft: 'lucide-square-square' },
  { label: 'Week', value: 'Week', iconLeft: 'lucide-columns-3' },
  { label: 'Month', value: 'Month', iconLeft: 'lucide-grid-3x3' },
  { label: 'Agenda', value: 'Agenda', iconLeft: 'lucide-rows-3' },
]
let enabledModes = actionOptions.filter(
  (mode) => !overrideConfig.disableModes.includes(mode.value),
)

let currentYear = ref(new Date().getFullYear())
let currentMonth = ref(new Date().getMonth())
let currentDate = ref(new Date())

let currentMonthDates = computed(() => {
  let dates = getCalendarDates(
    currentMonth.value,
    currentYear.value,
    overrideConfig.weekStart,
  )
  return dates
})

let datesInWeeks = computed(() => {
  let dates = [...currentMonthDates.value]
  let datesInWeeks: Date[][] = []
  while (dates.length) {
    let week = dates.splice(0, 7)
    datesInWeeks.push(week)
  }
  return datesInWeeks
})

function findCurrentWeek(date?: Date) {
  if (!date) return 0
  return datesInWeeks.value.findIndex((week) =>
    week.find(
      (d) =>
        new Date(d).toLocaleDateString().split('T')[0] ===
        new Date(date).toLocaleDateString().split('T')[0],
    ),
  )
}

let week = ref(findCurrentWeek(currentDate.value))

let date = ref(
  currentMonthDates.value.findIndex(
    (d) => new Date(d).toDateString() === currentDate.value.toDateString(),
  ),
)
let selectedDay = computed(() => currentMonthDates.value[date.value])

/**
 * The day the calendar is on, whichever view it is in: the one `date` points
 * at, which every view moves — a step of the month or the week lands it on the
 * first day in the period, a step of the day on the next one, and a date the
 * host sets on that date. Reported the same way in every view so a host's mini
 * month circles the day the reader picked. It used to answer the Month view
 * with 1 and the Week view with the week's first day, and a mini month handed
 * those circled the 1st, or that first day, while the calendar sat on the 11th the
 * reader had just clicked in it.
 */
function computeCurrentDay(): number | null {
  const day = selectedDay.value
  return day ? new Date(day).getDate() : null
}

let currentDay = ref(computeCurrentDay())
let _lastInternalDay = currentDay.value

watch([activeView, week, selectedDay], () => {
  const val = computeCurrentDay()
  _lastInternalDay = val
  currentDay.value = val
})

watch(currentDay, (newVal) => {
  if (newVal == null) return
  if (newVal === _lastInternalDay) return
  const target = new Date(currentYear.value, currentMonth.value, newVal)
  setCalendarDate(target)
})

function increment() {
  incrementClickEvents[activeView.value]()
  syncSelectedMonth(currentYear.value, currentMonth.value)
  toNow.value++
}

function decrement() {
  decrementClickEvents[activeView.value]()
  syncSelectedMonth(currentYear.value, currentMonth.value)
  toNow.value++
}

const incrementClickEvents: Record<CalendarMode, () => void> = {
  Month: incrementMonth,
  Week: incrementWeek,
  Day: incrementDay,
  // The Agenda's window is anchored on a month and covers three, so its arrows
  // step one — each move keeps two thirds of what was on screen.
  Agenda: incrementMonth,
}

/** The day the Agenda is anchored on: whatever day the calendar is sitting on. */
const agendaAnchor = computed(() => selectedDay.value ?? new Date())

// decrementMonth lands on the month's last day, which is right for stepping
// back a day across a month edge but scrolls the Month strip to its bottom;
// the Month view's own arrow lands on the first day, as the other arrow does.
function decrementMonthView() {
  decrementMonth()
  date.value = findFirstDateOfMonth(currentMonth.value, currentYear.value)
  week.value = findCurrentWeek(currentMonthDates.value[date.value])
}

const decrementClickEvents: Record<CalendarMode, () => void> = {
  Month: decrementMonthView,
  Week: decrementWeek,
  Day: decrementDay,
  // Lands on the 1st rather than the last day, which is where the window's
  // first month wants to start reading.
  Agenda: decrementMonthView,
}

function incrementMonth() {
  currentMonth.value++
  if (currentMonth.value > 11) {
    currentMonth.value = 0
    currentYear.value++
  }
  // After month changes, recompute month dates and reset to first in-month day
  date.value = findFirstDateOfMonth(currentMonth.value, currentYear.value)
  week.value = findCurrentWeek(currentMonthDates.value[date.value])
}

function decrementMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
  // After adjusting month/year, pick last in-month date and its week
  date.value = findLastDateOfMonth(currentMonth.value, currentYear.value)
  week.value = findCurrentWeek(currentMonthDates.value[date.value])
}

function incrementWeek() {
  const nextWeek = week.value + 1 // target next week index

  // Case 1: still within current grid
  if (nextWeek < datesInWeeks.value.length) {
    week.value = nextWeek
    const weekDates = datesInWeeks.value[week.value]
    const spansNextMonth = weekDates.some(
      (d) => d.getMonth() !== currentMonth.value,
    ) // overlap into next month
    if (spansNextMonth) {
      // cross boundary -> advance month
      incrementMonth()
      week.value = 0 // first week row of new month
      const firstWeekDates = datesInWeeks.value[0]
      const day = firstInMonth(firstWeekDates, currentMonth.value) // first in-month day
      date.value = findIndexOfDate(day)
      return
    }
    const day = firstInMonth(weekDates, currentMonth.value) // first in-month day in target week
    date.value = findIndexOfDate(day)
    return
  }

  // Case 2: overflow -> next month first week
  incrementMonth()
  week.value = 0
  const firstWeekDates = datesInWeeks.value[0]
  const day = firstInMonth(firstWeekDates, currentMonth.value) // first valid in-month day
  date.value = findIndexOfDate(day)
}

function decrementWeek() {
  const prevWeek = week.value - 1 // target previous week index

  // Case 1: still within current grid
  if (prevWeek >= 0) {
    week.value = prevWeek
    const weekDates = datesInWeeks.value[week.value]
    const spansPrevMonth = weekDates.some(
      (d) => d.getMonth() !== currentMonth.value,
    ) // overlap into previous month
    if (spansPrevMonth) {
      // cross boundary -> go to previous month
      decrementMonth()
      week.value = datesInWeeks.value.length - 1 // last week row of new month
      const targetWeekDates = datesInWeeks.value[week.value]
      const day = firstInMonth(targetWeekDates, currentMonth.value) // first day actually in that month
      date.value = findIndexOfDate(day)
      return
    }
    const day = firstInMonth(weekDates, currentMonth.value) // first in-month day in target week
    date.value = findIndexOfDate(day)
    return
  }

  // Case 2: underflow -> jump to previous month
  decrementMonth()
  let targetIndex = datesInWeeks.value.length - 1 // start at last row
  const lastWeekDates = datesInWeeks.value[targetIndex]
  const hasNextMonthDates = lastWeekDates.some(
    (d) => d.getMonth() !== currentMonth.value,
  ) // overlap into next month
  if (hasNextMonthDates && targetIndex > 0) {
    targetIndex = targetIndex - 1 // skip overlap row
  }
  week.value = targetIndex
  const targetWeekDates = datesInWeeks.value[week.value]
  const day = firstInMonth(targetWeekDates, currentMonth.value) // first valid in-month day
  date.value = findIndexOfDate(day)
}

function incrementDay() {
  date.value++
  if (
    date.value > currentMonthDates.value.length - 1 ||
    !isCurrentMonthDate(currentMonthDates.value[date.value])
  ) {
    incrementMonth()
  }
}

function decrementDay() {
  date.value--
  if (
    date.value < 0 ||
    !isCurrentMonthDate(currentMonthDates.value[date.value])
  ) {
    decrementMonth()
  }
}

function firstInMonth(weekDates: Date[], month: number) {
  return weekDates.find((d) => d.getMonth() === month) || weekDates[0]
}

function findLastDateOfMonth(month: number, year: number) {
  let inputDate = new Date(year, month + 1, 0)
  let lastDateIndex = currentMonthDates.value.findIndex(
    (date) => new Date(date).toDateString() === inputDate.toDateString(),
  )
  return lastDateIndex
}

function findFirstDateOfMonth(month: number, year: number) {
  let inputDate = new Date(year, month, 1)
  let firstDateIndex = currentMonthDates.value.findIndex(
    (date) => new Date(date).toDateString() === inputDate.toDateString(),
  )
  return firstDateIndex
}

function findIndexOfDate(date: Date | string) {
  return currentMonthDates.value.findIndex(
    (d) => new Date(d).toDateString() === new Date(date).toDateString(),
  )
}

const currentMonthYear = computed(() => {
  if (activeView.value === 'Day') {
    const dayDate = currentMonthDates.value[date.value]
    if (dayDate) {
      return dayjs(dayDate).format('ddd, D MMM YYYY')
    }
  }

  // The Agenda is anchored on whole months, so it names them rather than the
  // dates its ends happen to land on — `agendaMonths`, not the listed range,
  // which pads to whole weeks and would have the title naming a month for the
  // sake of the two days of it the first week reaches back into.
  if (activeView.value === 'Agenda') {
    const { start, end } = agendaMonths(agendaAnchor.value)
    const short = (d: Date) => monthList[d.getMonth()].slice(0, 3)
    return start.getFullYear() === end.getFullYear()
      ? `${short(start)} – ${short(end)} ${end.getFullYear()}`
      : `${short(start)} ${start.getFullYear()} – ${short(end)} ${end.getFullYear()}`
  }

  // Non-week views or empty week fallback
  if (activeView.value !== 'Week')
    return formatMonthYear(currentMonth.value, currentYear.value)

  const weekDates = datesInWeeks.value[week.value] || []
  if (!weekDates.length)
    return formatMonthYear(currentMonth.value, currentYear.value)

  const parts = getWeekMonthParts(weekDates)
  if (parts.length === 1) return formatMonthYear(parts[0].month, parts[0].year)

  const short = monthList.map((m) => m.slice(0, 3))
  const first = parts[0]
  const last = parts[parts.length - 1]

  return first.year === last.year
    ? `${short[first.month]} - ${short[last.month]} ${first.year}` // Same year span
    : `${short[first.month]} ${first.year} - ${short[last.month]} ${last.year}` // Cross-year span
})

function isCurrentMonthDate(date?: Date) {
  if (!date) return false
  date = new Date(date)
  return date.getMonth() === currentMonth.value
}

function setCalendarDate(d?: Date | string) {
  const dt = d ? new Date(d) : new Date()
  if (dt.toString() === 'Invalid Date') return
  // Counted, not compared: the Agenda reads this to know it has been sent somewhere,
  // which is not the same as its anchor changing — Today, pressed halfway down the
  // list on the day it is already anchored on, moves nothing and means everything.
  agendaJump.value++
  currentYear.value = dt.getFullYear()
  currentMonth.value = dt.getMonth()
  currentDate.value = dt
  // Wait for reactive recalculations of month dates
  nextTick(() => {
    week.value = findCurrentWeek(dt)
    const idx = findIndexOfDate(dt)
    if (idx >= 0) {
      date.value = idx
    } else {
      // Fallback: first date of month
      date.value = findFirstDateOfMonth(currentMonth.value, currentYear.value)
    }
    if (!d) toNow.value++
  })
}

function getVisibleRange() {
  if (activeView.value === 'Day') {
    const day = selectedDay.value
    if (!day) return null
    const start = dayjs(day).startOf('day')
    const end = dayjs(day).endOf('day')
    return {
      startDate: start.format('YYYY-MM-DD'),
      endDate: end.format('YYYY-MM-DD'),
    }
  }

  if (activeView.value === 'Week') {
    const weekDates = datesInWeeks.value[week.value] || []
    if (!weekDates.length) return null
    const orderedWeek = [...weekDates].sort((a, b) => a.getTime() - b.getTime())
    const start = dayjs(orderedWeek[0]).startOf('day')
    const end = dayjs(orderedWeek[orderedWeek.length - 1]).endOf('day')
    return {
      startDate: start.format('YYYY-MM-DD'),
      endDate: end.format('YYYY-MM-DD'),
    }
  }

  // The Agenda reports what it actually lists — three months from where it is
  // anchored, less the days already spent — so a consumer's fetch window and
  // its "new event" anchor agree with what is on screen.
  if (activeView.value === 'Agenda') {
    const { start, end } = agendaRange(
      agendaAnchor.value,
      overrideConfig.weekStart,
    )
    return {
      startDate: dayjs(start).format('YYYY-MM-DD'),
      endDate: dayjs(end).format('YYYY-MM-DD'),
    }
  }

  // The Month strip's first and last weeks reach into the neighbouring months.
  const range = stripRange(
    currentMonth.value,
    currentYear.value,
    overrideConfig.weekStart,
  )
  return {
    startDate: dayjs(range.start).format('YYYY-MM-DD'),
    endDate: dayjs(range.end).format('YYYY-MM-DD'),
  }
}

let lastRangeKey = ''
watch(
  () => {
    const range = getVisibleRange()
    if (!range) return null
    return {
      view: activeView.value,
      ...range,
    }
  },
  (payload) => {
    if (!payload) return
    const key = `${payload.view}-${payload.startDate}-${payload.endDate}`
    if (key === lastRangeKey) return
    lastRangeKey = key
    emit('rangeChange', payload)
  },
  { immediate: true },
)

defineExpose({
  /**
   * Rebuilds the calendar's own copy of `events`. The calendar already does
   * this whenever `events` changes.
   */
  reloadEvents,
  /** The title of the visible range, e.g. "August 2026". */
  currentMonthYear,
  /** The year of the visible month. */
  currentYear,
  /** The visible month, `0` for January. */
  currentMonth,
  /** The day of the month the view is anchored on. */
  currentDay,
  /**
   * The views that `config` does not disable. Read once, when the calendar
   * mounts.
   */
  enabledModes,
  /** The visible view. */
  activeView,
  /** Moves back one day, week or month, depending on the view. */
  decrement,
  /** Moves forward one day, week or month, depending on the view. */
  increment,
  /** Switches to this view. */
  updateActiveView,
  /**
   * Jumps to this date, or to today when no date is given. Only today, given
   * no date, also scrolls the Week and Day views to the current time.
   */
  setCalendarDate,
  /** Jumps to this date and moves the month picker to it. */
  onMonthYearChange,
  /** The month picker's date, as `YYYY-MM-DD`. */
  selectedMonthDate,
})
</script>
