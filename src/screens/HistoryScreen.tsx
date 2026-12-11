import { useState } from "react";
import type { DaySummary } from "../../shared/types";
import { AppBar } from "../components/AppBar";
import { CalendarView } from "../components/CalendarView";
import { RowSkeleton } from "../components/ExercisePicker";
import { Calendar, ChevronRight, Clock, List } from "../components/Icons";
import { api } from "../lib/api";
import { fromISO, monthLabel } from "../lib/dates";
import { useLoad } from "../lib/hooks";

type View = "list" | "calendar";
const VIEW_KEY = "gym-buddy:history-view";

function savedView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "calendar" ? "calendar" : "list";
  } catch {
    return "list";
  }
}

/** History tab: past workout days as a list or a month calendar (the choice is remembered). */
export function HistoryScreen({ onOpenDay }: { onOpenDay: (date: string) => void }) {
  const [view, setView] = useState<View>(savedView);

  const choose = (next: View) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // storage unavailable: the choice just won't be remembered
    }
  };

  return (
    <>
      <AppBar title="History" />
      <div className="topbar topbar-center">
        <div className="view-toggle" role="group" aria-label="History view">
          <button className={view === "list" ? "active" : ""} onClick={() => choose("list")} aria-pressed={view === "list"}>
            <List width={18} height={18} /> List
          </button>
          <button
            className={view === "calendar" ? "active" : ""}
            onClick={() => choose("calendar")}
            aria-pressed={view === "calendar"}
          >
            <Calendar width={18} height={18} /> Calendar
          </button>
        </div>
      </div>
      <main className={view === "calendar" ? "screen cal-screen no-scrollbar" : "screen"}>
        {view === "list" ? <HistoryList onOpenDay={onOpenDay} /> : <CalendarView onPick={onOpenDay} />}
      </main>
    </>
  );
}

function HistoryList({ onOpenDay }: { onOpenDay: (date: string) => void }) {
  const { data: days, error, reload } = useLoad(api.history, []);

  const months: { label: string; days: DaySummary[] }[] = [];
  for (const day of days ?? []) {
    const label = monthLabel(day.date);
    const current = months[months.length - 1];
    if (current?.label === label) current.days.push(day);
    else months.push({ label, days: [day] });
  }

  return (
    <>
      {error && (
        <div className="inline-error">
          {error} <button className="link-btn" onClick={reload}>Retry</button>
        </div>
      )}
      {!days && !error && <RowSkeleton rows={6} />}
      {days?.length === 0 && (
        <div className="empty">
          <div className="empty-icon"><Clock width={36} height={36} /></div>
          <h2>No workouts yet</h2>
          <p>Days you log sets on will show up here.</p>
        </div>
      )}
      {months.map((month) => (
        <section key={month.label}>
          <h3 className="section-label">{month.label}</h3>
          <ul className="list list-card">
            {month.days.map((day) => {
              const d = fromISO(day.date);
              return (
                <li key={day.date}>
                  <button className="list-row" onClick={() => onOpenDay(day.date)}>
                    <span className="date-badge">
                      <span>{d.toLocaleDateString(undefined, { weekday: "short" })}</span>
                      <strong>{d.getDate()}</strong>
                    </span>
                    <span className="row-main">
                      <span className="row-title">{day.plan ?? day.exercises.join(", ")}</span>
                      <span className="row-sub">
                        {day.plan ? `${day.exercises.join(", ")} · ` : `${day.exercises.length} exercise${day.exercises.length === 1 ? "" : "s"} · `}
                        {day.sets} set{day.sets === 1 ? "" : "s"}
                      </span>
                    </span>
                    <ChevronRight className="row-chevron" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
