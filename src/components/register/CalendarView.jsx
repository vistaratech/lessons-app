import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import LessonCard from "./LessonCard";

function getMonthMatrix(year, month) {
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function dateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDateHeader(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function CalendarView({
  filtered,
  calYear,
  calMonth,
  setCalYear,
  setCalMonth,
  selectedDate,
  setSelectedDate,
  onEdit,
  onDelete,
}) {
  const monthWeeks = useMemo(() => getMonthMatrix(calYear, calMonth), [calYear, calMonth]);

  const countsByDate = useMemo(() => {
    const map = {};
    filtered.forEach((l) => {
      map[l.date] = (map[l.date] || 0) + 1;
    });
    return map;
  }, [filtered]);

  const selectedDayEntries = useMemo(
    () => filtered.filter((l) => l.date === selectedDate),
    [filtered, selectedDate]
  );

  function prevMonth() {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(calYear - 1);
    } else {
      setCalMonth(calMonth - 1);
    }
  }

  function nextMonth() {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(calYear + 1);
    } else {
      setCalMonth(calMonth + 1);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-1 text-slate-500 dark:text-slate-400" aria-label="Previous month">
          <ChevronLeft size={18} />
        </button>
        <p className="font-display text-lg text-emerald-900 dark:text-emerald-300">
          {new Date(calYear, calMonth, 1).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </p>
        <button onClick={nextMonth} className="p-1 text-slate-500 dark:text-slate-400" aria-label="Next month">
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-slate-400 dark:text-slate-500 mb-1">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      {monthWeeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 gap-1 mb-1">
          {week.map((day, di) => {
            if (!day) return <div key={di} />;
            const key = dateKey(calYear, calMonth, day);
            const count = countsByDate[key] || 0;
            const isSelected = key === selectedDate;
            const isToday = key === new Date().toISOString().slice(0, 10);
            return (
              <button
                key={di}
                onClick={() => setSelectedDate(key)}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs transition-colors ${
                  isSelected
                    ? "bg-emerald-800 text-white shadow-md"
                    : count > 0
                    ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300"
                    : "bg-white dark:bg-stone-700 text-slate-500 dark:text-slate-400"
                } ${isToday && !isSelected ? "ring-2 ring-emerald-400" : ""} border border-stone-200 dark:border-stone-600`}
                aria-label={`${day}, ${count} lessons`}
              >
                <span>{day}</span>
                {count > 0 && (
                  <span
                    className={`w-1 h-1 rounded-full mt-0.5 ${
                      isSelected ? "bg-white" : "bg-emerald-600 dark:bg-emerald-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      ))}

      <div className="mt-4">
        <p className="text-slate-500 dark:text-slate-400 text-xs mb-2">
          {formatDateHeader(selectedDate)}
        </p>
        {selectedDayEntries.length === 0 ? (
          <p className="text-slate-400 dark:text-slate-500 text-sm">No lessons logged this day.</p>
        ) : (
          <div className="space-y-2">
            {selectedDayEntries.map((l) => (
              <LessonCard key={l.id} l={l} onEdit={() => onEdit(l)} onDelete={() => onDelete(l.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
