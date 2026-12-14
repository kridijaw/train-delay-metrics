import { LOW_SAMPLE_TRIPS } from "../lib/format";

export function Legend({ threshold }: { threshold: number }) {
  return (
    <details class="legend" data-testid="legend">
      <summary>Columns</summary>
      <dl>
        <dt>Trips</dt>
        <dd>Trips that ran, one per train and day, counted at the last arrival at a To station.</dd>
        <dt>Cancel</dt>
        <dd>Canceled trips, counted the same way.</dd>
        <dt>Delay{threshold}+</dt>
        <dd>Trips that ran and arrived at least {threshold} minutes late.</dd>
        <dt>Prob%</dt>
        <dd>Delay{threshold}+ as a share of Trips.</dd>
        <dt>Prob%+C</dt>
        <dd>Delay{threshold}+ plus Cancel as a share of Trips plus Cancel.</dd>
        <dt>Peak D+C</dt>
        <dd>
          The weekday and time of day (From departure, or To arrival for a group with no From station) whose window of
          30 minutes either side holds the most delayed or canceled trips, then that window's share and count. Only days
          with both a From departure and a To arrival are counted, so the window can cover fewer trips than Trips.
        </dd>
        <dt>Muted rows</dt>
        <dd>Fewer than {LOW_SAMPLE_TRIPS} scheduled trips (Trips plus Cancel).</dd>
      </dl>
    </details>
  );
}
