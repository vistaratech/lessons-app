import React from "react";
import { Pencil, Trash2 } from "lucide-react";

export default React.memo(function LessonCard({ l, onEdit, onDelete }) {
  return (
    <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-3.5 shadow-sm active:scale-[0.98] transition-transform">
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-1.5 flex-wrap">
          <span className="text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 rounded-full px-2 py-0.5">
            {l.cls}
          </span>
          <span className="text-xs font-semibold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 rounded-full px-2 py-0.5">
            {l.subject}
          </span>
          {l.hw && (
            <span className="text-xs font-semibold bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-300 rounded-full px-2 py-0.5">
              HW
            </span>
          )}
          {l.test && (
            <span className="text-xs font-semibold bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 rounded-full px-2 py-0.5">
              Test
            </span>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 p-1 transition-colors"
            aria-label="Edit lesson"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            className="text-slate-400 hover:text-red-700 dark:hover:text-red-400 p-1 transition-colors"
            aria-label="Delete lesson"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
      <p className="text-slate-800 dark:text-slate-100 font-semibold text-sm mt-2">{l.topic}</p>
      {l.notes && (
        <p
          className="text-slate-500 dark:text-slate-400 text-xs mt-1"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {l.notes}
        </p>
      )}
    </div>
  );
});
