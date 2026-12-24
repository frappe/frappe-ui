import { dayjs } from '#utils/dayjs.ts'
import {
  estimateTextWidth,
  formatAxisValue,
  formatTimeAxisLabel,
  formatValue,
  inferTimeGrain,
  isTemporal,
  toDate,
  truncateMiddleToWidth,
  type TimeGrain,
} from './format'
import { CHART_FONT_FAMILY } from './measureText'
import { paletteColors, type ChartTokens } from './tokens'
import type { AxisChartFormatters } from './seriesData'
import { mergeDeep } from './utils'
import type {
  AxisChartBaseConfig,
  AxisChartConfig,
  AxisChartSeriesConfig,
  ChartMark,
  ChartPalette,
  ChartPaletteName,
  ChartYAxisConfig,
  ReferenceLine,
} from './types'

export type AxisChartOptionContext = {
  tokens: ChartTokens
  /** Series names the legend has switched off. Dropped from the option. */
  hiddenSeries?: string[]
  /** Plot width in pixels, once measured. Unset leaves pixel sizes to echarts. */
  width?: number
  /** What a data label prints in when its series has no `format` of its own. */
  format?: AxisChartFormatters
}

export const AXIS_LABEL_FONT_SIZE = 11
export const DATA_LABEL_FONT_SIZE = 11
/** echarts' own default, named here because `niceExtent` has to split the same way. */
const AXIS_SPLIT_NUMBER = 5
/** How far the other series drop back while one is hovered in the legend. */
export const BLUR_OPACITY = 0.75
/**
 * How far an axis drops back once the legend switches off every series on it.
 * It lands about where `--ink-gray-4` does in either theme, which is the ink the
 * legend fades a switched-off item to. Taken as opacity rather than as a second
 * token, so the axis fades from whatever ink the page gave it.
 */
const EMPTY_AXIS_OPACITY = 0.7

/**
 * Gridlines and the category baseline are drawn as fine dots rather than rules:
 * they should locate a value without competing with the marks in front of them.
 * A short dash with a round cap gives round dots at any device pixel ratio.
 *
 * The dash scales with the width, so a heavier rule takes the same texture drawn
 * heavier. Held at the gridline's own dash, a 1.5-wide dot comes out a bead.
 */
export function dottedLine(width: number) {
  return { type: [width, width * 3], cap: 'round' as const, width }
}

export const DOTTED_LINE = dottedLine(1)

/**
 * The texture a broken reference line takes: long strokes with square ends,
 * where the grid draws round dots. The grid locates a value and a reference
 * line states one. Ink cannot carry that difference, because the rule is drawn
 * quietly on purpose and lands a step or two from the gridlines. A dash against
 * a dot is a difference in kind, and it survives at any weight and any color.
 */
export function dashedLine(width: number) {
  return { type: [width * DASH_LENGTH, width * DASH_GAP], width }
}

/** Both in multiples of the line's width, so the texture scales with the rule. */
const DASH_LENGTH = 3.5
const DASH_GAP = 3

/**
 * Marks paint in this order whatever order the series arrive in: a bar hides a
 * band, a band hides a line. Above the axis pointer at z 1, which is a reading
 * aid rather than a mark.
 */
export const MARK_Z: Record<ChartMark, number> = { bar: 2, area: 3, line: 4 }

/**
 * Most of a horizontal chart that its category labels may claim. `containLabel`
 * reserves whatever the longest label needs, so without a cap one long name
 * pushes the plot over and leaves the bars a sliver.
 */
const CATEGORY_LABEL_WIDTH_RATIO = 0.32
/** Below this the column says nothing at all, so a narrow chart overruns the ratio. */
const MIN_CATEGORY_LABEL_WIDTH = 56

/** The angle a category axis turns to when its labels stop fitting flat. */
const TILT_ANGLE = 45
const TILT_SIN = Math.sin((TILT_ANGLE * Math.PI) / 180)
/** Clear air either side of a flat label, under which two of them read as one. */
export const CATEGORY_LABEL_GAP = 8
/**
 * How far below its tick a tilted label may reach, which is how much plot height
 * the axis is allowed to spend on saying more.
 */
const TILTED_LABEL_EXTENT = 72
/** A label's own line box, which turns into reach of its own once rotated. */
const LABEL_LINE_HEIGHT = 13
/** The gap every axis here keeps between a label and the plot. */
export const AXIS_LABEL_MARGIN = 8

const DEFAULT_PALETTE: ChartPaletteName = 'sequential'

/**
 * The categorical ramp is five hue families, each a dark member then its light
 * partner. Two strengths of one hue tangle where lines cross, so lines take the
 * partners shifted one family along: no two neighbouring lines share a hue.
 */
const LINE_ORDER = [0, 3, 4, 7, 8, 1, 2, 5, 6, 9]

/**
 * One hue getting paler reads as a single series once two lines cross, so a
 * chart of two or more lines, and nothing else, is drawn in separate hues. A
 * bar among them keeps the sequential ramp: see `colorSlots`.
 */
function defaultPalette(
  config: AxisChartConfig,
  tokens: ChartTokens,
): ChartPalette {
  const lines = config.series.filter(
    (series) => resolveMark(series, config, true) === 'line',
  )
  const ramp = tokens.categorical
  if (
    lines.length < 2 ||
    lines.length < config.series.length ||
    ramp.length !== LINE_ORDER.length
  )
    return DEFAULT_PALETTE
  return LINE_ORDER.map((i) => ramp[i])
}

