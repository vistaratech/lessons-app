import React, { useMemo } from "react";
import { BookOpen, Users, Layers, Flame, BarChart3 } from "lucide-react";
import { useData } from "../../contexts/DataContext";
import StatCard from "./StatCard";
import { BarChart, DonutChart, ChartLegend } from "./MiniChart";
import EmptyState from "../common/EmptyState";

function getWeekLabel(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const startOfWeek = new Date(d);
  startOfWeek.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${startOfWeek.getDate()}/${startOfWeek.getMonth() + 1}`;
}

function getStreak(lessons) {
  if (lessons.length === 0) return 0;
  const dates = Array.from(new Set(lessons.map((l) => l.date))).sort((a, b) => (a > b ? -1 : 1));
  const today = new Date().toISOString().slice(0, 10);
  // If no lesson today or yesterday, streak is 0
  const recent = dates[0];
  const diffToday = Math.round((new Date(today) - new Date(recent)) / 86400000);
  if (diffToday > 1) return 0;

  let streak = 1;
  for (let i = 1; i < dates.length; i++) {
    const diff = Math.round((new Date(dates[i - 1]) - new Date(dates[i])) / 86400000);
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export default function DashboardTab() {
  const { lessons, classes, subjects, syllabus } = useData();

  // Weekly data for bar chart (last 8 weeks)
  const weeklyData = useMemo(() => {
    const weekMap = {};
    const now = new Date();
    // Generate last 8 week labels
    const weeks = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i * 7);
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      weeks.push(label);
      weekMap[label] = 0;
    }
    lessons.forEach((l) => {
      const label = getWeekLabel(l.date);
      if (weekMap[label] !== undefined) weekMap[label]++;
    });
    return weeks.map((label) => ({ label, value: weekMap[label] || 0 }));
  }, [lessons]);

  // Subject distribution for donut chart
  const subjectDistribution = useMemo(() => {
    const map = {};
    lessons.forEach((l) => {
      map[l.subject] = (map[l.subject] || 0) + 1;
    });
    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [lessons]);

  // Streak
  const streak = useMemo(() => getStreak(lessons), [lessons]);

  // This week's lesson count
  const thisWeekCount = useMemo(() => {
    const now = new Date();
    const offset = (now.getDay() + 6) % 7;
    const start = new Date(now);
    start.setDate(now.getDate() - offset);
    const startStr = start.toISOString().slice(0, 10);
    return lessons.filter((l) => l.date >= startStr).length;
  }, [lessons]);

  // HW and test counts
  const hwCount = useMemo(() => lessons.filter((l) => l.hw).length, [lessons]);
  const testCount = useMemo(() => lessons.filter((l) => l.test).length, [lessons]);

  // Overall syllabus coverage
  const syllabusStats = useMemo(() => {
    if (syllabus.length === 0) return null;
    let totalPlanned = 0;
    let totalCovered = 0;
    syllabus.forEach((p) => {
      totalPlanned += p.total;
      totalCovered += lessons.filter((l) => l.cls === p.cls && l.subject === p.subject).length;
    });
    const pct = totalPlanned > 0 ? Math.min(100, Math.round((totalCovered / totalPlanned) * 100)) : 0;
    return { totalPlanned, totalCovered, pct };
  }, [lessons, syllabus]);

  // Recent activity (last 5 lessons)
  const recentLessons = useMemo(() => {
    return [...lessons].sort((a, b) => (a.date > b.date ? -1 : 1)).slice(0, 5);
  }, [lessons]);

  if (lessons.length === 0) {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto ruled-bg px-5 py-4">
        <EmptyState
          Icon={BarChart3}
          message="Start logging lessons to see your teaching dashboard here. Your stats, charts, and insights will appear as you build your register."
        />
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto ruled-bg px-5 py-4 space-y-4" style={{ paddingBottom: "80px" }}>
      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={BookOpen} label="Total Lessons" value={lessons.length} color="emerald" />
        <StatCard icon={Users} label="Classes" value={classes.length} color="blue" />
        <StatCard icon={Layers} label="Subjects" value={subjects.length} color="amber" />
        <StatCard
          icon={Flame}
          label="Day Streak"
          value={streak}
          sub={streak > 0 ? "🔥 Keep it up!" : "Log today!"}
          color="rose"
        />
      </div>

      {/* Quick stats */}
      <div className="flex gap-3">
        <div className="flex-1 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-emerald-800 dark:text-emerald-300">{thisWeekCount}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">This week</p>
        </div>
        <div className="flex-1 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-orange-700 dark:text-orange-300">{hwCount}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">Homework given</p>
        </div>
        <div className="flex-1 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-red-700 dark:text-red-300">{testCount}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">Tests conducted</p>
        </div>
      </div>

      {/* Syllabus coverage */}
      {syllabusStats && (
        <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Overall Syllabus Coverage
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="w-full bg-stone-100 dark:bg-stone-700 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    syllabusStats.pct >= 80
                      ? "bg-emerald-600"
                      : syllabusStats.pct >= 50
                      ? "bg-amber-500"
                      : "bg-red-500"
                  }`}
                  style={{ width: `${syllabusStats.pct}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                {syllabusStats.totalCovered} of {syllabusStats.totalPlanned} topics
              </p>
            </div>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {syllabusStats.pct}%
            </p>
          </div>
        </div>
      )}

      {/* Weekly chart */}
      <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
          Lessons per Week
        </p>
        <BarChart data={weeklyData} />
      </div>

      {/* Subject distribution */}
      {subjectDistribution.length > 0 && (
        <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4 flex flex-col items-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3 self-start">
            Subject Distribution
          </p>
          <DonutChart segments={subjectDistribution} />
          <ChartLegend segments={subjectDistribution} />
        </div>
      )}

      {/* Recent activity */}
      <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
          Recent Activity
        </p>
        <div className="space-y-2">
          {recentLessons.map((l) => (
            <div key={l.id} className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 dark:text-slate-500 w-16 shrink-0">
                {new Date(l.date + "T00:00:00").toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <span className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 rounded-full px-1.5 py-0.5 font-semibold shrink-0">
                {l.cls}
              </span>
              <span className="text-slate-700 dark:text-slate-200 truncate">{l.topic}</span>
              {l.hw && (
                <span className="bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded px-1 py-0.5 text-[10px] shrink-0">
                  HW
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
