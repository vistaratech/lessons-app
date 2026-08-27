import React, { useState, useRef } from "react";
import { Download, Upload, Check, AlertTriangle } from "lucide-react";
import { useData } from "../../contexts/DataContext";
import BottomSheet from "./BottomSheet";

export default function BackupRestore({ open, onClose }) {
  const { exportData, importData, lessons, timetable, syllabus } = useData();
  const [importStatus, setImportStatus] = useState(null); // 'success' | 'error' | null
  const fileRef = useRef(null);

  function handleExport() {
    const json = exportData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lesson-register-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFileSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const ok = await importData(reader.result);
      setImportStatus(ok ? "success" : "error");
      setTimeout(() => setImportStatus(null), 3000);
      if (ok) {
        setTimeout(() => onClose(), 1500);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Backup & Restore">
      <div className="space-y-4">
        {/* Stats */}
        <div className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3">
          <p className="text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-1">Current data</p>
          <p className="text-emerald-700 dark:text-emerald-400 text-xs">
            {lessons.length} lessons · {timetable.length} timetable slots · {syllabus.length} subject plans
          </p>
        </div>

        {/* Export */}
        <button
          onClick={handleExport}
          className="w-full flex items-center gap-3 bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 rounded-xl p-4 hover:bg-stone-50 dark:hover:bg-stone-600 transition-colors text-left"
        >
          <div className="bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-full p-2.5">
            <Download size={20} />
          </div>
          <div>
            <p className="text-slate-800 dark:text-slate-100 text-sm font-semibold">Download backup</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Save all your data as a JSON file</p>
          </div>
        </button>

        {/* Import */}
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full flex items-center gap-3 bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 rounded-xl p-4 hover:bg-stone-50 dark:hover:bg-stone-600 transition-colors text-left"
        >
          <div className="bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-300 rounded-full p-2.5">
            <Upload size={20} />
          </div>
          <div>
            <p className="text-slate-800 dark:text-slate-100 text-sm font-semibold">Restore from backup</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Import a previously exported JSON file</p>
          </div>
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={handleFileSelect} className="hidden" />

        {/* Status messages */}
        {importStatus === "success" && (
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2 text-sm animate-fadeIn">
            <Check size={16} /> Data restored successfully!
          </div>
        )}
        {importStatus === "error" && (
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 text-sm animate-fadeIn">
            <AlertTriangle size={16} /> Invalid backup file. Please check and try again.
          </div>
        )}

        {/* Warning */}
        <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
          Restoring will replace all current data. Export first to be safe!
        </p>
      </div>
    </BottomSheet>
  );
}