const MARKS: ChartMark[] = ['bar', 'line', 'area']

/**
 * How much ink a mark lays down, least first. A fill still reads in a pale
 * ramp stop because it covers area; a 2px stroke in the same stop disappears
 * against the card. So the ramp is handed out thinnest mark first.
 */
const INK_WEIGHT: Record<ChartMark, number> = { line: 0, area: 1, bar: 2 }

/** Series colors, keyed by name so a hidden series never shifts its neighbours. */
export function resolveSeriesColors(
  config: AxisChartConfig,
  tokens: ChartTokens,
): Record<string, string> {
  const palette = config.palette ?? defaultPalette(config, tokens)
  const assigned = paletteColors(palette, tokens, config.series.length)
  const slots = colorSlots(config, palette)
  const colors: Record<string, string> = {}
  config.series.forEach((series, index) => {
    colors[series.name] = series.color || assigned[slots[index]]
  })
  return colors
}

/**
 * Which color each series takes, as an index into the resolved list. Series
 * order everywhere else, and ink weight where the colors are a sequential ramp:
 * one hue getting paler carries nothing in the order its stops are spent, so a
 * combo chart may spend the deep end on the mark that needs it.
 *
 * The other three palettes are all order that means something. A caller's own
 * list is drawn as it was written, a diverging ramp's direction is its meaning,
 * and a categorical set is unrelated hues with no ramp to reorder.
 */
function colorSlots(config: AxisChartConfig, palette: ChartPalette): number[] {
  const identity = config.series.map((_, index) => index)
  if (palette !== 'sequential') return identity

  const weights = config.series.map(
    (series) => INK_WEIGHT[resolveMark(series, config, true)],
  )
  const slots: number[] = []
  identity
    .slice()
    .sort((a, b) => weights[a] - weights[b] || a - b)
    .forEach((seriesIndex, slot) => (slots[seriesIndex] = slot))
  return slots
}

/**
 * `quiet` for a second read of the same config: a series asking for a mark the
 * library cannot draw is reported by the option build, once, rather than again
 * by everything else that resolves the same marks.
 */
export function resolveMark(
  series: AxisChartSeriesConfig,
  config: AxisChartConfig,
  quiet = false,
): ChartMark {
  // A saved config outlives the code that wrote it, so an unreadable mark is a
  // value to recover from rather than a reason to draw nothing.
  const asked = series.type ?? config.type
  if (!MARKS.includes(asked)) {
    if (!quiet)
      warn(
        `Series "${series.name}" asks for type "${asked}", which is not one of ${MARKS.join(', ')}. Drawing it as ${article(config.type)}.`,
      )
    return config.type
  }
  if (config.horizontal && asked !== 'bar') {
    if (!quiet)
      warn(
        `\`horizontal\` runs the value axis across the plot, which only bars are drawn against. Series "${series.name}" asked for ${article(asked)} and is drawn as a bar.`,
      )
    return 'bar'
  }
  return asked
}

function article(mark: ChartMark) {
  return mark === 'area' ? 'an area' : `a ${mark}`
}

export type ResolvedXAxis = {
  type: 'category' | 'time' | 'value'
  timeGrain?: TimeGrain
}

/**
 * What the x axis actually is, config and data taken together. A category axis
 * spaces its values evenly, which draws a gap-free month out of a series that
 * skips March — so an unset `type` picks `'time'` for a column of dates.
 *
 * `'value'` is only ever asked for. A column of numbers is as often a list of
 * categories — quarters, store numbers, shirt sizes — as it is a quantity, so
 * inferring the scale would re-space charts nobody touched.
 */
export function resolveXAxis(
  config: AxisChartBaseConfig,
  horizontal = false,
): ResolvedXAxis {
  const values = (config.data ?? []).map((row) => row[config.xAxis.key])
  const asked = config.xAxis.type
  // `horizontal` runs the value axis across the plot and gives the x column the
  // vertical one, where a bar is sized from the slot it stands in. A numeric
  // scale has no slots to hand out, so the ask is dropped rather than half
  // drawn; the option build says so out loud.
  const type =
    asked === 'value' && horizontal
      ? 'category'
      : (asked ?? (isTemporal(values) ? 'time' : 'category'))
  if (type !== 'time') return { type }
  return { type, timeGrain: config.xAxis.timeGrain ?? inferTimeGrain(values) }
}

/**
 * The rows in the order the plot draws them, and only the rows it can place.
 *
 * A scaled axis, `'value'` or `'time'`, puts a point at its own x instead of in
 * its row's slot, so rows arriving out of order would draw a line that doubles
 * back on itself, and a row whose x does not read as a number or a date has
 * nowhere on the scale to sit. A category axis draws the rows as they arrive:
 * that order is the caller's reading of the data, not something to correct.
 *
 * Everything that counts datapoints — the tooltip, the click event, the stack
 * shares — indexes into these rather than into `config.data`, so the row a
 * reader points at is the row the option drew there.
 */
