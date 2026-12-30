import type { Component, InjectionKey, Ref } from 'vue'
import type { BadgeProps } from '#components/Badge/types.ts'

export type CalendarMode = 'Day' | 'Week' | 'Month' | 'Agenda'
export type CalendarTimeFormat = '12h' | '24h'

/**
 * One event colour: the bar, the fill, the fill a step deeper for hover and
 * selection, and the muted ink inside. Selection never repaints the text, so
 * there is no active ink here to fall out of step with the fill it sits on.
 */
export interface CalendarColor {
  color: string
  border: string
  /** The outline of an event not settled yet: not answered, a draft. */
  line: string
  /** An event's title. */
  title: string
  /** An event's time and other words under the title. */
  subtext: string
  /** The words under a declined event's title. */
  muted: string
  bg: string
  bgActive: string
}

export interface CalendarEvent {
  id?: string | number
  name?: string | number
  title?: string
  date?: string
  /**
   * First and last day, inclusive. An event whose `toDate` is later than
   * its `fromDate` spans those days: the Month view draws it as one bar,
   * the Week view puts it in the all-day row (or, for a timed event shorter
   * than a day, splits it at midnight in the time grid).
   */
  fromDate?: string
  toDate?: string
  fromTime?: string
  /** A timed event ending at `00:00` on `toDate` stops as that day begins. */
  toTime?: string
  fromDateTime?: string
  toDateTime?: string
  participant?: string
  venue?: string
  color?: string
  type?: string
  /** Ignores the times and covers `fromDate`..`toDate` whole. */
  isFullDay?: boolean
  /** Saved but not sent: drawn as a dashed outline instead of a filled pill. */
  isDraft?: boolean
  /**
   * The viewer said no, or the event was called off. Drawn with no fill — a
   * grey outline on the page's own ground, the title struck through — and in
   * the Week and Day views the event claims no room: overlapping events lay
   * out as if it were not there and it sits full width beneath them.
   */
  isDeclined?: boolean
  /**
   * Asked, not yet answered. An outline in the event's colour with no fill:
   * a fill says the time is taken, and nobody has said so yet.
   */
  isUnanswered?: boolean
  startTime?: number
  endTime?: number
  hallNumber?: number
  idx?: number
  /** The events this pill is drawn on, with their own place in the layout — see `findOverlappingEventsCount`. */
  over?: CalendarEvent[]
  [key: string]: unknown
}

/**
 * A tag on a listed event — the Agenda's rows carry these where a grid pill has
 * no room for them. Rendered as a `Badge`, so `theme` is Badge's own and a
 * consumer's tags in `#event-suffix` sit beside the timing tag as equals.
 */
export interface CalendarRowTag {
  label: string
  theme?: BadgeProps['theme']
  /** Badge's own; `solid` for the one tag that has to be seen before it is read. */
  variant?: BadgeProps['variant']
}

/** What `#event-description`, `#event-suffix` and `#event-participant` receive. */
export interface CalendarRowSlotProps {
  calendarEvent: CalendarEvent
  /** The day the row belongs to; a multi-day event has one row per day. */
  date: Date
  /** The library's own description, so a filled slot extends rather than re-derives. */
  description: string
  /** Where the event stands against the clock, shown beside the time. */
  timing: CalendarRowTag | null
}

/**
 * One day's piece of an event in the time grid. The `seg*` fields place the
 * piece; the views set them and strip them again before an event leaves
 * through an emit.
 */
export interface CalendarDaySegment extends CalendarEvent {
  date: string
  segFromTime: string
  segToTime: string
  /** Whether this piece is the event's first / last day. */
  segIsStart: boolean
  segIsEnd: boolean
}

/** An event clipped to one row of days and packed into a lane. */
export interface CalendarRowBar {
  event: CalendarEvent
  /** First and last column the bar covers, inclusive. */
  startCol: number
  endCol: number
  /** Vertical slot; the same across every day of the row. */
  lane: number
  /** Whether the event begins / ends inside this row. */
  isStart: boolean
  isEnd: boolean
}

export interface CalendarConfig {
  /**
   * Hour (0-23) the Week and Day views open at when today is not among their
   * days. With today among them they open an hour or two above the current
   * time.
   */
  scrollToHour: number

