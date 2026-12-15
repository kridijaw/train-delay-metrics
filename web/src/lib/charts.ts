import type { MinuteCount, MonthCount } from "../queries/delayCharts";

export function curveMaxMinutes(threshold: number): number {
  return Math.max(60, Math.ceil(threshold / 10) * 10);
}

export const ranTrips = (counts: readonly MinuteCount[]) => counts.reduce((n, c) => n + c.trips, 0);

// Prob% for every threshold 0..maxMinutes. A null delay never counts as late, as in delay_stats.sql.
export function exceedanceCurve(counts: readonly MinuteCount[], maxMinutes: number): number[] | null {
  const total = ranTrips(counts);
  if (total === 0) return null;
  const curve: number[] = [];
  for (let x = 0; x <= maxMinutes; x++) {
    let late = 0;
    for (const c of counts) if (c.delayMin !== null && c.delayMin >= x) late += c.trips;
    curve.push((100 * late) / total);
  }
  return curve;
}

export function nextMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

export interface MonthShare {
  month: string;
  share: number | null;
}

// Prob% per month from the first to the last month with rows; months below minTrips are gaps.
export function monthlyShares(counts: readonly MonthCount[], minTrips: number): MonthShare[] {
  if (counts.length === 0) return [];
  const byMonth = new Map(counts.map((c) => [c.month, c]));
  const last = counts[counts.length - 1].month;
  const out: MonthShare[] = [];
  for (let month = counts[0].month; month <= last; month = nextMonth(month)) {
    const c = byMonth.get(month);
    out.push({ month, share: c && c.totalTrips >= minTrips ? (100 * c.delayedTrips) / c.totalTrips : null });
  }
  return out;
}

export function percentTicks(max: number): number[] {
  const step = max <= 40 ? 10 : 20;
  const top = Math.min(100, Math.max(step, Math.ceil(max / step) * step));
  const ticks: number[] = [];
  for (let t = 0; t <= top; t += step) ticks.push(t);
  return ticks;
}

// Every k-th calendar month gets a label, with k the smallest of 1, 3, 6, 12 that fits maxLabels.
export function monthTickStep(monthCount: number, maxLabels: number): number {
  for (const k of [1, 3, 6, 12]) if (Math.ceil(monthCount / k) <= maxLabels) return k;
  return 12;
}

export function minuteTickStep(maxMinutes: number, maxLabels: number): number {
  for (const k of [10, 20, 30, 60]) if (Math.floor(maxMinutes / k) + 1 <= maxLabels) return k;
  return 120;
}