export function plotRows(
  config: AxisChartBaseConfig,
  type: ResolvedXAxis['type'],
  /** `quiet` for a second read of the same config; see `plotSeries`. */
  quiet = false,
): Record<string, any>[] {
  const rows = config.data ?? []
  if (type === 'category') return rows

  const place =
    type === 'value'
      ? toNumber
      : (value: any) => toDate(value)?.getTime() ?? null
  const placed: { row: Record<string, any>; x: number }[] = []
  for (const row of rows) {
    const x = place(row[config.xAxis.key])
    if (x !== null) placed.push({ row, x })
  }

  const dropped = rows.length - placed.length
  if (dropped && !quiet) {
    const reads = type === 'value' ? 'quantity' : 'date'
    warn(
      `Dropped ${dropped} ${dropped === 1 ? 'row' : 'rows'}: \`xAxis.type: "${type}"\` reads "${config.xAxis.key}" as a ${reads}, and a point with no ${reads} for it has nowhere on the scale to sit.`,
    )
  }

  return placed.sort((a, b) => a.x - b.x).map((entry) => entry.row)
}

/** Option keys that hold for any cartesian chart, whatever it draws. */
export function axisChartBase(
  tokens: ChartTokens,
  axisPointer: 'shadow' | 'line',
) {
  return {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    // echarts' own tooltip stays on for the axis pointer only; the visible
    // tooltip is a Vue component (see ChartTooltip).
    tooltip: {
      trigger: 'axis',
      showContent: false,
      axisPointer: {
        // echarts floats the pointer at z 50, over every series. It is a
        // reading aid, not a mark: below the series (z 2) the dots and bars it
        // points at stay whole.
        z: 1,
        ...(axisPointer === 'shadow'
          ? {
              // Bars sit in a slot, so the pointer covers the slot. The fill is
              // the gridline token, because the band is furniture at the same
              // weight as a gridline — and translucent, so the gridlines it
              // covers still read through it. Left unstyled, echarts fills it
              // with a hard-coded mid-grey that no theme reaches.
              type: 'shadow',
              shadowStyle: { color: tokens.gridline, opacity: 0.7 },
            }
          : {
              type: 'line',
              lineStyle: { color: tokens.axisLine, width: 1 },
            }),
      },
    },
  }
}

/**
 * Chrome (title, legend, tooltip body) is Vue-rendered HTML around the plot, so
 * the grid only reserves room for its own axis labels and names. echarts does
 * that reservation itself: it measures the labels it has already laid out and
 * shrinks the plot until they fit the outer bounds. What it does not cover is
 * data labels, which sit past the end of a mark: `useAxisChart` raises the
 * value axis a tick for those once the chart is laid out (see `fitLabels`).
 *
 * A label is measured as the box its rotation gives it, so a tilted category
 * axis (see `categoryLabelFit`) takes its own height out of the plot without the
 * grid saying anything. What keeps that from eating the plot is the cap on the
 * label, not a number here.
 */
// The air between the outermost label and the edge of the canvas. The bounds are
// this rect rather than the canvas, so the pad is held open: echarts shrinks the
// plot to keep the labels inside it and never spends the two pixels.
const EDGE_PAD = 2

// How far in from the value axis a line's first and last point sit on a time
// axis, in pixels: enough to clear the y tick labels and a data label over it.
const LINE_AXIS_INSET = 32

// Echarts' own `splitNumber` for a time axis. It divides the span by this to
// pick the tick interval, so a padded span has to be given more splits to keep
// the ticks as dense as the same data unpadded.
const TIME_AXIS_SPLIT_NUMBER = 6

export function buildAxisGrid(opts: {
  horizontal: boolean
  /** Title on the category axis, which only a horizontal chart draws inline. */
  xAxisTitle?: string
}) {
  const { horizontal, xAxisTitle } = opts

  return {
    top: 8,
    bottom: 0,
    left: EDGE_PAD,
    right: xAxisTitle && horizontal ? 24 : EDGE_PAD,
    // What `containLabel` did until echarts 6, plus the two things it never did:
    // it reserves on both dimensions, so the label at either end of a horizontal
    // axis stops overhanging the canvas, and `all` covers the axis name as well
    // as the labels. `same` reads the bounds off the rect above.
    outerBoundsMode: 'same',
    outerBoundsContain: 'all',
  }
}

/**
 * The axis the x column is drawn against, whichever of the three readings it
 * carries. One builder rather than one per type: they differ in how a tick
 * prints and in whether the values are a list or a scale, and nowhere else.
 */
