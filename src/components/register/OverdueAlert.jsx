import React from "react";
import { AlertTriangle } from "lucide-react";

export default React.memo(function OverdueAlert({ overdue }) {
  if (!overdue || overdue.length === 0) return null;

  return (
    <div className="mx-5 mt-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2 animate-fadeIn">
      <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-xs font-semibold">
        <AlertTriangle size={13} /> Not logged in over a week
      </div>
      <div className="mt-1 space-y-0.5">
        {overdue.slice(0, 3).map((o) => (
          <p key={o.cls + o.subject} className="text-amber-700 dark:text-amber-400 text-xs">
            {o.cls} · {o.subject} — {o.diffDays} days ago
          </p>
        ))}
        {overdue.length > 3 && (
          <p className="text-amber-600 dark:text-amber-500 text-xs">+{overdue.length - 3} more</p>
        )}
      </div>
    </div>
  );
});
