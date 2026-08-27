import React, { useMemo } from "react";
import { BookOpen } from "lucide-react";
import LessonCard from "./LessonCard";
import EmptyState from "../common/EmptyState";

function formatDateHeader(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function stampParts(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return {
    day: d.getDate(),
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
  };
}

export default function ListView({ filtered, totalLessons, onEdit, onDelete }) {
  const listDates = useMemo(
    () => Array.from(new Set(filtered.map((l) => l.date))).sort((a, b) => (a < b ? 1 : -1)),
    [filtered]
  );

  if (listDates.length === 0) {
    return (
      <EmptyState
        Icon={BookOpen}
        message={
          totalLessons === 0
            ? "Your register is empty. Log today's lesson, or scan a page from your notebook, to get started."
            : "No lessons match this filter."
        }
      />
    );
  }

  return (
    <>
      {listDates.map((date) => {
        const { day, month } = stampParts(date);
        const entries = filtered.filter((l) => l.date === date);
        return (
          <div key={date} className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="stamp rounded-full w-14 h-14 flex flex-col items-center justify-center shrink-0 font-display bg-stone-50 dark:bg-stone-800">
                <span className="text-lg leading-none font-bold">{day}</span>
                <span className="text-[10px] tracking-widest leading-none mt-0.5">{month}</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-xs">{formatDateHeader(date)}</p>
            </div>
            <div className="space-y-2 ml-1">
              {entries.map((l) => (
                <LessonCard
                  key={l.id}
                  l={l}
                  onEdit={() => onEdit(l)}
                  onDelete={() => onDelete(l.id)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
