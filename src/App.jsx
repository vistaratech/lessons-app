import React, { useState, Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useData } from "./contexts/DataContext";
import Header from "./components/common/Header";
import TabBar from "./components/common/TabBar";
import BackupRestore from "./components/common/BackupRestore";

// Lazy load tabs for better performance
const RegisterTab = lazy(() => import("./components/register/RegisterTab"));
const TimetableTab = lazy(() => import("./components/register/TimetableTab"));
const SyllabusTab = lazy(() => import("./components/curriculum/SyllabusTab"));
const DashboardTab = lazy(() => import("./components/dashboard/DashboardTab"));

function TabLoader() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <p className="text-slate-400 dark:text-slate-500 text-sm animate-pulse">Loading…</p>
    </div>
  );
}

export default function LessonRegister() {
  const location = useLocation();
  const activeTab = location.pathname.replace("/", "") || "register";
  const { lessons, classes, subjects } = useData();
  const [showExport, setShowExport] = useState(false);
  const [showBackup, setShowBackup] = useState(false);

  return (
    <div className="font-body min-h-screen bg-stone-100 dark:bg-stone-950 flex justify-center transition-colors">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Nunito+Sans:ital,wght@0,400;0,600;0,700;1,600&display=swap');
        .font-display { font-family: 'Kalam', cursive; }
        .font-body { font-family: 'Nunito Sans', sans-serif; }
        .ruled-bg {
          background-image: repeating-linear-gradient(to bottom, transparent, transparent 43px, rgba(120,113,108,0.18) 44px);
          background-position: 0 6px;
        }
        .dark .ruled-bg {
          background-image: repeating-linear-gradient(to bottom, transparent, transparent 43px, rgba(120,113,108,0.08) 44px);
        }
        .stamp { border: 2px dashed rgba(185,28,28,0.55); color: #b91c1c; transform: rotate(-7deg); }
        .dark .stamp { border-color: rgba(239,68,68,0.4); color: #ef4444; }
        .chalk-header {
          background-color: #064e3b;
          background-image: radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 14px 14px;
        }
        .dark .chalk-header {
          background-color: #022c22;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.2s ease-out; }
      `}</style>

      <div className="w-full max-w-md bg-stone-50 dark:bg-stone-900 min-h-screen shadow-xl flex flex-col relative transition-colors">
        <Header
          activeTab={activeTab}
          lessonCount={lessons.length}
          classCount={classes.length}
          subjectCount={subjects.length}
          onExport={() => setShowExport(true)}
          onBackupOpen={() => setShowBackup(true)}
        />

        <Suspense fallback={<TabLoader />}>
          <Routes>
            <Route
              path="/register"
              element={
                <RegisterTab
                  showExport={showExport}
                  setShowExport={setShowExport}
                />
              }
            />
            <Route path="/timetable" element={<TimetableTab />} />
            <Route path="/syllabus" element={<SyllabusTab />} />
            <Route path="/dashboard" element={<DashboardTab />} />
            <Route path="*" element={<Navigate to="/register" replace />} />
          </Routes>
        </Suspense>

        <TabBar />

        <BackupRestore open={showBackup} onClose={() => setShowBackup(false)} />
      </div>
    </div>
  );
}
