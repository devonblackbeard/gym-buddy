import { useState } from "react";
import { api } from "../lib/api";
import { fromISO, toISO, todayISO } from "../lib/dates";
import { useLoad } from "../lib/hooks";
import { ChevronLeft, ChevronRight } from "./Icons";
import { Sheet } from "./Sheet";

interface Props {
  /** The day currently shown on the Workout tab ("YYYY-MM-DD"). */
  selected: string;
  onPick: (date: string) => void;
  onClose: () => void;
}

/** "YYYY-MM" shifted by whole months. */
function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return toISO(new Date(y, m - 1 + by, 1)).slice(0, 7);
}

// Sunday-first column headers in the user's language, e.g. S M T W T F S.
const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2026, 0, 4 + i).toLocaleDateString(undefined, { weekday: "narrow" }),
);

/** Month calendar: a dot marks each day with a logged workout. Tap a day to open it. */
export function CalendarSheet({ selected, onPick, onClose }: Props) {
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(selected.slice(0, 7));
  const { data, error, reload } = useLoad(() => api.calendar(month), [month]);
  // date → routine name ("" for a freestyle workout)
  const done = new Map((data?.workoutDays ?? []).map((d) => [d.date, d.routine ?? ""]));

  const first = fromISO(`${month}-01`);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];

  const title = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const count = data?.workoutDays.length ?? 0;

  return (
    <Sheet title="Calendar" onClose={onClose}>
      <div className="cal">
        <div className="cal-head">
          <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month">
            <ChevronLeft />
          </button>
          <h3 className="cal-title" aria-live="polite">{title}</h3>
          <button
            className="icon-btn"
            onClick={() => setMonth(shiftMonth(month, 1))}
            disabled={month >= thisMonth}
            aria-label="Next month"
          >
            <ChevronRight />
          </button>
        </div>

        <div className="cal-grid" role="grid" aria-busy={!data && !error}>
          {WEEKDAYS.map((w, i) => (
            <span key={i} className="cal-weekday" aria-hidden="true">{w}</span>
          ))}
          {cells.map((date, i) => {
            if (!date) return <span key={`blank-${i}`} />;
            const worked = done.has(date);
            const routine = done.get(date) ?? "";
            const classes = ["cal-day"];
            if (date === today) classes.push("is-today");
            if (date === selected) classes.push("is-selected");
            return (
              <button
                key={date}
                className={classes.join(" ")}
                disabled={date > today}
                onClick={() => onPick(date)}
                aria-label={`${fromISO(date).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}${worked ? `, ${routine || "workout"} logged` : ""}`}
                aria-current={date === selected ? "date" : undefined}
              >
                <span>{Number(date.slice(8))}</span>
                <i className={worked ? "cal-dot" : "cal-dot is-empty"} aria-hidden="true" />
                <small className="cal-routine" aria-hidden="true">{routine}</small>
              </button>
            );
          })}
        </div>

        {error ? (
          <div className="inline-error">
            {error} <button className="link-btn" onClick={reload}>Retry</button>
          </div>
        ) : (
          <p className="cal-summary">
            {data ? `${count} workout${count === 1 ? "" : "s"} this month` : " "}
          </p>
        )}
      </div>
    </Sheet>
  );
}
