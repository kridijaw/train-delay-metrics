import { groupTitleParts } from "../lib/format";
import type { JourneyGroup } from "../lib/groupByStops";
import type { GroupDelays } from "./journey";
import { DelayCharts } from "./DelayCharts";
import { Legend } from "./Legend";
import { ResultsTable } from "./ResultsTable";

export interface GroupView {
  group: JourneyGroup;
  delays: GroupDelays | null;
}

interface Props {
  groups: GroupView[];
  threshold: number;
  windowText: string;
}

export function JourneyGroups({ groups, threshold, windowText }: Props) {
  return (
    <div class="groups">
      {groups.length > 0 && <Legend threshold={threshold} />}
      {groups.map(({ group, delays }, i) => {
        const key = group.evas.join(",");
        return (
          <details class="group" open key={key} data-testid="journey-group" data-group={key}>
            <summary>
              <h2>
                Group {i + 1}:{" "}
                {groupTitleParts(group).map((p, j) =>
                  p.eva ? (
                    <span class="eva" key={j}>
                      {p.text}
                    </span>
                  ) : (
                    p.text
                  ),
                )}
              </h2>
            </summary>
            <details class="trains">
              <summary>
                {group.trains.length} train{group.trains.length === 1 ? "" : "s"}
              </summary>
              <p>{group.trains.join(", ")}</p>
            </details>
            {delays === null ? (
              <p class="hint">Computing delays...</p>
            ) : delays.rows.length === 0 ? (
              <p class="hint">No trips found in the last {windowText}.</p>
            ) : (
              <>
                <ResultsTable groupKey={key} delays={delays} threshold={threshold} />
                <DelayCharts minutes={delays.minutes} months={delays.months} threshold={threshold} />
              </>
            )}
          </details>
        );
      })}
    </div>
  );
}
