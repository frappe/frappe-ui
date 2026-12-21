import { onMounted, watch, type Ref } from 'vue'
import { twelveHoursFormat, twentyFourHoursFormat } from '../calendarUtils'
import type { CalendarConfig } from '../types'

/**
 * What the Day and Week views share about their hours: the row labels in the
 * format the grid is read in, the row's height, the time a click on a row asks
 * for, and the scroll to the hour the grid opens on.
 *
 * `dates` are the days the grid is drawing. `toNow` is a count the calendar
 * bumps when the reader asks to move — Today, or a step back or forward — and
 * a bump that lands on days with today among them brings now back into view.
 */
export function useHourGrid(
  config: CalendarConfig,
  grid: Ref<HTMLElement | null>,
  dates: () => (Date | null | undefined)[],
  toNow: () => number,
) {
  const hourHeight = config.hourHeight
  const minuteHeight = hourHeight / 60
  const timeArray =
    config.timeFormat == '24h' ? twentyFourHoursFormat : twelveHoursFormat

  /**
   * The time a click asks for: the mark it landed nearest, less the half hour
   * that puts that mark in the middle of the event rather than at its start.
   *
   * The row it was in is an hour tall and carries three marks — its own line,
   * the half hour, and the line below it — so where in the row the click fell
   * is the finer thing it already knows and the row label alone throws away.
   * The top and bottom quarters go to the lines that bound the row and the
   * middle half to the half hour, which is the widest target of the three
   * because it is the one with no line to aim at.
   *
   * Centred, not started, because a click is a point and an event is an hour:
   * the point is where the reader is looking, and an hour hung below it puts
   * the thing they were pointing at at its very top edge. So a click on the 7
   * line asks for 6:30, which draws an event through the 7 it was aimed at;
   * the middle of the row asks for 7, which is the row itself; and the 8 line
   * asks for 7:30.
   *
   * Half hours, not quarters: a quarter of a 72px row is an 18px target, under
   * what a thumb can be asked to hit.
   *
   * A whole hour hands back the row's own label, unchanged, so what a consumer
   * parses is what it always parsed. A half hour is spelled out in the format
   * the grid is read in: "7:30 am" beside "7 am", "07:30" beside "07:00".
   */
  const LAST_START = 23 * 60 + 30

  /** Room above the top hour line for its label, which is set across it. */
  const LABEL_ROOM = 10

  /** Whole hours shown above the current one when the grid opens on today. */
  const HOURS_ABOVE_NOW = 1

  function slotTime(e: MouseEvent, hour: number): string {
    const row = e.currentTarget as HTMLElement | null
    const fraction = row
      ? (e.clientY - row.getBoundingClientRect().top) / hourHeight
      : 0
    const minutes = fraction < 0.25 ? 0 : fraction < 0.75 ? 30 : 60

    // Both ends are the day's own: midnight has nothing above it to centre on,
    // and the last row's line below it belongs to the day after — the date came
    // with the cell, so neither can be reached from here.
    const start = Math.min(Math.max(hour * 60 + minutes - 30, 0), LAST_START)
    const startHour = Math.floor(start / 60)
    if (start % 60 === 0) return timeArray[startHour]!

    if (config.timeFormat === '24h')
      return `${String(startHour).padStart(2, '0')}:30`
    return `${((startHour + 11) % 12) + 1}:30 ${startHour < 12 ? 'am' : 'pm'}`
  }

  /**
   * Puts this hour's line at the top of the grid, its label still in view.
   * Set, not added to: the grid may already be scrolled, and the hour is a
   * place on it rather than a distance from wherever it was.
   */
  function scrollToLine(hour: number) {
    grid.value?.scrollTo({ top: Math.max(hour * hourHeight - LABEL_ROOM, 0) })
  }

  function showsToday() {
    const today = new Date().toDateString()
    return dates().some((d) => !!d && d.toDateString() === today)
  }

  /** The line an hour or two above now, so the marker shows what led to it. */
  function lineAboveNow() {
    return Math.max(new Date().getHours() - HOURS_ABOVE_NOW, 0)
  }

  // Opens on now when today is among the days, and on `scrollToHour` when it
  // is not: a week ahead opens on its morning, not on this afternoon's hour.
  onMounted(() => {
    scrollToLine(showsToday() ? lineAboveNow() : config.scrollToHour)
  })

  // Any other move keeps the scroll, so the hours a reader was looking at stay
  // put from one week to the next.
  watch(
    toNow,
    () => {
      if (showsToday()) scrollToLine(lineAboveNow())
    },
    { flush: 'post' },
  )

  return { hourHeight, minuteHeight, timeArray, slotTime }
}