export function buildXAxis(
  config: AxisChartBaseConfig,
  tokens: ChartTokens,
  opts: {
    categories: any[]
    horizontal: boolean
    isRTL: boolean
    /** Whether a time axis is padded at each end, as echarts only does for bars. */
    inset: boolean
    /** Plot width in pixels, when known. Decides how the labels are laid out. */
    width?: number
  },
) {
  const { categories, horizontal, isRTL, width } = opts
  const { type, timeGrain } = resolveXAxis(config, horizontal)
  const inset =
    type === 'time' && opts.inset
      ? timeInset(config, categories, width)
      : undefined
  const { rotate, labelWidth, step } = categoryLabelFit(config, {
    ...opts,
    type,
  })

  const axis = {
    type,
    // A quantity read along the plot is a position, not a magnitude: there is
    // no baseline to anchor to, so the scale follows the data the way both of
    // a scatter's do.
    ...(type === 'value'
      ? {
          scale: true,
          ...referenceLineExtent(config.referenceLines, 'x', false),
        }
      : {}),
    // RTL reads right-to-left along the horizontal axis; the vertical axis of a
    // horizontal bar chart is inverted so the first category sits on top.
    inverse: horizontal ? true : isRTL,
    position: horizontal ? (isRTL ? 'right' : 'left') : 'bottom',
    // A line's points sit in a half slot at each end as a bar does. A pixel pad
    // like the time axis' is out: echarts rounds a category `min` and `max`.
    ...(type === 'category' ? { data: categories, boundaryGap: true } : {}),
    ...(inset ? inset.extent : {}),
    name: config.xAxis.title || undefined,
    nameLocation: 'end',
    nameGap: 8,
    nameTextStyle: { color: tokens.axisTitle, fontSize: AXIS_LABEL_FONT_SIZE },
    splitLine: { show: false },
    // The baseline gets the same dotted hairline as the gridlines: it reads as
    // the zero line of that grid rather than as a frame around the plot.
    axisLine: {
      show: true,
      lineStyle: { color: tokens.gridline, ...DOTTED_LINE },
    },
    axisTick: { show: false },
    axisLabel: {
      show: true,
      // Labels thin themselves out as the plot narrows: echarts' own interval
      // picks every nth category, `hideOverlap` catches whatever still collides.
      hideOverlap: true,
      // The thinning counts from the first category, so the last one usually
      // goes unlabelled — which reads as a clipped axis. Pinning it drops its
      // neighbour instead. Not for time axes: their end is a round tick, not a
      // datapoint, so labelling it says nothing about where the series stops.
      ...(type === 'category' ? { showMaxLabel: true } : {}),
      margin: AXIS_LABEL_MARGIN,
      color: tokens.axisLabel,
      fontSize: AXIS_LABEL_FONT_SIZE,
      // The formatter does the shortening (echarts only ellipsises the end),
      // but the cap still has to be declared: it is what `containLabel`
      // reserves against, and it catches a label the estimate underread.
      ...(labelWidth ? { width: labelWidth, overflow: 'truncate' } : {}),
      // Left out entirely when the labels fit, so a flat axis carries no
      // rotation key at all.
      ...(rotate ? { rotate } : {}),
      ...(step ? { interval: thinnedInterval(categories.length, step) } : {}),
      ...xAxisLabelFormat(type, {
        tokens,
        timeGrain,
        labelWidth,
        dataRange: inset?.dataRange,
      }),
    },
  }

  return withShortenedFormat(
    mergeDeep(axis, config.xAxis.echartOptions),
    config,
    type,
    labelWidth,
  )
}

/**
 * An axis `format` reaches echarts as an `axisLabel.formatter` and replaces the
 * one built here, which would leave its labels to echarts' end ellipsis. The
 * caller's text is kept and shortened the way the built one is.
 */
function withShortenedFormat<A extends { axisLabel: Record<string, any> }>(
  axis: A,
  config: AxisChartBaseConfig,
  type: ResolvedXAxis['type'],
  labelWidth: number | undefined,
): A {
  const formatter = config.xAxis.echartOptions?.axisLabel?.formatter
  if (type !== 'category' || !labelWidth || typeof formatter !== 'function')
    return axis
  const label = drawnLabel(config, type)
  return mergeDeep(axis, {
    axisLabel: {
      formatter: (value: any, index: number) =>
        categoryLabel(label(value, index), labelWidth),
    },
  })
}

/**
 * A line's end points sit on the plot's edges, under the value axis' ticks. A
 * time axis cannot take a half slot, so it is padded by a fixed distance on
 * each side, whatever the span or the plot is wide. Echarts does this itself,
 * but only for bars it draws. A lone date has no span to pad, and an axis whose
 * caller set either end is theirs to lay out.
 *
 * `dataRange` is what the padding is not: the ticks that land in it say nothing
 * about the series, so they go unlabelled (see `xAxisLabelFormat`).
 */
function timeInset(config: AxisChartBaseConfig, values: any[], width?: number) {
  const { min, max } = config.xAxis.echartOptions ?? {}
  if (min !== undefined || max !== undefined) return undefined

  let first = Infinity
  let last = -Infinity
  for (const value of values) {
    // Read the way echarts reads the points, so the pad is measured from them.
    const time = dayjs(value).valueOf()
    if (time < first) first = time
    if (time > last) last = time
  }
  const plot = width ? plotWidth(config, width) : 0
  if (!(last > first) || plot <= 2 * LINE_AXIS_INSET) return undefined

  const padded = plot / (plot - 2 * LINE_AXIS_INSET)
  const pad = ((last - first) * (padded - 1)) / 2
  return {
    extent: {
      min: first - pad,
      max: last + pad,
      splitNumber: Math.round(TIME_AXIS_SPLIT_NUMBER * padded),
    },
    dataRange: [first, last] as const,
  }
}

/**
 * How a tick prints, which is most of what the three readings disagree about.
 * A value axis prints the compact tick the value axis on the other side of the
 * plot prints: both are numbers on a scale, and one chart should not round the
 * same magnitude two ways.
 */
