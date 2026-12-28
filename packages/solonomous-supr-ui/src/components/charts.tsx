"use client"
import {
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { Button } from "./button"

import { toneColor, toneInk, type ChartTone } from "./sparkline"

// Compatibility: these live in `sparkline.tsx` (what KpiCard imports) and stay importable from here.
export { Sparkline, toneColor, toneInk, type ChartTone } from "./sparkline"

/**
 * Axis scale with round ticks (steps of 1, 2, 2.5 or 5 × 10^n), covering the data and always including zero: the
 * smallest round step that needs at most `target + 1` intervals, so the top tick sits close above the data.
 * Exported for tests and for apps that draw their own axes with the same steps.
 */
export function niceScale(
  values: readonly number[],
  target = 4
): { min: number; max: number; ticks: number[] } {
  const finite = values.filter(Number.isFinite)
  const lo = Math.min(0, ...finite)
  const top = Math.max(0, ...finite)
  const hi = top === lo ? lo + 1 : top // all zero (or no data): a 0…1 axis
  const intervals = Math.max(1, target)
  const mag = 10 ** Math.floor(Math.log10((hi - lo) / intervals))
  let step = 10 * mag
  let min = 0
  let max = 0
  for (const m of [1, 2, 2.5, 5, 10, 20]) {
    step = m * mag
    min = Math.floor(lo / step + 1e-9) * step
    max = Math.max(Math.ceil(hi / step - 1e-9) * step, min + step)
    if ((max - min) / step <= intervals + 1 + 1e-9) break
  }
  const ticks: number[] = []
  for (let i = 0; min + i * step <= max + step / 1e6; i++)
    ticks.push(Number((min + i * step).toPrecision(12)))
  return { min: ticks[0]!, max: ticks.at(-1)!, ticks }
}

const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2 })
const defaultFormat = (v: number) => numberFormat.format(v)

/** Short axis text: 1.2k, 3M, 0.25. */
function compact(v: number): string {
  const a = Math.abs(v)
  const r = (x: number) => String(Math.round(x * 100) / 100)
  if (a >= 1e6) return `${r(v / 1e6)}M`
  if (a >= 1e3) return `${r(v / 1e3)}k`
  return r(v)
}

export interface ChartSeries {
  name: string
  data: number[]
  tone?: ChartTone
}

/** A series of a `BarChart`: `null` where it has no value, which draws no bar and is not read. */
export interface BarChartSeries extends Omit<ChartSeries, "data"> {
  data: (number | null)[]
}

export interface ChartProps {
  series: ChartSeries[]
  labels: string[]
  height?: number
  className?: string
  /** Accessible name of the chart; defaults to the series names. */
  label?: string
  /** Visible legend (name + colour + line pattern / marker shape / fill pattern). Default: on when there is more than one series. */
  legend?: boolean
  /**
   * Accessible data alternative (CL-M7): `hidden` (default) = a visually hidden table screen readers can navigate;
   * `toggle` = a 'Show data table' button that reveals a visible table; `none` = no table (the label must summarise).
   */
  dataTable?: "hidden" | "toggle" | "none"
  /** Formats values in the tooltip, the point reader and the data table (default: grouped digits, up to 2 decimals). */
  formatValue?: (value: number) => string
  /**
   * Hover and keyboard read-out (default true): a crosshair + tooltip on pointer hover, and a focusable point reader
   * (`role="slider"`; Left/Right/Home/End move between labels, the value text is read, Escape hides the tooltip).
   */
  interactive?: boolean
  /** AreaChart only: point markers, a different shape per series. Default: on up to 24 labels. */
  points?: boolean
}

export interface BarChartProps extends Omit<ChartProps, "series" | "points"> {
  series: BarChartSeries[]
  /**
   * `grouped` (default): the series' bars stand side by side at each label. `single`: one bar in the middle of each
   * label, for series that share the labels between them (what was sold, then what is forecast); a label has a value in one
   * series, the others hold `null` there.
   */
  layout?: "grouped" | "single"
  /**
   * The most labels written along the x axis (default 12); every bar is still read out by its own label. With `narrow` and
   * `wide`, `narrow` counts where the chart itself is under 32rem wide, as on a phone.
   */
  maxLabels?: number | { narrow: number; wide: number }
}

