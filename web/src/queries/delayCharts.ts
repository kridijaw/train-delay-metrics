import type { Db } from "../db/types";
import { query } from "../sql/query";
import { delayBase, type RunManyOptions } from "./delayStats";
import { toNumber } from "./params";

export interface MinuteCount {
  delayMin: number | null;
  trips: number;
}

export interface MonthCount {
  month: string;
  totalTrips: number;
  delayedTrips: number;
}

// Trips that ran per delay minute, pooled over opts.trainNames, from the same base as runMany.
export async function delayByMinute(db: Db, opts: RunManyOptions): Promise<MinuteCount[]> {
  const { base, params } = delayBase(opts);
  const rows = await query(db, [base, "delay_by_minute"], params);
  return rows.map((r) => ({
    delayMin: r.delay_in_min === null || r.delay_in_min === undefined ? null : Number(r.delay_in_min),
    trips: toNumber(r.trips),
  }));
}

// Trips that ran and delayed trips per arrival month (YYYY-MM), pooled over opts.trainNames.
export async function delayByMonth(db: Db, opts: RunManyOptions): Promise<MonthCount[]> {
  const { base, params } = delayBase(opts);
  const rows = await query(db, [base, "delay_by_month"], params);
  return rows.map((r) => ({
    month: String(r.month),
    totalTrips: toNumber(r.total_trips),
    delayedTrips: toNumber(r.delayed_trips),
  }));
}
