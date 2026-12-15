import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { exceedanceCurve } from "../src/lib/charts";
import { delayByMinute, delayByMonth } from "../src/queries/delayCharts";
import { run } from "../src/queries/delayStats";
import { withFixture, type NodeDb } from "./nodeDb";

describe("chart queries (spec/fixtures/query_events.sql)", () => {
  let db: NodeDb;
  let cleanup: () => void;

  beforeAll(async () => {
    ({ db, cleanup } = await withFixture("query_events"));
  });
  afterAll(() => cleanup());

  const opts = { trainNames: ["ICE 802"], stationEvas: ["8000105"], thresholdMinutes: 20, monthsBack: 36 };

  it("agrees with delay_stats at the threshold", async () => {
    const stats = await run(db, { trainName: "ICE 802", stationEva: "8000105", thresholdMinutes: 20, monthsBack: 36 });
    const minutes = await delayByMinute(db, opts);
    const months = await delayByMonth(db, opts);

    expect(minutes.reduce((n, m) => n + m.trips, 0)).toBe(stats.totalTrips);
    expect(exceedanceCurve(minutes, 60)![20]).toBeCloseTo(stats.delayPercentage!, 9);
    expect(months.reduce((n, m) => n + m.totalTrips, 0)).toBe(stats.totalTrips);
    expect(months.reduce((n, m) => n + m.delayedTrips, 0)).toBe(stats.delayedTrips);
    expect(months.every((m) => /^\d{4}-\d{2}$/.test(m.month))).toBe(true);
  });
});