/** Line patterns so series differ by more than colour (WCAG 1.4.1); the legend shows the same pattern. */
const DASH = [undefined, "6 4", "2 3", "8 3 2 3", "1 3", "10 4"] as const
/** Marker shapes, one per series (the legend shows the same shape). */
const SHAPES = [
  "circle",
  "square",
  "diamond",
  "triangle",
  "ring",
  "square-ring",
] as const
type Shape = (typeof SHAPES)[number]
/** Bar fills: the first series solid, the others hatched at different angles (WCAG 1.4.1); the legend shows the same fill. */
const HATCH = [null, 45, -45, 0, 90, 22] as const

const shapeClass: Record<Shape, string> = {
  circle: "rounded-full",
  square: "rounded-[1px]",
  diamond: "rotate-45 scale-90 rounded-[1px]",
  triangle: "scale-125 [clip-path:polygon(50%_0,100%_100%,0_100%)]",
  ring: "rounded-full border-2 border-current bg-surface!",
  "square-ring": "rounded-[1px] border-2 border-current bg-surface!",
}

function Marker({
  shape,
  color,
  size = 7,
  className,
  style,
}: {
  shape: Shape
  color: string
  size?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      aria-hidden="true"
      data-shape={shape}
      className={cn("block shrink-0", shapeClass[shape], className)}
      style={{ width: size, height: size, background: color, color, ...style }}
    />
  )
}

function chartName(
  series: BarChartSeries[],
  label: string | undefined,
  kind: string
) {
  return label ?? `${kind}: ${series.map((s) => s.name).join(", ")}`
}

function Legend({
  series,
  kind,
  markers,
  patternId,
}: {
  series: BarChartSeries[]
  kind: "line" | "bar"
  markers: boolean
  patternId: (si: number) => string | null
}) {
  return (
    <ul
      className="text-fg-muted mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs"
      aria-hidden="true"
    >
      {series.map((s, si) => {
        const color = toneInk(s.tone, si)
        const pattern = patternId(si)
        return (
          <li key={s.name} className="inline-flex items-center gap-1.5">
            {kind === "line" ? (
              <span className="relative inline-flex items-center">
                <svg
                  width="20"
                  height="8"
                  viewBox="0 0 20 8"
                  aria-hidden
                  className="shrink-0"
                >
                  <line
                    x1="1"
                    x2="19"
                    y1="4"
                    y2="4"
                    stroke={color}
                    strokeWidth="2"
                    strokeDasharray={DASH[si % DASH.length]}
                    strokeLinecap="round"
                  />
                </svg>
                {markers ? (
                  <Marker
                    shape={SHAPES[si % SHAPES.length]!}
                    color={color}
                    size={6}
                    className="absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px]"
                  />
                ) : null}
              </span>
            ) : (
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                aria-hidden
                className="shrink-0"
              >
                <rect
                  width="10"
                  height="10"
                  rx="2"
                  fill={pattern ? `url(#${pattern})` : color}
                />
              </svg>
            )}
            {s.name}
          </li>
        )
      })}
    </ul>
  )
}

