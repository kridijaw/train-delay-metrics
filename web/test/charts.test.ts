import { describe, expect, it } from "vitest";
import {
  curveMaxMinutes,
  exceedanceCurve,
  minuteTickStep,
  monthTickStep,
  monthlyShares,
  nextMonth,
  percentTicks,
} from "../src/lib/charts";

describe("exceedanceCurve", () => {
  it("gives the share of trips at least x minutes late for every x", () => {
    const curve = exceedanceCurve(
      [
        { delayMin: -2, trips: 1 },
        { delayMin: 0, trips: 1 },
        { delayMin: 3, trips: 1 },
        { delayMin: null, trips: 1 },
      ],
      4,
    );
    expect(curve).toEqual([50, 25, 25, 25, 0]);
  });

  it("is null without trips", () => {
    expect(exceedanceCurve([], 60)).toBeNull();
  });
});

describe("curveMaxMinutes", () => {
  it("covers at least an hour and always the threshold", () => {
    expect(curveMaxMinutes(20)).toBe(60);
    expect(curveMaxMinutes(61)).toBe(70);
  });
});

describe("monthlyShares", () => {
  it("fills missing months and gaps months below the minimum", () => {
    const shares = monthlyShares(
      [
        { month: "2025-11", totalTrips: 10, delayedTrips: 3 },
        { month: "2026-02", totalTrips: 9, delayedTrips: 9 },
        { month: "2026-03", totalTrips: 20, delayedTrips: 5 },
      ],
      10,
    );
    expect(shares).toEqual([
      { month: "2025-11", share: 30 },
      { month: "2025-12", share: null },
      { month: "2026-01", share: null },
      { month: "2026-02", share: null },
      { month: "2026-03", share: 25 },
    ]);
  });

  it("is empty without rows", () => {
    expect(monthlyShares([], 10)).toEqual([]);
  });
});

describe("ticks", () => {
  it("steps months", () => {
    expect(nextMonth("2025-12")).toBe("2026-01");
    expect(nextMonth("2026-09")).toBe("2026-10");
  });

  it("rounds the percent axis up to a clean top", () => {
    expect(percentTicks(0)).toEqual([0, 10]);
    expect(percentTicks(37.5)).toEqual([0, 10, 20, 30, 40]);
    expect(percentTicks(64)).toEqual([0, 20, 40, 60, 80]);
    expect(percentTicks(100)).toEqual([0, 20, 40, 60, 80, 100]);
  });

  it("labels fewer months and minutes as space shrinks", () => {
    expect(monthTickStep(8, 8)).toBe(1);
    expect(monthTickStep(24, 8)).toBe(3);
    expect(monthTickStep(29, 4)).toBe(12);
    expect(minuteTickStep(60, 7)).toBe(10);
    expect(minuteTickStep(60, 4)).toBe(20);
  });
});
