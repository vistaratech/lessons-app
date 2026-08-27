import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { BookOpen, Clock, Target, BarChart3 } from "lucide-react";

const tabs = [
  { id: "register", path: "/register", label: "Register", Icon: BookOpen },
  { id: "timetable", path: "/timetable", label: "Timetable", Icon: Clock },
  { id: "syllabus", path: "/syllabus", label: "Syllabus", Icon: Target },
  { id: "dashboard", path: "/dashboard", label: "Dashboard", Icon: BarChart3 },
];

export default React.memo(function TabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const current = location.pathname.replace("/", "") || "register";

  return (
    <div className="flex border-t border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 shrink-0 z-20">
      {tabs.map(({ id, path, label, Icon }) => (
        <button
          key={id}
          onClick={() => navigate(path)}
          className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors ${
            current === id
              ? "text-emerald-800 dark:text-emerald-400"
              : "text-stone-400 dark:text-stone-500 hover:text-stone-600 dark:hover:text-stone-400"
          }`}
          aria-label={label}
          aria-current={current === id ? "page" : undefined}
        >
          <Icon size={19} />
          <span className="text-[10px] font-semibold">{label}</span>
        </button>
      ))}
    </div>
  );
});
