// The `--chart-*` color tokens ship with the package: importing from
// `frappe-ui/charts` pulls in the ramps every chart draws from.
import './style.css'

export { default as AreaChart } from './AreaChart.vue'
export { default as BarChart } from './BarChart.vue'
export { default as CalendarHeatmapChart } from './CalendarHeatmapChart.vue'
export { default as DonutChart } from './DonutChart.vue'
export { default as FunnelChart } from './FunnelChart.vue'
export { default as HeatmapChart } from './HeatmapChart.vue'
export { default as LineChart } from './LineChart.vue'
export { default as NumberCard } from './NumberCard.vue'
export { default as PercentageBarChart } from './PercentageBarChart.vue'
export { default as SankeyChart } from './SankeyChart.vue'
export { default as ScatterChart } from './ScatterChart.vue'

// The parts around a plot: card, title and states, legend and tooltip. An app
// that draws its own plot uses these so it matches the other charts.
export { default as ChartCard } from './components/ChartCard.vue'
export { default as ChartContainer } from './components/ChartContainer.vue'
export { default as ChartLegend } from './components/ChartLegend.vue'
export { default as ChartTooltip } from './components/ChartTooltip.vue'

export { useChart, registerChartModules } from './core/useChart'
export type {
  ChartEventHandlers,
  UseChartArgs,
  UseChartReturn,
} from './core/useChart'

// The plot-area colors, for a plot an app draws itself. `resolveChartTokens`
// reads them once and stays internal: a plot that does not re-resolve on a
// theme flip is the bug the composable exists to prevent.
export { paletteColors, useChartTokens, type ChartTokens } from './tokens'

// How `NumberCard` reads and prints its delta, for a change shown outside the
// card, such as in a table cell, so it takes the card's arrow, color and text.
export {
  deltaDirection,
  deltaTone,
  formatCardDelta,
  type DeltaConfig,
  type DeltaDirection,
  type DeltaTone,
} from './numberCardFormat'

// Identity of the bucket `maxSeries` and `maxSlices` collapse their tail into,
// so a caller can style it without hardcoding the reserved key.
export { OTHERS_KEY } from './utils'

// The grain a time x axis is read at. The format helpers that consume it stay
// internal: they are the library's own printing, not a utility to build on.
export type { TimeGrain } from './format'

export type {
  AreaChartEmits,
  AreaChartProps,
  AreaChartSlots,
  AxisChartEmits,
  AxisChartProps,
  AxisChartSlots,
  BarChartEmits,
  BarChartProps,
  BarChartSlots,
  CalendarHeatmapChartEmits,
  CalendarHeatmapChartProps,
  CalendarHeatmapChartSlots,
  ChartActionsSlot,
  ChartBaseProps,
  ChartCardProps,
  ChartCardSlots,
  ChartCategoryFormatter,
  ChartContainerProps,
  ChartContainerSlots,
  ChartLegendEmits,
  ChartLegendProps,
  ChartStateSlots,
  ChartTitleSuffixSlot,
  ChartTooltipFormatter,
  ChartTooltipProps,
  ChartTooltipSlotProps,
  ChartTooltipSlots,
  ChartValueAxisOptions,
  ChartValueFormatter,
  ChartXAxisOptions,
  DonutChartEmits,
  DonutChartProps,
  DonutChartSlots,
  FunnelChartEmits,
  FunnelChartProps,
  FunnelChartSlots,
  HeatmapChartEmits,
  HeatmapChartProps,
  HeatmapChartSlots,
  LineChartEmits,
  LineChartProps,
  LineChartSlots,
  NumberCardProps,
  NumberCardSlots,
  PercentageBarChartEmits,
  PercentageBarChartProps,
  PercentageBarChartSlots,
  SankeyChartEmits,
  SankeyChartProps,
  SankeyChartSlots,
  ScatterChartEmits,
  ScatterChartProps,
  ScatterChartSlots,
  SeriesStyle,
} from './types'

// Only what the props, emits, slots and template refs above reach for; the
// config shapes the option builders read stay internal.
export type {
  AxisTitlePlacement,
  CalendarHeatmapCellEvent,
  CalendarHeatmapWeekStart,
  ChartDatapointEvent,
  ChartDir,
  ChartExposed,
  ChartLegendItem,
  ChartMark,
  ChartPalette,
  ChartPaletteName,
  ChartTooltipColumn,
  ChartTooltipItem,
  DonutSliceEvent,
  DonutVariant,
  EchartOptionsOverride,
  FunnelStageEvent,
  HeatmapAxisOptions,
  HeatmapCellEvent,
  HeatmapPalette,
  NumberCardProgress,
  NumberCardSparkline,
  ReferenceLine,
  ReferenceLineLabelPlacement,
  SankeyLinkEvent,
  SankeyNodeAlign,
  ScatterPointEvent,
  SliceOrder,
} from './types'