function xAxisLabelFormat(
  type: ResolvedXAxis['type'],
  opts: {
    tokens: ChartTokens
    timeGrain?: TimeGrain
    labelWidth?: number
    /** A padded time axis labels only the ticks between these two. */
    dataRange?: readonly [number, number]
  },
) {
  if (type === 'time') {
    return {
      // echarts hands a time axis' formatter the tick's level, which is what
      // lets the year that opens a run of months read as its header rather
      // than as another tick. `primary` is echarts' own name for that level's
      // rich style.
      formatter: (value: any, _index: number, extra?: { level: number }) =>
        opts.dataRange &&
        (value < opts.dataRange[0] || value > opts.dataRange[1])
          ? ''
          : formatTimeAxisLabel(value, opts.timeGrain, extra?.level),
      rich: {
        primary: {
          color: opts.tokens.axisTitle,
          fontSize: AXIS_LABEL_FONT_SIZE,
          fontWeight: 600,
        },
      },
    }
  }

  if (type === 'value') {
    return { formatter: (value: number) => formatValue(value, 1, true) }
  }

  return {
    formatter: (value: any) =>
      categoryLabel(formatAxisValue(value, type), opts.labelWidth),
  }
}

type CategoryLabelFit = {
  /** Degrees the labels are turned by. 0 leaves them flat. */
  rotate: number
  /** What a label is shortened to, when anything caps it. */
  labelWidth?: number
  /** Every how many categories a label is drawn. Unset labels every one. */
  step?: number
}

/**
 * How the category labels are laid out. Legibility is the library's job, so
 * there is no angle prop: the labels are measured against the room they have
 * and the axis decides for itself.
 *
 * One rule decides it — show as much of a label as the space allows. Labels
 * that fit their slot are left alone. Once one does not, the axis takes
 * whichever layout carries more text: flat and shortened to the slot, or
 * tilted, which trades the slot for the depth below the axis. Wide slots keep
 * flat labels, because reading across beats reading up a diagonal; crowded ones
 * tilt, where a flat label would be down to a syllable.
 *
 * A tilt is bought to name every category, so it is only spent when it does:
 * the slot has to hold a tilted line and the same clear air a flat label keeps.
 * Past that, labels are dropped whichever way they lie, and a thinned axis
 * reads better flat. It then labels every few categories from the first to
 * the last, each label whole up to what a tilted one could carry.
 *
 * The whole axis takes one layout. Labels leaning two ways read as two axes.
 */
function categoryLabelFit(
  config: AxisChartBaseConfig,
  opts: {
    categories: any[]
    horizontal: boolean
    isRTL: boolean
    width?: number
    type: ResolvedXAxis['type']
  },
): CategoryLabelFit {
  const { type, horizontal, isRTL, width } = opts

  // Only a category axis draws a label per row, which is the crowding this
  // measures. A time or value axis picks its own ticks — it drops to a coarser
  // interval rather than crowd them — and both print something short: a round
  // number, or a levelled date whose bold year only heads a run of months
  // while it sits flat.
  if (type !== 'category') return { rotate: 0 }

  // A row chart's categories are already stacked one per line down the side,
  // so there is nothing for a tilt to buy. They stand in the way of the marks
  // instead, which is what the column cap is for.
  if (horizontal) return { rotate: 0, labelWidth: categoryLabelWidth(width) }

  const slot = categorySlotWidth(config, opts)
  const label = drawnLabel(config, type)
  if (!slot || fitsFlat(opts.categories, label, slot)) return { rotate: 0 }

  const flat = Math.floor(slot - CATEGORY_LABEL_GAP)
  const tilted = tiltedLabelWidth()
  if (flat >= tilted) return { rotate: 0, labelWidth: flat }

  // Tilted labels run parallel, so what separates two of them is the slot
  // measured across the diagonal.
  if (slot * TILT_SIN >= LABEL_LINE_HEIGHT + CATEGORY_LABEL_GAP) {
    return {
      // The tilt leans towards the value axis. Its column of ticks is width the
      // grid holds open, and nothing occupies it below the plot — which is
      // exactly where a tilted label reaches. RTL puts that column on the other
      // side, so the labels lean the other way.
      rotate: isRTL ? -TILT_ANGLE : TILT_ANGLE,
      labelWidth: tilted,
    }
  }

  const widest = opts.categories.reduce(
    (max: number, value, index) =>
      Math.max(
        max,
        estimateTextWidth(label(value, index), AXIS_LABEL_FONT_SIZE),
      ),
    0,
  )
  const drawn = Math.min(widest, tilted)
  // The labels at either end reach past their slots by half a label less half
  // a slot, and echarts narrows the plot to keep them on the canvas. Measured
  // against the slot before that, neighbours would collide and echarts would
  // drop the first label.
  const narrowed = slot - Math.max(0, drawn - slot) / opts.categories.length
  return {
    rotate: 0,
    labelWidth: widest > tilted ? tilted : undefined,
    step: Math.ceil((drawn + CATEGORY_LABEL_GAP) / narrowed),
  }
}

/**
 * Which categories a thinned axis labels: the first, the last, and as many as
 * fit between them at least a step apart, spread evenly. echarts' own
 * `interval` counts from the first and leaves the last to chance, which reads
 * as a clipped axis, and pinning the last to it leaves a hole before it.
 */
