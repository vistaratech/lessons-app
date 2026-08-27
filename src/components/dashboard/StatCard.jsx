import React from "react";

export default React.memo(function StatCard({ icon: Icon, label, value, sub, color = "emerald" }) {
  const colorMap = {
    emerald: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300",
    amber: "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300",
    blue: "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300",
    rose: "bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300",
    violet: "bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-300",
  };

  return (
    <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4 flex items-center gap-3">
      <div className={`rounded-xl p-2.5 ${colorMap[color] || colorMap.emerald}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        {sub && <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
});
