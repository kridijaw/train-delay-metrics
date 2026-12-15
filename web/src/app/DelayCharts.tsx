import { useEffect, useRef, useState } from "preact/hooks";
import { curveMaxMinutes, exceedanceCurve, minuteTickStep, monthTickStep, monthlyShares, percentTicks, ranTrips } from "../lib/charts";
import { LOW_SAMPLE_TRIPS } from "../lib/format";
import type { MinuteCount, MonthCount } from "../queries/delayCharts";

interface Props {
  minutes: MinuteCount[];
  months: MonthCount[];
  threshold: number;
}

export function DelayCharts({ minutes, months, threshold }: Props) {
  const maxMinutes = curveMaxMinutes(threshold);
  const curve = exceedanceCurve(minutes, maxMinutes);
  if (curve === null || ranTrips(minutes) < LOW_SAMPLE_TRIPS) return null;
  const shares = monthlyShares(months, LOW_SAMPLE_TRIPS);

  return (
    <details class="charts" data-testid="group-charts">
      <summary>Charts</summary>
      <div class="chart-grid">
        <figure>
          <figcaption>Prob% at every delay threshold</figcaption>
          <LineChart
            label="Prob% at every delay threshold"
            values={curve}
            xTitle="Delay threshold (min)"
            tickLabel={(i, maxLabels) => (i % minuteTickStep(maxMinutes, maxLabels) === 0 ? String(i) : null)}
          />
        </figure>
        {shares.length > 0 && (
          <figure>
            <figcaption>Prob% by month</figcaption>
            <LineChart
              label={`Prob% by month, delay threshold ${threshold} min`}
              values={shares.map((s) => s.share)}
              tickLabel={(i, maxLabels) => {
                const k = monthTickStep(shares.length, maxLabels);
                const [y, m] = shares[i].month.split("-");
                if ((Number(m) - 1) % k !== 0) return null;
                return k === 12 ? y : shares[i].month;
              }}
            />
          </figure>
        )}
      </div>
    </details>
  );
}

const HEIGHT = 170;
const PAD = { left: 38, right: 10, top: 8, bottom: 22 };
const X_TITLE = 16;
const LABEL_WIDTH = 64;
const CHAR_HALF_WIDTH = 3.3;
const LABEL_GAP = 8;

interface ChartProps {
  label: string;
  values: (number | null)[];
  xTitle?: string;
  tickLabel(i: number, maxLabels: number): string | null;
}

function LineChart({ label, values, xTitle, tickLabel }: ChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const height = HEIGHT + (xTitle ? X_TITLE : 0);
  const plotW = width - PAD.left - PAD.right;
  const plotBottom = HEIGHT - PAD.bottom;
  const plotH = plotBottom - PAD.top;
  const yTicks = percentTicks(Math.max(0, ...values.map((v) => v ?? 0)));
  const yTop = yTicks[yTicks.length - 1];
  const x = (i: number) => PAD.left + (values.length === 1 ? plotW / 2 : (i * plotW) / (values.length - 1));
  const y = (v: number) => plotBottom - (v / yTop) * plotH;
  const maxLabels = Math.max(1, Math.floor(plotW / LABEL_WIDTH));

  const xTicks: { i: number; x: number; text: string; anchor: "start" | "middle" | "end" }[] = [];
  let lastRight = -Infinity;
  values.forEach((_, i) => {
    const text = tickLabel(i, maxLabels);
    if (text === null) return;
    const half = text.length * CHAR_HALF_WIDTH;
    const anchor = x(i) + half > width ? "end" : x(i) - half < PAD.left - LABEL_GAP ? "start" : "middle";
    const left = anchor === "end" ? x(i) - 2 * half : anchor === "start" ? x(i) : x(i) - half;
    if (left < lastRight + LABEL_GAP) return;
    lastRight = left + 2 * half;
    xTicks.push({ i, x: x(i), text, anchor });
  });

  let path = "";
  const lone: number[] = [];
  values.forEach((v, i) => {
    if (v === null) return;
    const prevGap = i === 0 || values[i - 1] === null;
    const nextGap = i === values.length - 1 || values[i + 1] === null;
    if (prevGap && nextGap) lone.push(i);
    path += `${prevGap ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
  });

  return (
    <div class="chart" ref={box}>
      {plotW > 0 && (
        <svg width={width} height={height} role="img" aria-label={label}>
          {yTicks.map((t) => (
            <g key={t}>
              <line class="grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
              <text class="tick" x={PAD.left - 6} y={y(t)} dy="0.32em" text-anchor="end">
                {t}%
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={t.i} class="tick" x={t.x} y={plotBottom + 15} text-anchor={t.anchor}>
              {t.text}
            </text>
          ))}
          {xTitle && (
            <text class="tick" x={PAD.left + plotW / 2} y={height - 3} text-anchor="middle">
              {xTitle}
            </text>
          )}
          <path class="line" d={path} />
          {lone.map((i) => (
            <circle key={i} class="dot" cx={x(i)} cy={y(values[i] as number)} r={4} />
          ))}
        </svg>
      )}
    </div>
  );
}