function thinnedInterval(count: number, step: number) {
  const last = count - 1
  const gaps = Math.max(1, Math.floor(last / step))
  const labelled = new Set(
    Array.from({ length: gaps + 1 }, (_, i) => Math.round((i * last) / gaps)),
  )
  return (index: number) => labelled.has(index)
}

/** The room the x axis has: the chart less its edge pad and the value axes. */
function plotWidth(config: AxisChartBaseConfig, width: number) {
  return width - 2 * EDGE_PAD - valueAxisReserve(config)
}

/**
 * The room one category gets along the axis, or undefined where there is
 * nothing to decide from: a chart that has not been measured, or one measured
 * at nothing. Only a column chart asks: a row chart's categories are stacked.
 */
function categorySlotWidth(
  config: AxisChartBaseConfig,
  opts: { categories: any[]; width?: number },
) {
  if (!opts.width || !opts.categories.length) return undefined

  const plot = plotWidth(config, opts.width)
  // A column chart's `boundaryGap` gives every category a slot of its own to
  // sit in the middle of.
  return plot > 0 ? plot / opts.categories.length : undefined
}

/**
 * The text a tick actually draws. An axis `format` reaches echarts as an
 * `axisLabel.formatter` (see `applyAxisFormatters`) and wins over the one built
 * here, so it is what decides the width: measuring the raw value instead would
 * tilt an axis whose labels the caller had already shortened.
 */
function drawnLabel(config: AxisChartBaseConfig, type: 'category') {
  const formatter = config.xAxis.echartOptions?.axisLabel?.formatter
  if (typeof formatter !== 'function') {
    return (value: any) => formatAxisValue(value, type)
  }
  return (value: any, index: number) => String(formatter(value, index) ?? '')
}

/** Whether every label draws inside its own slot with clear air either side. */
function fitsFlat(
  categories: any[],
  label: (value: any, index: number) => string,
  slot: number,
) {
  return categories.every(
    (value, index) =>
      estimateTextWidth(label(value, index), AXIS_LABEL_FONT_SIZE) +
        CATEGORY_LABEL_GAP <=
      slot,
  )
}

/**
 * How much text a tilted label may carry: the standing budget, turned into a
 * width along the diagonal it runs on.
 *
 * A second bound used to shorten it on a crowded axis — the room beside the
 * leading tick, so that one label would not overhang the canvas. echarts holds
 * that room open itself now (see `buildAxisGrid`), and length is all a tilted
 * label costs: two of them run parallel, so a long one reaches further down
 * rather than into its neighbour. Crowding no longer decides what a tilt can
 * say, which is why this takes no slot.
 */
function tiltedLabelWidth() {
  return Math.floor(
    (TILTED_LABEL_EXTENT - LABEL_LINE_HEIGHT * TILT_SIN) / TILT_SIN,
  )
}

/**
 * What the value axes take out of the width before the categories divide up
 * what is left: the widest tick each of them prints, and its margin.
 *
 * The ticks are echarts' to pick, so this prints the ends of the scale the way
 * the axis will and measures those. `formatValue` compresses a magnitude to a
 * few characters — `1.2M`, `450` — so a round tick between two ends is no wider
 * than the wider end. What is left is a layout decision and nothing more:
 * echarts reserves the room the labels actually need, so a few pixels out here
 * costs a tilt that could have stayed flat, never a clipped label.
 */
function valueAxisReserve(config: AxisChartBaseConfig): number {
  if (!hasSecondaryValueAxis(config))
    return tickColumnWidth(config, config.series, config.yAxis)

  const onY2 = (series: AxisChartSeriesConfig) => series.axis === 'y2'
  return (
    tickColumnWidth(
      config,
      config.series.filter((s) => !onY2(s)),
      config.yAxis,
    ) + tickColumnWidth(config, config.series.filter(onY2), config.y2Axis)
  )
}

/** The widest tick one value axis prints, from what it is asked to plot. */
function tickColumnWidth(
  config: AxisChartBaseConfig,
  series: AxisChartSeriesConfig[],
  axisConfig: ChartYAxisConfig | undefined,
): number {
  const extent = valueExtent(config.data ?? [], series)
  // An axis told where to start or stop prints ticks between those, whatever the
  // rows hold.
  const ends = [axisConfig?.min ?? extent.min, axisConfig?.max ?? extent.max]
  const tick = drawnTick(axisConfig)
  const widest = Math.max(
    ...ends.map((value) =>
      estimateTextWidth(tick(value), AXIS_LABEL_FONT_SIZE),
    ),
  )
  return Math.ceil(widest) + AXIS_LABEL_MARGIN
}

/**
 * The text a value-axis tick actually prints. An axis `format` reaches echarts as
 * an `axisLabel.formatter` (see `applyAxisFormatters`) and wins over the compact
 * number the axis would print itself, so it is what the column has to be read
 * from: a currency that spells out `₹ 1,234,567.00` holds open several times the
 * width of `1.2M`, and the categories only get what is left. Same rule as
 * `drawnLabel` on the other axis.
 */
function drawnTick(axisConfig: ChartYAxisConfig | undefined) {
  const formatter = axisConfig?.echartOptions?.axisLabel?.formatter
  if (typeof formatter !== 'function') {
    return (value: number) => formatValue(value, 1, true)
  }
  return (value: number) => String(formatter(value) ?? '')
}