function DataTableAlt({
  series,
  labels,
  caption,
  visible,
  format,
}: {
  series: BarChartSeries[]
  labels: string[]
  caption: string
  visible: boolean
  format: (v: number) => string
}) {
  return (
    <table
      data-slot="chart-data"
      className={
        visible ? "mt-3 w-full border-collapse text-left text-xs" : "sr-only"
      }
    >
      <caption className={visible ? "text-fg-muted pb-1 text-left" : undefined}>
        {caption}
      </caption>
      <thead>
        <tr
          className={
            visible ? "text-fg-muted border-b border-border" : undefined
          }
        >
          <th
            scope="col"
            className={visible ? "py-1 pr-3 font-medium" : undefined}
          >
            Label
          </th>
          {series.map((s) => (
            <th
              key={s.name}
              scope="col"
              className={
                visible ? "py-1 pr-3 text-right font-medium" : undefined
              }
            >
              {s.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {labels.map((l, i) => (
          <tr
            key={`${l}-${i}`}
            className={
              visible ? "border-b border-border last:border-0" : undefined
            }
          >
            <th
              scope="row"
              className={visible ? "text-fg py-1 pr-3 font-normal" : undefined}
            >
              {l}
            </th>
            {series.map((s) => {
              const v = s.data[i]
              return (
                <td
                  key={s.name}
                  className={
                    visible
                      ? "text-fg py-1 pr-3 text-right tabular-nums"
                      : undefined
                  }
                >
                  {v === undefined || v === null ? "" : format(v)}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Plot + legend + data alternative, shared by AreaChart and BarChart. */
function ChartFrame({
  children,
  series,
  labels,
  name,
  kind,
  legend,
  markers,
  patternId,
  dataTable = "hidden",
  format,
  className,
}: {
  children: ReactNode
  series: BarChartSeries[]
  labels: string[]
  name: string
  kind: "line" | "bar"
  legend?: boolean | undefined
  markers: boolean
  patternId: (si: number) => string | null
  dataTable?: ChartProps["dataTable"]
  format: (v: number) => string
  className?: string | undefined
}) {
  const [shown, setShown] = useState(false)
  const tableId = useId()
  return (
    <figure className={cn("m-0", className)} data-slot="chart">
      {children}
      {(legend ?? series.length > 1) ? (
        <Legend
          series={series}
          kind={kind}
          markers={markers}
          patternId={patternId}
        />
      ) : null}
      {dataTable === "toggle" ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="text-fg-muted mt-2"
            aria-expanded={shown}
            aria-controls={tableId}
            onClick={() => setShown((v) => !v)}
          >
            {shown ? "Hide data table" : "Show data table"}
          </Button>
          <div id={tableId} hidden={!shown}>
            <DataTableAlt
              series={series}
              labels={labels}
              caption={name}
              visible
              format={format}
            />
          </div>
        </>
      ) : dataTable === "hidden" ? (
        <DataTableAlt
          series={series}
          labels={labels}
          caption={name}
          visible={false}
          format={format}
        />
      ) : null}
    </figure>
  )
}

/*
 * The plot is an SVG stretched to the card width (preserveAspectRatio="none", so lines and bars fill any width), which
 * would also stretch SVG text and round markers. Axis text, markers and the tooltip are therefore HTML laid over the
 * plot: y labels in a fixed GUTTER, x positions as a fraction of the plot width, y in px (the viewBox height equals the
 * rendered height). All of it is aria-hidden; the data table and the point reader carry every value.
 */
const W = 600
const GUTTER = 44
const PAD = { l: 0, r: 8, t: 8, b: 22 }

/** Horizontal position of a fraction of the plot width as CSS (the plot starts right of the gutter). */
const leftAt = (fx: number) =>
  `calc(${GUTTER}px + (100% - ${GUTTER}px) * ${fx})`

/** Gridlines (inside the SVG), one per tick; the zero line is solid. */
function Grid({ ys, zeroY }: { ys: number[]; zeroY: number }) {
  return (
    <g>
      {ys.map((y) => (
        <line
          key={y}
          x1={PAD.l}
          x2={W - PAD.r}
          y1={y}
          y2={y}
          stroke="var(--sf-border)"
          strokeDasharray={Math.abs(y - zeroY) < 0.5 ? undefined : "2 4"}
        />
      ))}
    </g>
  )
}

/** Axis text as HTML over the plot. `xAt(i)` is the label's x in viewBox units (0…W); `slot` (viewBox units) caps a label's width. */
function AxisLabels({
  height,
  ticks,
  yOf,
  labels,
  xAt,
  every = 1,
  everyNarrow = every,
  slot,
}: {
  height: number
  ticks: number[]
  yOf: (v: number) => number
  labels: string[]
  xAt: (i: number) => number
  every?: number
  /** In a chart under 32rem wide; a multiple of `every`. */
  everyNarrow?: number
  slot: number
}) {
  const room = (n: number) => `calc((100% - ${GUTTER}px) * ${(slot * n) / W})`
  return (
    <div
      aria-hidden="true"
      className="text-fg-subtle @container pointer-events-none absolute inset-0 text-[10px] leading-none tabular-nums"
    >
      {ticks.map((t) => (
        <span
          key={t}
          data-slot="chart-y-label"
          className="absolute -translate-y-1/2 text-right"
          style={{ left: 0, width: GUTTER - 6, top: yOf(t) }}
        >
          {compact(t)}
        </span>
      ))}
      {labels.map((l, i) =>
        i % every === 0 ? (
          <span
            key={`${l}-${i}`}
            data-slot="chart-x-label"
            className={cn(
              "absolute max-w-(--chart-label-w) -translate-x-1/2 truncate text-center @max-lg:max-w-(--chart-label-narrow-w)",
              i % everyNarrow !== 0 && "@max-lg:hidden"
            )}
            style={
              {
                left: leftAt(xAt(i) / W),
                top: height - 14,
                "--chart-label-w": room(every),
                "--chart-label-narrow-w": room(everyNarrow),
              } as CSSProperties
            }
          >
            {l}
          </span>
        ) : null
      )}
    </div>
  )
}

/** Active-label state shared by both charts: pointer hover and the keyboard point reader. */
function useReadout(n: number) {
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const show = (i: number) => {
    setIndex(Math.max(0, Math.min(n - 1, i)))
    setShown(true)
  }
  return {
    index: Math.min(index, Math.max(0, n - 1)),
    shown: shown && n > 0,
    show,
    hide: () => setShown(false),
  }
}

/**
 * The interaction layer over the plot: hover picks the nearest label; the same element is the keyboard point reader
 * (APG slider: Left/Right/Up/Down step, Home/End jump; `aria-valuetext` reads the label and every series value).
 * Escape hides the tooltip without moving focus (WCAG 1.4.13).
 */
function PointReader({
  name,
  labels,
  series,
  xAt,
  height,
  readout,
  format,
}: {
  name: string
  labels: string[]
  series: BarChartSeries[]
  xAt: (i: number) => number
  height: number
  readout: ReturnType<typeof useReadout>
  format: (v: number) => string
}) {
  const n = labels.length
  const valueText = (i: number) => {
    const read = series.flatMap((s) => {
      const v = s.data[i]
      return v === null
        ? []
        : [`${s.name} ${v === undefined ? "no value" : format(v)}`]
    })
    return `${labels[i] ?? ""}: ${read.join(", ") || "no value"}`
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const fx = r.width > 0 ? ((e.clientX - r.left) / r.width) * W : 0
    let best = 0
    for (let i = 1; i < n; i++)
      if (Math.abs(xAt(i) - fx) < Math.abs(xAt(best) - fx)) best = i
    readout.show(best)
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
    }
    const by = step[e.key]
    if (by !== undefined) readout.show(readout.index + by)
    else if (e.key === "Home") readout.show(0)
    else if (e.key === "End") readout.show(n - 1)
    else if (e.key === "Escape" && readout.shown) readout.hide()
    else return
    e.preventDefault()
  }
  if (n === 0) return null
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`${name}: data points`}
      aria-orientation="horizontal"
      aria-valuemin={1}
      aria-valuemax={n}
      aria-valuenow={readout.index + 1}
      aria-valuetext={valueText(readout.index)}
      data-slot="chart-reader"
      onPointerMove={onPointerMove}
      onPointerLeave={readout.hide}
      onFocus={() => readout.show(readout.index)}
      onBlur={readout.hide}
      onKeyDown={onKeyDown}
      className="rounded-control absolute top-0 right-0 cursor-crosshair outline-none focus-visible:ring-2 focus-visible:ring-ring"
      style={{ left: GUTTER, height }}
    />
  )
}

/** Tooltip for the active label: the label and each series' value, with the series' legend mark. */
function ChartTooltip({
  label,
  series,
  index,
  fx,
  top,
  format,
  mark,
}: {
  label: string
  series: BarChartSeries[]
  index: number
  fx: number
  top: number
  format: (v: number) => string
  mark: (si: number) => ReactNode
}) {
  const flip = fx > 0.55
  return (
    <div
      aria-hidden="true"
      data-slot="chart-tooltip"
      className="rounded-control bg-overlay text-fg shadow-2 pointer-events-none absolute z-10 min-w-32 border border-border px-2.5 py-1.5 text-xs"
      style={{
        left: leftAt(fx),
        top,
        transform: flip ? "translateX(calc(-100% - 10px))" : "translateX(10px)",
      }}
    >
      <p className="mb-1 font-semibold">{label}</p>
      <ul className="flex flex-col gap-0.5">
        {series.map((s, si) =>
          s.data[index] === null ? null : (
            <li
              key={s.name}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              {mark(si)}
              <span className="text-fg-muted">{s.name}</span>
              <span className="ml-auto pl-3 font-medium tabular-nums">
                {s.data[index] === undefined ? "–" : format(s.data[index]!)}
              </span>
            </li>
          )
        )}
      </ul>
    </div>
  )
}

/**
 * Area chart (hand-written SVG, no chart library): round axis ticks, per-series line patterns and marker shapes, a
 * visible legend, hover + keyboard read-out, and a data table alternative.
 */
export function AreaChart({
  series,
  labels,
  height = 220,
  className,
  label,
  legend,
  dataTable,
  formatValue = defaultFormat,
  interactive = true,
  points,
}: ChartProps) {
  const gid = useId()
  const readout = useReadout(labels.length)
  const { min, max, ticks } = niceScale(series.flatMap((s) => s.data))
  const span = max - min || 1
  const ih = height - PAD.t - PAD.b
  const iw = W - PAD.l - PAD.r
  const n = Math.max(2, labels.length)
  const x = (i: number) => PAD.l + (i / (n - 1)) * iw
  const y = (v: number) => PAD.t + ih - ((v - min) / span) * ih
  const base = y(Math.max(min, 0))
  const name = chartName(series, label, "Area chart")
  const markers = points ?? labels.length <= 24
  const active = interactive && readout.shown ? readout.index : null
  return (
    <ChartFrame
      series={series}
      labels={labels}
      name={name}
      kind="line"
      legend={legend}
      markers={markers}
      patternId={() => null}
      dataTable={dataTable}
      format={formatValue}
      className={className}
    >
      <div className="relative" style={{ paddingLeft: GUTTER }}>
        <svg
          viewBox={`0 0 ${W} ${height}`}
          width="100%"
          height={height}
          preserveAspectRatio="none"
          role="img"
          aria-label={name}
          className="block"
        >
          <Grid ys={ticks.map(y)} zeroY={y(0)} />
          {series.map((s, si) => {
            const color = toneInk(s.tone, si)
            const line = s.data
              .map(
                (v, i) =>
                  `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`
              )
              .join(" ")
            // An empty series has no points to join: draw nothing rather than a path with no `M` command.
            if (s.data.length === 0) return <g key={s.name} />
            return (
              <g key={s.name}>
                <defs>
                  <linearGradient
                    id={`${gid}-${si}`}
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity="0.24" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`${line} L${x(s.data.length - 1)},${base} L${x(0)},${base} Z`}
                  fill={`url(#${gid}-${si})`}
                />
                <path
                  d={line}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeDasharray={DASH[si % DASH.length]}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )
          })}
          {active !== null ? (
            <line
              data-slot="chart-crosshair"
              x1={x(active)}
              x2={x(active)}
              y1={PAD.t}
              y2={PAD.t + ih}
              stroke="var(--sf-border-strong)"
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
        </svg>
        <AxisLabels
          height={height}
          ticks={ticks}
          yOf={y}
          labels={labels}
          xAt={x}
          every={Math.max(1, Math.ceil(labels.length / 8))}
          slot={iw / Math.max(1, n - 1)}
        />
        {markers || active !== null ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            data-slot="chart-markers"
          >
            {series.flatMap((s, si) =>
              s.data.map((v, i) =>
                markers || i === active ? (
                  <Marker
                    key={`${s.name}-${i}`}
                    shape={SHAPES[si % SHAPES.length]!}
                    color={toneInk(s.tone, si)}
                    size={i === active ? 10 : 7}
                    className="absolute -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_1.5px_var(--sf-surface)]"
                    style={{ left: leftAt(x(i) / W), top: y(v) }}
                  />
                ) : null
              )
            )}
          </div>
        ) : null}
        {active !== null ? (
          <ChartTooltip
            label={labels[active] ?? ""}
            series={series}
            index={active}
            fx={x(active) / W}
            top={PAD.t}
            format={formatValue}
            mark={(si) => (
              <Marker
                shape={SHAPES[si % SHAPES.length]!}
                color={toneInk(series[si]!.tone, si)}
                size={7}
              />
            )}
          />
        ) : null}
        {interactive ? (
          <PointReader
            name={name}
            labels={labels}
            series={series}
            xAt={x}
            height={height}
            readout={readout}
            format={formatValue}
          />
        ) : null}
      </div>
    </ChartFrame>
  )
}

/**
 * Bar chart (hand-written SVG), the series side by side or, with `layout="single"`, one bar per label: round axis ticks, solid/hatched fills per series, a visible legend for several
 * series, hover + keyboard read-out, labels truncated to their band, and a data table alternative.
 */
export function BarChart({
  series,
  labels,
  height = 220,
  className,
  label,
  legend,
  dataTable,
  formatValue = defaultFormat,
  interactive = true,
  layout = "grouped",
  maxLabels = 12,
}: BarChartProps) {
  const gid = useId()
  const readout = useReadout(labels.length)
  const { min, max, ticks } = niceScale(
    series.flatMap((s) => s.data.filter((v) => v !== null))
  )
  const span = max - min || 1
  const ih = height - PAD.t - PAD.b
  const iw = W - PAD.l - PAD.r
  const n = Math.max(1, labels.length)
  const band = iw / n
  const gap = band * 0.24
  const single = layout === "single"
  const most =
    typeof maxLabels === "number"
      ? { narrow: maxLabels, wide: maxLabels }
      : maxLabels
  const stepFor = (count: number) =>
    Math.max(1, Math.ceil(labels.length / Math.max(1, count)))
  const every = stepFor(most.wide)
  const bw = (band - gap) / (single ? 1 : Math.max(1, series.length))
  const y = (v: number) => PAD.t + ih - ((v - min) / span) * ih
  const y0 = y(0)
  const cx = (i: number) => PAD.l + i * band + band / 2
  const name = chartName(series, label, "Bar chart")
  const patternId = (si: number) =>
    HATCH[si % HATCH.length] === null ? null : `${gid}-hatch-${si}`
  const fill = (si: number) => {
    const p = patternId(si)
    return p ? `url(#${p})` : toneColor(series[si]!.tone, si)
  }
  const active = interactive && readout.shown ? readout.index : null
  return (
    <ChartFrame
      series={series}
      labels={labels}
      name={name}
      kind="bar"
      legend={legend}
      markers={false}
      patternId={patternId}
      dataTable={dataTable}
      format={formatValue}
      className={className}
    >
      <div className="relative" style={{ paddingLeft: GUTTER }}>
        <svg
          viewBox={`0 0 ${W} ${height}`}
          width="100%"
          height={height}
          preserveAspectRatio="none"
          role="img"
          aria-label={name}
          className="block"
        >
          <defs>
            {series.map((s, si) => {
              const angle = HATCH[si % HATCH.length]
              return angle === null || angle === undefined ? null : (
                <pattern
                  key={s.name}
                  id={`${gid}-hatch-${si}`}
                  patternUnits="userSpaceOnUse"
                  width="6"
                  height="6"
                  patternTransform={`rotate(${angle})`}
                >
                  <rect width="6" height="6" fill={toneColor(s.tone, si)} />
                  <rect
                    width="2.25"
                    height="6"
                    fill="var(--sf-surface)"
                    fillOpacity="0.6"
                  />
                </pattern>
              )
            })}
          </defs>
          {active !== null ? (
            <rect
              data-slot="chart-band"
              x={PAD.l + active * band}
              y={PAD.t}
              width={band}
              height={ih}
              rx="4"
              fill="var(--sf-surface-3)"
            />
          ) : null}
          <Grid ys={ticks.map(y)} zeroY={y0} />
          {series.map((s, si) =>
            s.data.map((v, i) => {
              if (v === null) return null
              const yy = y(v)
              return (
                <rect
                  key={`${s.name}-${i}`}
                  x={PAD.l + i * band + gap / 2 + (single ? 0 : si * bw)}
                  y={Math.min(yy, y0)}
                  width={Math.max(1, bw - 2)}
                  height={Math.abs(y0 - yy)}
                  rx="3"
                  fill={fill(si)}
                  stroke={toneInk(series[si]!.tone, si)}
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              )
            })
          )}
        </svg>
        <AxisLabels
          height={height}
          ticks={ticks}
          yOf={y}
          labels={labels}
          xAt={cx}
          every={every}
          everyNarrow={every * Math.ceil(stepFor(most.narrow) / every)}
          slot={band}
        />
        {active !== null ? (
          <ChartTooltip
            label={labels[active] ?? ""}
            series={series}
            index={active}
            fx={cx(active) / W}
            top={PAD.t}
            format={formatValue}
            mark={(si) => (
              <svg
                width="9"
                height="9"
                viewBox="0 0 10 10"
                aria-hidden
                className="shrink-0"
              >
                <rect width="10" height="10" rx="2" fill={fill(si)} />
              </svg>
            )}
          />
        ) : null}
        {interactive ? (
          <PointReader
            name={name}
            labels={labels}
            series={series}
            xAt={cx}
            height={height}
            readout={readout}
            format={formatValue}
          />
        ) : null}
      </div>
    </ChartFrame>
  )
}
