import React, { useState, useMemo } from "react";
import { Plus, Camera } from "lucide-react";
import { useData, todayStr } from "../../contexts/DataContext";
import FilterBar from "./FilterBar";
import CalendarView from "./CalendarView";
import ListView from "./ListView";
import OverdueAlert from "./OverdueAlert";
import LessonForm from "./LessonForm";
import ExportSheet from "./ExportSheet";
import ScanSheet from "../scan/ScanSheet";
import ConfirmDialog from "../common/ConfirmDialog";

export default function RegisterTab({ showExport, setShowExport }) {
  const { lessons, classes, subjects, overdue, statusMsg, deleteLesson, loading } = useData();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr());

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);

  const [showScan, setShowScan] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(
    () =>
      lessons.filter(
        (l) =>
          (!filterClass || l.cls === filterClass) &&
          (!filterSubject || l.subject === filterSubject) &&
          (!searchQuery ||
            (l.topic + " " + l.notes + " " + l.cls + " " + l.subject)
              .toLowerCase()
              .includes(searchQuery.toLowerCase()))
      ),
    [lessons, filterClass, filterSubject, searchQuery]
  );

  function openAddForm() {
    setEditingId(null);
    setEditData(null);
    setShowForm(true);
  }

  function openEditForm(entry) {
    setEditingId(entry.id);
    setEditData(entry);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setEditData(null);
  }

  return (
    <>
      {lessons.length > 0 && (
        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterClass={filterClass}
          setFilterClass={setFilterClass}
          filterSubject={filterSubject}
          setFilterSubject={setFilterSubject}
          viewMode={viewMode}
          setViewMode={setViewMode}
          classes={classes}
          subjects={subjects}
        />
      )}

      {statusMsg && (
        <div className="mx-5 mt-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 animate-fadeIn">
          {statusMsg}
        </div>
      )}

      <OverdueAlert overdue={overdue} />

      <div
        className="flex-1 min-h-0 overflow-y-auto ruled-bg px-5 py-4"
        style={{ paddingBottom: "160px" }}
      >
        {loading ? (
          <p className="text-slate-400 dark:text-slate-500 text-sm text-center mt-10">
            Opening your register…
          </p>
        ) : viewMode === "calendar" ? (
          <CalendarView
            filtered={filtered}
            calYear={calYear}
            calMonth={calMonth}
            setCalYear={setCalYear}
            setCalMonth={setCalMonth}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            onEdit={openEditForm}
            onDelete={(id) => setConfirmDelete(id)}
          />
        ) : (
          <ListView
            filtered={filtered}
            totalLessons={lessons.length}
            onEdit={openEditForm}
            onDelete={(id) => setConfirmDelete(id)}
          />
        )}
      </div>

      {/* FABs */}
      <button
        onClick={() => setShowScan(true)}
        style={{ bottom: "140px" }}
        className="absolute right-6 bg-emerald-800 hover:bg-emerald-900 active:scale-95 transition-transform text-white rounded-full p-3.5 shadow-lg z-20"
        title="Scan a page"
        aria-label="Scan a notebook page"
      >
        <Camera size={20} />
      </button>
      <button
        onClick={openAddForm}
        style={{ bottom: "78px" }}
        className="absolute right-6 bg-amber-500 hover:bg-amber-600 active:scale-95 transition-transform text-white rounded-full p-4 shadow-lg z-20"
        title="Add a lesson"
        aria-label="Add a lesson"
      >
        <Plus size={22} />
      </button>

      {/* Modals */}
      <LessonForm
        open={showForm}
        onClose={closeForm}
        editingId={editingId}
        editData={editData}
      />

      <ExportSheet
        open={showExport}
        onClose={() => setShowExport(false)}
        lessons={filtered}
      />

      <ScanSheet open={showScan} onClose={() => setShowScan(false)} />

      <ConfirmDialog
        open={!!confirmDelete}
        message="Remove this lesson from the register? This can't be undone."
        onConfirm={() => {
          deleteLesson(confirmDelete);
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </>
  );
}