function categoryLabelWidth(width?: number) {
  if (!width) return undefined
  return Math.max(
    MIN_CATEGORY_LABEL_WIDTH,
    Math.round(width * CATEGORY_LABEL_WIDTH_RATIO),
  )
}

function categoryLabel(label: string, labelWidth?: number) {
  if (!labelWidth) return label
  // zrender truncates against `width - 1`, not `width` (parseText.js), so a
  // label fitted to the full width can still get an end ellipsis of its own.
  return truncateMiddleToWidth(label, labelWidth - 1, AXIS_LABEL_FONT_SIZE)
}

/**
 * Whether the chart actually draws a second value axis. Read over *every*
 * series rather than the visible ones: switching the last y2 series off in the
 * legend should not pull an axis out from under the plot and reflow it.
 */
export function hasSecondaryValueAxis(
  config: AxisChartBaseConfig,
  horizontal = false,
): boolean {
  if (horizontal) return false
  return config.series.some((series) => series.axis === 'y2')
}

/** Which entry of the value-axis array a series is plotted against. */
export function valueAxisIndex(
  series: AxisChartSeriesConfig,
  hasSecondary: boolean,
): number {
  return hasSecondary && series.axis === 'y2' ? 1 : 0
}

/** The value axis, or both of them when a series sits on `y2`. */
export function buildValueAxes(
  config: AxisChartBaseConfig,
  tokens: ChartTokens,
  opts: {
    horizontal: boolean
    isRTL: boolean
    /** Series names the legend has switched off. See `emptyAxisExtent`. */
    hiddenSeries?: string[]
  },
) {
  const hidden = opts.hiddenSeries ?? []
  const secondary = hasSecondaryValueAxis(config, opts.horizontal)
  const onY2 = (series: AxisChartSeriesConfig) =>
    secondary && series.axis === 'y2'

  const lines = (axis: 'y' | 'y2') =>
    referenceLineExtent(config.referenceLines, axis, secondary)

  const primary = buildValueAxis(config.yAxis, tokens, {
    ...opts,
    lines: lines('y'),
    integer: holdsWholeNumbers(
      config.data ?? [],
      config.series.filter((s) => !onY2(s)).map((s) => s.name),
    ),
    empty: emptyAxisExtent(
      config,
      config.series.filter((s) => !onY2(s)),
      hidden,
      lines('y'),
    ),
  })
  if (!secondary) return primary
  return [
    primary,
    buildValueAxis(config.y2Axis, tokens, {
      ...opts,
      secondary: true,
      lines: lines('y2'),
      integer: holdsWholeNumbers(
        config.data ?? [],
        config.series.filter(onY2).map((s) => s.name),
      ),
      empty: emptyAxisExtent(
        config,
        config.series.filter(onY2),
        hidden,
        lines('y2'),
      ),
    }),
  ]
}

/**
 * The ends an axis holds while the legend has every one of its series switched
 * off, and `null` while it still draws one.
 *
 * echarts blanks an axis that no series feeds: no ticks, no labels, and with
 * them the gridlines the primary carries (see `buildValueAxis`). A dual-axis
 * chart reaches that state on one click, so the ends its own series reach are
 * handed over as fixed ones and the axis keeps the reading it had a moment
 * earlier.
 *
 * A live axis is echarts' to scale. It rounds the ends better than fixing them
 * does, and it is free to rescale to what is left on it.
 */
function emptyAxisExtent(
  config: AxisChartBaseConfig,
  series: AxisChartSeriesConfig[],
  hidden: string[],
  lines: { dataMin?: number; dataMax?: number },
): ValueExtent | null {
  if (!series.length) return null
  if (series.some((one) => !hidden.includes(one.name))) return null
  const { min, max } = valueExtent(config.data ?? [], series)
  // A value axis holds 0 unless told to `scale`, and none of these are, so the
  // ends have to reach it the way the live axis did.
  return niceExtent(
    Math.min(0, min, lines.dataMin ?? 0),
    Math.max(0, max, lines.dataMax ?? 0),
  )
}

export type ValueExtent = { min: number; max: number }

/**
 * Whether every value in these columns is a whole number: a count, which an
 * axis should not split into halves. Read over every series rather than the
 * visible ones, so switching one off in the legend does not re-tick the axis.
 */
export function holdsWholeNumbers(
  rows: Record<string, any>[],
  keys: string[],
): boolean {
  return rows.every((row) =>
    keys.every((key) => {
      const value = toNumber(row[key])
      return value === null || Number.isInteger(value)
    }),
  )
}

/**
 * The axis a reference line is read against. `'y2'` falls back to `'y'` on a
 * chart that draws one value axis, the same rule a series follows.
 */
export function referenceLineAxis(
  line: ReferenceLine,
  hasSecondaryValueAxis: boolean,
): 'x' | 'y' | 'y2' {
  if (line.axis === 'x') return 'x'
  return hasSecondaryValueAxis && line.axis === 'y2' ? 'y2' : 'y'
}

/**
 * The span the reference lines on one axis reach, as echarts' `dataMin` and
 * `dataMax`. echarts unions both into the extent the data reaches, so the axis
 * stretches to every line and still rounds its ends as it does for data.
 */