  /** Views removed from the view switcher in the default header. */
  disableModes: CalendarMode[]

  /** View shown when the calendar mounts. */
  defaultMode: CalendarMode

  /**
   * Enables editing: create events by clicking a cell, edit on double
   * click, drag to move, resize, and delete with the keyboard.
   */
  isEditMode: boolean

  /** Icons keyed by an event's `type` field. */
  eventIcons: Record<string, Component>

  /** Pixel height of one hour row in the Week and Day views. */
  hourHeight: number

  /**
   * Enables keyboard shortcuts: `m`/`w`/`d` switch views, `t` jumps to
   * today, arrow keys navigate, Delete removes the open event.
   */
  enableShortcuts: boolean

  /** Shows the event's `eventIcons` icon on its card. */
  showIcon: boolean

  /** Clock format for time labels: `'12h'` or `'24h'`. */
  timeFormat: CalendarTimeFormat

  /**
   * Days shaded as weekend. Weekday names (`'sunday'`) or indexes
   * (0 = Sunday).
   */
  weekends: string[]

  /**
   * The weekday a week opens with in the Week, Month and Agenda views:
   * 0 for Sunday to 6 for Saturday.
   */
  weekStart: number

  /** Removes the outer grid border. */
  noBorder?: boolean

  /**
   * In the day and week views, draws the box round the hours alone, its top
   * edge pinned while they scroll, and leaves the hour labels and the all-day
   * row outside it, as the month leaves its weekday names above its box.
   */
  labelsOutsideBox?: boolean

  /** In the day and week views, leaves out the all-day row when nothing in view is all-day. */
  hideEmptyAllDay?: boolean
}

export interface CalendarCellClickData {
  e: MouseEvent
  view: CalendarMode
  date: Date | string
  time: string
  isFullDay: boolean
}

export interface CalendarPublicProps {
  /** Events to render. Each needs an `id`, a title, and date/time fields. */
  events: CalendarEvent[]

  /**
   * Whether the events for the visible range are still on their way.
   *
   * Only the Agenda reads it, and only to tell an empty list apart from one that
   * has not arrived: a grid with nothing in it still draws the days, where a list
   * with nothing in it is a blank panel, and saying "nothing on" of a range still
   * being fetched is saying something that may not be true.
   */
  loading?: boolean

  /** Behavior overrides, merged over the defaults. */
  config?: Partial<CalendarConfig>

  /**
   * Replaces the default single-click behavior (opening the event
   * popover) with your own handler.
   */
  onClick?: (data: {
    /** A key event when the row was activated from the keyboard. */
    e: MouseEvent | KeyboardEvent
    calendarEvent: CalendarEvent
  }) => void

  /**
   * Replaces the default double-click behavior (opening the edit
   * modal) with your own handler.
   */
  onDblClick?: (data: {
    e: MouseEvent | null
    calendarEvent: CalendarEvent
  }) => void

  /**
   * Replaces the default cell-click behavior (opening the new-event
   * modal in edit mode) with your own handler.
   */
  onCellClick?: (data: CalendarCellClickData) => void
}

export interface CalendarActions {
  createNewEvent: (event: CalendarEvent) => void
  updateEventState: (event: CalendarEvent) => void
  deleteEvent: (eventID: CalendarEvent['id']) => void
  handleCellClick: (
    e: MouseEvent,
    date: Date | string,
    time?: string,
    isFullDay?: boolean,
  ) => void
  updateActiveView: (
    value: CalendarMode,
    date?: Date,
    isPreviousMonth?: boolean,
    isNextMonth?: boolean,
  ) => void
  /** Moves the calendar to a date, or to today when none is given. */
  setCalendarDate: (date?: Date | string) => void
  props: CalendarPublicProps
}

export type GroupedCalendarEvents = Record<string, CalendarEvent[]>

export const ACTIVE_VIEW_KEY = Symbol(
  'frappe-ui.calendar.active-view',
) as InjectionKey<Ref<CalendarMode>>

export const CALENDAR_CONFIG_KEY = Symbol(
  'frappe-ui.calendar.config',
) as InjectionKey<CalendarConfig>

export const CALENDAR_ACTIONS_KEY = Symbol(
  'frappe-ui.calendar.actions',
) as InjectionKey<CalendarActions>
