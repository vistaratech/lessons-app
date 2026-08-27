import React from "react";
import { Share2, Moon, Sun, Download, Upload } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const tabTitles = {
  register: "Lesson Register",
  timetable: "Weekly Timetable",
  syllabus: "Syllabus Tracker",
  dashboard: "Dashboard",
};

const tabSubs = {
  register: "Your daily teaching log",
  timetable: "Plan which class meets when",
  syllabus: "Track how much of each subject is covered",
  dashboard: "Your teaching insights at a glance",
};

export default React.memo(function Header({
  activeTab,
  lessonCount,
  classCount,
  subjectCount,
  onExport,
  onBackupOpen,
}) {
  const { dark, toggle } = useTheme();

  return (
    <div className="chalk-header sticky top-0 z-10 px-5 pt-6 pb-5 shadow-md flex items-start justify-between">
      <div>
        <h1 className="font-display text-white text-3xl tracking-wide">
          {tabTitles[activeTab]}
        </h1>
        <p className="text-emerald-100 dark:text-emerald-200 text-sm mt-1 italic">
          {tabSubs[activeTab]}
        </p>
        {activeTab === "register" && (
          <p className="text-emerald-200/80 text-xs mt-3">
            {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"} logged
            {classCount > 0 && ` · ${classCount} ${classCount === 1 ? "class" : "classes"}`}
            {subjectCount > 0 && ` · ${subjectCount} ${subjectCount === 1 ? "subject" : "subjects"}`}
          </p>
        )}
      </div>
      <div className="flex gap-1 shrink-0 mt-1">
        <button
          onClick={toggle}
          className="text-emerald-100 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
          title={dark ? "Light mode" : "Dark mode"}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {onBackupOpen && (
          <button
            onClick={onBackupOpen}
            className="text-emerald-100 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
            title="Backup & Restore"
            aria-label="Backup and restore data"
          >
            <Download size={18} />
          </button>
        )}
        {activeTab === "register" && onExport && lessonCount > 0 && (
          <button
            onClick={onExport}
            className="text-emerald-100 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
            title="Export summary"
            aria-label="Export lesson summary"
          >
            <Share2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
});