export function referenceLineExtent(
  lines: ReferenceLine[] | undefined,
  axis: 'x' | 'y' | 'y2',
  hasSecondaryValueAxis: boolean,
): { dataMin?: number; dataMax?: number } {
  const values: number[] = []
  for (const line of lines ?? []) {
    if (referenceLineAxis(line, hasSecondaryValueAxis) !== axis) continue
    const value = toNumber(line.value)
    if (value !== null) values.push(value)
  }
  if (!values.length) return {}
  return { dataMin: Math.min(...values), dataMax: Math.max(...values) }
}

/**
 * The low and the high a set of series reaches across the rows. Rows with
 * nothing numeric in them read as 0 to 0, which is the scale echarts draws for
 * them.
 */
export function valueExtent(
  rows: Record<string, any>[],
  series: AxisChartSeriesConfig[],
): ValueExtent {
  let low = Infinity
  let high = -Infinity
  for (const row of rows) {
    for (const one of series) {
      const value = toNumber(row[one.name])
      if (value === null) continue
      if (value < low) low = value
      if (value > high) high = value
    }
  }
  return { min: low === Infinity ? 0 : low, max: high === -Infinity ? 0 : high }
}

/** The steps a round axis interval is allowed to take, per power of ten. */
const NICE_STEPS = [1, 2, 2.5, 5, 10]

/**
 * The extent widened until both ends sit on a round interval. echarts does this
 * for an axis it scales itself; an axis handed a fixed `min` and `max` prints
 * exactly what it was given, and a scale running to 1743 in five steps reads as
 * noise.
 */
function niceExtent(min: number, max: number, splits = AXIS_SPLIT_NUMBER) {
  if (!(max > min)) return { min, max: min + 1 }
  const rough = (max - min) / splits
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step =
    (NICE_STEPS.find((s) => rough <= s * magnitude) ?? 10) * magnitude
  return {
    min: roundToStep(Math.floor(min / step) * step),
    max: roundToStep(Math.ceil(max / step) * step),
  }
}

/** Clears the float dust a multiple of 2.5 leaves behind: 0.30000000000000004. */
function roundToStep(value: number) {
  return Number(value.toPrecision(12))
}

/**
 * One value axis, from the axis config that describes it. It takes that config
 * rather than the chart's, so a plot with two value scales and no category axis
 * — the scatter — builds each of them the same way an axis chart builds its y.
 */
export function buildValueAxis(
  axisConfig: ChartYAxisConfig | undefined,
  tokens: ChartTokens,
  opts: {
    horizontal: boolean
    isRTL: boolean
    /** Drawn opposite the primary, and aligned to its ticks. */
    secondary?: boolean
    /** The ends to pin it to while nothing is drawn on it. See `emptyAxisExtent`. */
    empty?: ValueExtent | null
    /** The span its reference lines reach. See `referenceLineExtent`. */
    lines?: { dataMin?: number; dataMax?: number }
    /** Whether the values plotted on it are whole numbers. See `holdsWholeNumbers`. */
    integer?: boolean
  },
) {
  const { horizontal, isRTL, empty } = opts
  const secondary = Boolean(opts.secondary)
  const integer = axisConfig?.integer ?? opts.integer

  const axis = {
    type: 'value',
    inverse: horizontal ? isRTL : false,
    position: valueAxisPosition(horizontal, isRTL, secondary),
    // Both scales are picked so their ticks land on the same rows. Without it
    // the two sets of gridlines interleave and the plot reads as a mesh.
    alignTicks: secondary,
    // The value-axis title is chrome, not a mark: it is drawn as HTML above the
    // plot (see ChartContainer's `yAxisTitle`) so it lines up with the chart
    // title whichever way the bars run.
    min: axisConfig?.min ?? empty?.min,
    max: axisConfig?.max ?? empty?.max,
    ...opts.lines,
    // A floor on the tick interval, so it only reaches a scale echarts would
    // otherwise split below one.
    ...(integer ? { minInterval: 1 } : {}),
    // Gridlines carry the reading of the plot; the axis line itself is noise.
    // Only the primary draws them: with aligned ticks the second set lands on
    // the same rows, so it adds nothing but a doubled line.
    splitLine: {
      show: !secondary,
      lineStyle: { color: tokens.gridline, ...DOTTED_LINE },
    },
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      show: true,
      hideOverlap: true,
      // A value axis is read by its extremes, so the top (or right-hand) end of
      // the scale keeps its label even in a short plot.
      showMaxLabel: true,
      margin: AXIS_LABEL_MARGIN,
      color: tokens.axisLabel,
      // Dropped back rather than hidden: the numbers stay readable, and the
      // axis reads as belonging to the series the legend has switched off.
      ...(empty ? { opacity: EMPTY_AXIS_OPACITY } : {}),
      fontSize: AXIS_LABEL_FONT_SIZE,
      formatter: (value: number) => formatValue(value, 1, true),
    },
  }

  return mergeDeep(axis, axisConfig?.echartOptions)
}

/** The secondary axis takes the edge the primary left free. */
function valueAxisPosition(
  horizontal: boolean,
  isRTL: boolean,
  secondary: boolean,
) {
  if (horizontal) return 'bottom'
  if (isRTL) return secondary ? 'left' : 'right'
  return secondary ? 'right' : 'left'
}

export function toNumber(value: any): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return isNaN(parsed) ? null : parsed
}

function warn(message: string) {
  if (import.meta.env.DEV) console.warn(`[frappe-ui] ${message}`)
}
