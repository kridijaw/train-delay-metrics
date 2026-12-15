import { barPercent, formatPercent, isLowSample, peakSample } from "../lib/format";
import type { GroupDelays } from "./journey";

interface Props {
  groupKey: string;
  delays: GroupDelays;
  threshold: number;
}

export function ResultsTable({ groupKey, delays, threshold }: Props) {
  return (
    <div class="table-scroll">
      <table class="results">
        <thead>
          <tr>
            <th class="train">Train</th>
            <th>Trips</th>
            <th>Cancel</th>
            <th>Delay{threshold}+</th>
            <th>Prob%</th>
            <th>Prob%+C</th>
            <th class="peak">{delays.timeSource === "arr" ? "Arr" : "Dep"} Peak D+C</th>
          </tr>
        </thead>
        <tbody>
          {delays.rows.map((r) => {
            const sample = peakSample(r.peak);
            return (
              <tr
                key={r.trainName}
                class={isLowSample(r) ? "low" : undefined}
                data-testid="result-row"
                data-group={groupKey}
                data-train={r.trainName}
                data-trips={r.totalTrips}
                data-cancel={r.canceledTrips}
                data-delayed={r.delayedTrips}
                data-peak={r.peakCell}
              >
                <td class="train">{r.trainName}</td>
                <td>{r.totalTrips}</td>
                <td>{r.canceledTrips}</td>
                <td>{r.delayedTrips}</td>
                <td class="pct" style={`--p:${barPercent(r.delayPercentage)}%`}>
                  {formatPercent(r.delayPercentage)}
                </td>
                <td class="pct" style={`--p:${barPercent(r.delayOrCancelPercentage)}%`}>
                  {formatPercent(r.delayOrCancelPercentage)}
                </td>
                <td class="peak">
                  {r.peakCell}
                  {sample !== null && <span class="peak-n">{sample}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
