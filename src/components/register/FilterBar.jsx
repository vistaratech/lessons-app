import React from "react";
import { Search, ChevronDown, CalendarDays, List as ListIcon } from "lucide-react";

export default React.memo(function FilterBar({
  searchQuery,
  setSearchQuery,
  filterClass,
  setFilterClass,
  filterSubject,
  setFilterSubject,
  viewMode,
  setViewMode,
  classes,
  subjects,
}) {
  return (
    <div className="px-5 pt-3 bg-stone-100 dark:bg-stone-800/50 border-b border-stone-200 dark:border-stone-700 pb-3 space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics, notes…"
            className="w-full bg-white dark:bg-stone-700 border border-stone-300 dark:border-stone-600 rounded-full text-sm pl-8 pr-3 py-2 text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            aria-label="Search lessons"
          />
        </div>
        <button
          onClick={() => setViewMode(viewMode === "list" ? "calendar" : "list")}
          className="bg-white dark:bg-stone-700 border border-stone-300 dark:border-stone-600 rounded-full px-3 text-slate-600 dark:text-slate-300 shrink-0 hover:bg-stone-50 dark:hover:bg-stone-600 transition-colors"
          title="Toggle calendar view"
          aria-label={viewMode === "list" ? "Switch to calendar view" : "Switch to list view"}
        >
          {viewMode === "list" ? <CalendarDays size={16} /> : <ListIcon size={16} />}
        </button>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="w-full appearance-none bg-white dark:bg-stone-700 border border-stone-300 dark:border-stone-600 rounded-full text-sm px-3 py-2 pr-8 text-slate-700 dark:text-slate-200"
            aria-label="Filter by class"
          >
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative flex-1">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="w-full appearance-none bg-white dark:bg-stone-700 border border-stone-300 dark:border-stone-600 rounded-full text-sm px-3 py-2 pr-8 text-slate-700 dark:text-slate-200"
            aria-label="Filter by subject"
          >
            <option value="">All subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
});
