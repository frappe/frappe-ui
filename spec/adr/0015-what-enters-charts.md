# ADR-0015 — What enters the chart family

**Status:** Accepted
**Date:** 2026-08-05

## Context

Insights is the first large consumer of `frappe-ui/charts`. An audit on
2026-08-05 compared `src/charts` against `insights/frontend/src2/charts`
(`helpers.ts`, `chart.ts`, `types/chart.types.ts`) and produced a gap list.

A gap list is not a work list. Insights supplies the cases. The conventions and
the rule in [charts.md](../charts.md) decide them. This ADR records how each
case was decided, so a later request for the same feature is answered from the
record instead of re-argued.

Insights stores every chart config in the database, one row per workbook chart.
A rename here becomes a data patch there. The names below were settled before
Insights migrated.

Insights then moved every one of its chart types onto v2, on 2026-08-09. Running
the family behind a real consumer produced a second, shorter list of five. Two
of them are about a seam an audit of two prop lists could not see — what it
costs an app to reach the chrome — and those belong to the plot-and-chrome
contract in [charts.md](../charts.md) rather than here. The other three are
decided below, by the same rule, and are marked as second-pass entries.

**Names since renamed (2026-09-12).** The reasoning below is recorded as it
stood. Three of the props it names have moved: `showInlineLabels` on the donut
and `showValues` on the heatmap are both `showDataLabels`, the one name the
family uses for a data label, and the funnel's `showPercentages` is removed
because a funnel always prints its conversion rates. The decisions are
unchanged — what entered still entered. See the
[RC API audit](https://github.com/frappe/frappe-ui/issues/1139), item 4.

## Decision

### Enters

| Feature | Shape | Follows from |
| --- | --- | --- |
| Combo series | `seriesConfig[key].type: 'bar' \| 'line' \| 'area'` | Convention 4. One mechanism covers combo charts, per-series `show_area`, and the `LineChart` / `AreaChart` split. |
| Reference lines | `referenceLines` on axis charts | Convention 1. A target or a threshold is a statement about the data. |
| 100% stacked | `stacked: boolean \| 'normalized'` | Conventions 1 and 4. Reading a share instead of a total is a meaning. It extends `stacked` rather than adding a second boolean beside it. |
| Series cap | `maxSeries` | Conventions 3 and 4. A grouping column with 200 values produces an unreadable chart, and `maxSlices` already solves the same problem for the donut. |
| Scatter | `ScatterChart`, with an optional size measure | Convention 1. It is a way to read two measures against each other. With `referenceLines` it also covers Insights' quadrant lines, so no `show_quadrants` prop. |
| Sankey | `SankeyChart` | Convention 1. A flow between a source and a target is a reading of the data. |
| Percentage bar | `PercentageBarChart`, taking the rows and props of `DonutChart` | Conventions 1 and 4. A share of a total is a reading of the data, and the ring and the bar read it from the same rows. So `maxSlices`, `hiddenSlices` and `colors` mean the same on both, and a breakdown moves between them with its props. |
| Numeric x axis | `xAxis.type: 'value'` | Convention 1. Reading a measure against a quantity — conversion against discount, revenue against distance — is a statement about the data, the same one `'time'` already makes about a date. It is a third reading of the x column the axis is typed with, not a prop beside it, and the caller still says only what the column means. |
| Series axis (3rd pass, 2026-09-21) | `y2`, a column prop beside `y` | Convention 4, read from the caller's side. The column props pair with the axis options — `x`/`xAxis`, `y`/`yAxis`, `y2`/`y2Axis` — so which scale a column is measured against is said where the column is named. It replaces `seriesConfig[key].axis`, which the 2nd pass had put in its place — see Leaves. |
| Scatter point labels (2nd pass) | `showDataLabels` on `ScatterChart` | Convention 4. A donut prints `showInlineLabels` and an axis series prints `showDataLabels`, so a scatter that cannot name its points is the odd one out. It prints the `label` column: both measures are already on the axes. |
| `NumberCard` value color (2nd pass) | `color` on `NumberCardProps` | Consistency, against convention 2. See below. |
| `NumberCard` progress (4th pass, 2026-10-19) | `progress: { value, color? }` on `NumberCardProps` | Convention 1. How far a reading has come towards a whole is a reading of the data. The caller passes `value` as a percent, by convention 5: the library does not compute the caller's numbers. It is not derived from `target`, because a percent reading such as disk used has a whole of 100% and no target. |
| `NumberCard` delta helpers (5th pass, 2026-12-09) | `deltaDirection`, `deltaTone`, `formatCardDelta` and `DeltaConfig` from `frappe-ui/charts` | Conventions 2 and 4. A table that prints a number with its change reads that change the way the card does: the same flat rule, the same good-or-bad flip for `negativeIsBetter`, the same unsigned text. Exported rather than copied, so there is one reading of a delta. By convention 5 the caller still computes the delta; the helpers only read it. The other format helpers stay internal. |

Reference lines have an internal rule that is not API: each line is hosted on
its own empty series, one per axis, so a legend toggle cannot remove the line
and a dual-axis chart puts each line on the right scale. Insights'
`getReferenceLineSeries` is the precedent.

`NumberCard`'s `color` is the closest call on either list. Convention 2 owns the
look, and the ink a number is printed in is decoration with no reading attached.
What admits it is that v2 already takes a caller's color wherever a mark carries
identity — `SeriesStyle.color`, `palette`, an explicit slice list,
`NumberCardSparkline.color` — and a KPI value is a mark. The card accepted a
color for the sparkline drawn under the reading and refused one for the reading
itself. It is one color for one mark: it does not restyle the card, and the
delta keeps the tone that says which way the number moved. The
`number_columns` ruling further down assumes it, too — an app laying out one
card per column has to be able to color each one.

### Solved without a prop

Convention 3 turns two requested options into library work.

- **X axis label angle.** Insights exposes `label_rotation`, clamped to 0–90
  degrees. The library measures text through `measureText.ts` and rotates or
  skips the labels when they do not fit. Every app gets legible axes and nobody
  sets an angle.
- **Small funnel stages.** Insights scales stage width by the square root of the
  value so small stages stay visible. The library enforces a minimum readable
  stage width instead. Same result, no scale menu, and the other stages keep
  their true proportion.

### Stays out

- **`overlap`** — bars sharing an x slot through `barGap: '-100%'`. Convention
  1: a renderer instruction. It goes through the per-series `echartOptions`
  merge.
- **Donut `legend_position`** — convention 2. Where the legend sits is the
  library's decision.
- **`hide_from_chart`** — a series that stays in the data and the tooltip, draws
  at zero opacity, and keeps its legend entry. Convention 4: the family already
  owns this concept as `v-model:hiddenSeries`. An app maps onto it or drops the
  behavior.
- **`comparison`** — Insights derives the delta from a date column. Convention
  5: the library takes a delta the caller computed.
- **Funnel measures mode** — Insights reads one row and treats each measure as a
  stage. Convention 5: that is a data shape, not a chart. The library takes the
  grouped shape, a label column and a value column per row. The caller reshapes.
- **`NumberCard` multiple values** — `number_columns` is an array with
  per-column prefix, suffix, decimals, shorten, and color. Convention 2: that is
  a layout. The app lays out the values and puts one `NumberCard` behind each,
  with `:card="false"`.
- **Table** — a pivot grid with row and column dimensions, totals, conditional
  formatting, sticky columns, column widths, and text wrap.
  `TableChartConfig` carries 12 keys. Nothing in it maps a value to a visual
  property, so it is not a plot. If frappe-ui ships it, it ships as a DataTable.
- **Map** — a choropleth over world or India GeoJSON, with Jenks natural-breaks
  classification into 5 buckets, a piecewise `visualMap`, and a region-name
  mapping table. A choropleth is a real chart. It stays out because it needs a
  geography layer the library does not own: an external GeoJSON, name resolution
  for unmatched regions, and a classification step. That is data cleaning, not
  rendering. If the library ever owns that layer, Map enters. The count of apps
  asking for it was never the reason.

### Leaves

- **`seriesConfig[key].axis`** (3rd pass, 2026-09-21) — which value axis a series is measured against, set per series. The 2nd pass put it in place of `y2` on three grounds, and this pass reverses that. Two spellings of one idea: still true, so one of them goes, and `axis` is the one. The precedence rule the pair needed goes with it, and a stale `axis` in a saved config is dropped before it reaches the series. A column changing color when it moves to the second axis: series draw and take palette slots in `y` order then `y2` order, so the last `y` column keeps its slot and any other does not. That cost is accepted. What decided it is how a chart reads when written by hand. `axis` spread a two-axis chart over `y`, two `seriesConfig` keys and `y2Axis`, and left `y2Axis` as the one axis option with no column prop beside it. `y2Axis` stays: it configures the axis, and one axis is one thing.

### Not a gap: the adapter layer

Insights configs reference columns through `Dimension` and `Measure` objects,
and Insights pivots wide before it plots. Library props take plain row keys and
read long data through the `splitBy` prop. Insights needs a mapping layer
whatever the library does, and convention 5 puts that layer in the app. Library
props are not shaped around a stored config format.

### Not a gap: already present

`horizontal` covers the Row chart. `stacked`, dual axis through `align`,
`series` grouping, `smooth`, `showDataPoints`, `showDataLabels`, `min`/`max`,
`maxSlices`, `showInlineLabels`, `sparkline`, `compact`, `precision`, and
`timeGrain` all exist, as do the heatmap, the empty and loading and error
states, theme-reactive palettes, HTML tooltips with slots, and typed events.

### Not a gap any more: four props left before 1.0.0 (2026-09-12)

Convention 2 reads on the way out as well. Each of these named a renderer
setting rather than a reading of the data, and each is breaking to remove after
the tag.

- `SeriesStyle.lineWidth` is stroke weight, which the library decides once for
  every line it draws. `echartOptions: { lineStyle: { width } }` sets it per
  series.
- `fillOpacity`, chart-level and per-series, handed a caller the alpha the
  library already decides twice over: a fading gradient for a free area, a solid
  wash for a banded one. `echartOptions: { areaStyle: { opacity } }` sets it per
  series.
- `SeriesStyle.lineType` offered three textures where the meaning that survives
  is "this line is a comparison or a projection". It is `dashed?: boolean`, the
  shape and the dash `ReferenceLine.dashed` already uses.
- `SankeyChartProps.orient` was echarts' own key and value set for what
  `BarChart` spells `horizontal?: boolean`. It is `vertical?: boolean`.
  `nodeAlign` stays: which end a node with nothing leaving it sits at is a
  reading of the flow.

### Stays in: four looks read once more before 1.0.0 (2026-09-12)

The same reading of convention 2 was run over what the family already ships.
These four stay, and the reason is recorded here so the question is closed for
1.x.

- `ReferenceLine.color` stays. A reference line is furniture and carries no
  identity, so the identity argument above does not admit it. What does is that
  a chart carries several rules at once — a target, a threshold, last year's
  average — and the color is what says which line is which.
- `smooth` stays. A curve says the measure runs between the points and a
  straight join says the points are all that was measured, so it reads the data
  and not only the stroke.
- `showDataPoints` stays. The marks say where a measurement was taken, which a
  dense line otherwise hides.
- Donut `variant` stays. `'half'` is a look, admitted because it already ships
  and is named in `DonutChart.md`. Removing it after the tag is breaking, so it
  is closed rather than argued.

## Consequences

These decisions fell out of the work and answer questions this record raised.

- **A reference line stretches the value axis it sits on.** This reverses the
  first answer, that a target far outside the data flattens the data it is read
  against. A clipped target is worse: a goal that is not drawn reads as no goal,
  and frappe-charts, which desk moves off, always drew it. A caller who would
  rather keep the data tall sets `yAxis.min` or `max`, which the line does not
  move, and the line beyond it is clipped.
- **`maxSeries` has no default.** A ring cannot show 20 arcs, so `maxSlices`
  defaults. An axis chart with 20 series is legible enough that a default would
  silently redraw every existing long-data chart.
- **A long-data series cannot reach the second axis.** `y2` names columns, and long data has none to name — the series come out of the `splitBy` column — so a grouped chart cannot put one group on its own scale. `splitBy` splits `y` only, and a `y2` column beside it draws as one unsplit series, read from the first row at each `x`. The 2nd pass had closed this by keying the axis by series identity. The 3rd pass reopens it knowingly.
- **`NumberCard` prints through `format`.** `compact` and `precision` named in
  the "already present" list above left before 1.0.0: they were a second
  formatting mechanism beside the `ChartValueFormatter` every other chart takes,
  which `spec/charts.md` already promised the card.
- **A numeric x axis is asked for, never inferred.** `'time'` is inferred
  because a column of dates is a column of dates. A column of numbers is as
  often a list of categories — quarters, store numbers, shirt sizes — so
  inferring the scale would re-space charts nobody touched. `horizontal` ignores
  the setting and says so in a dev-mode warning: it gives the x column the
  vertical axis, where a bar is sized from the slot it stands in.

One case is still open. **`show_scrollbar`** is a `dataZoom` slider. Insights
reflows the grid and the legend to make room, and the orientation follows the
Row chart. Panning a wide series is a reading of the data, so convention 1
admits it. Convention 2 is the open question, because the reflow moves chrome
the library owns.
