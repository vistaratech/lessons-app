import React from "react";
import { X } from "lucide-react";

export default React.memo(function ExtractedEntryCard({ entry, onUpdate, onRemove }) {
  return (
    <div className="bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 rounded-xl p-3 space-y-1.5">
      <div className="flex gap-1.5">
        <input
          type="date"
          value={entry.date}
          onChange={(e) => onUpdate("date", e.target.value)}
          className="flex-1 border border-stone-300 dark:border-stone-600 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-stone-800 text-slate-700 dark:text-slate-200"
        />
        <button
          onClick={onRemove}
          className="text-slate-300 hover:text-red-600 dark:hover:text-red-400 shrink-0 transition-colors"
          aria-label="Remove entry"
        >
          <X size={16} />
        </button>
      </div>
      <input
        type="text"
        value={entry.cls}
        onChange={(e) => onUpdate("cls", e.target.value)}
        placeholder="Class / section"
        className="w-full border border-stone-300 dark:border-stone-600 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-stone-800 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
      />
      <input
        type="text"
        value={entry.subject}
        onChange={(e) => onUpdate("subject", e.target.value)}
        placeholder="Subject"
        className="w-full border border-stone-300 dark:border-stone-600 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-stone-800 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
      />
      <input
        type="text"
        value={entry.topic}
        onChange={(e) => onUpdate("topic", e.target.value)}
        placeholder="Topic taught"
        className="w-full border border-stone-300 dark:border-stone-600 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-stone-800 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
      />
      <textarea
        value={entry.notes}
        onChange={(e) => onUpdate("notes", e.target.value)}
        placeholder="Notes"
        rows={2}
        className="w-full border border-stone-300 dark:border-stone-600 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-stone-800 text-slate-700 dark:text-slate-200 resize-none placeholder:text-slate-400"
      />
    </div>
  );
});
