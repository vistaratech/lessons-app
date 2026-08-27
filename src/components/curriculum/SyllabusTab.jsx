import React, { useState } from "react";
import { Plus, Target, Pencil, Trash2 } from "lucide-react";
import { useData } from "../../contexts/DataContext";
import BottomSheet from "../common/BottomSheet";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";

const emptyPlanForm = { cls: "", subject: "", total: "" };

export default function SyllabusTab() {
  const { lessons, syllabus, classes, subjects, addPlan, updatePlan, deletePlan } = useData();
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState(emptyPlanForm);
  const [confirmDelete, setConfirmDelete] = useState(null);

  function openAddPlan() {
    setEditingPlanId(null);
    setPlanForm(emptyPlanForm);
    setShowPlanForm(true);
  }

  function openEditPlan(p) {
    setEditingPlanId(p.id);
    setPlanForm({ cls: p.cls, subject: p.subject, total: String(p.total) });
    setShowPlanForm(true);
  }

  function handleSavePlan() {
    const total = parseInt(planForm.total, 10);
    if (!planForm.cls.trim() || !planForm.subject.trim() || !total || total < 1) return;
    if (editingPlanId) {
      updatePlan(editingPlanId, { cls: planForm.cls, subject: planForm.subject, total });
    } else {
      addPlan({ cls: planForm.cls, subject: planForm.subject, total });
    }
    setShowPlanForm(false);
    setEditingPlanId(null);
    setPlanForm(emptyPlanForm);
  }

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto ruled-bg px-5 py-4" style={{ paddingBottom: "100px" }}>
        {syllabus.length === 0 ? (
          <EmptyState
            Icon={Target}
            message="Add a subject plan to track how many topics you've covered against how many are planned."
          />
        ) : (
          <div className="space-y-3">
            {syllabus.map((p) => {
              const covered = lessons.filter(
                (l) => l.cls === p.cls && l.subject === p.subject
              ).length;
              const pct = Math.min(100, Math.round((covered / p.total) * 100));
              const barColor =
                pct >= 80 ? "bg-emerald-600" : pct >= 50 ? "bg-amber-500" : "bg-red-500";

              return (
                <div
                  key={p.id}
                  className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                        {p.cls} · {p.subject}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {covered} of {p.total} topics covered
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => openEditPlan(p)}
                        className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 p-1 transition-colors"
                        aria-label="Edit plan"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(p.id)}
                        className="text-slate-400 hover:text-red-700 dark:hover:text-red-400 p-1 transition-colors"
                        aria-label="Delete plan"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="w-full bg-stone-100 dark:bg-stone-700 rounded-full h-2.5 mt-2 overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-right text-xs text-slate-400 dark:text-slate-500 mt-1">
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={openAddPlan}
        style={{ bottom: "78px" }}
        className="absolute right-6 bg-amber-500 hover:bg-amber-600 active:scale-95 transition-transform text-white rounded-full p-4 shadow-lg z-20"
        title="Add a subject plan"
        aria-label="Add a subject plan"
      >
        <Plus size={22} />
      </button>

      {/* Add/Edit plan form */}
      <BottomSheet
        open={showPlanForm}
        onClose={() => {
          setShowPlanForm(false);
          setEditingPlanId(null);
          setPlanForm(emptyPlanForm);
        }}
        title={editingPlanId ? "Edit plan" : "Add a subject plan"}
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Class / section
            </label>
            <input
              type="text"
              list="class-options"
              value={planForm.cls}
              onChange={(e) => setPlanForm({ ...planForm, cls: e.target.value })}
              placeholder="e.g. Grade 6 - A"
              className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
            <datalist id="class-options">
              {classes.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Subject
            </label>
            <input
              type="text"
              list="subject-options"
              value={planForm.subject}
              onChange={(e) => setPlanForm({ ...planForm, subject: e.target.value })}
              placeholder="e.g. Science"
              className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
            <datalist id="subject-options">
              {subjects.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total topics planned
            </label>
            <input
              type="number"
              min="1"
              value={planForm.total}
              onChange={(e) => setPlanForm({ ...planForm, total: e.target.value })}
              placeholder="e.g. 20"
              className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button
            onClick={() => {
              setShowPlanForm(false);
              setEditingPlanId(null);
              setPlanForm(emptyPlanForm);
            }}
            className="flex-1 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2.5 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSavePlan}
            className="flex-1 bg-emerald-800 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors"
          >
            {editingPlanId ? "Save changes" : "Add plan"}
          </button>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={!!confirmDelete}
        message="Remove this subject plan? Logged lessons won't be affected."
        onConfirm={() => {
          deletePlan(confirmDelete);
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </>
  );
}
