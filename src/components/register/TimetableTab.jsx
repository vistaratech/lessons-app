import React, { useState } from "react";
import { Plus, Clock, X } from "lucide-react";
import { useData } from "../../contexts/DataContext";
import BottomSheet from "../common/BottomSheet";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const emptySlotForm = { day: "Monday", cls: "", subject: "" };

export default function TimetableTab() {
  const { timetable, classes, subjects, addSlot, deleteSlot } = useData();
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotForm, setSlotForm] = useState(emptySlotForm);
  const [confirmDelete, setConfirmDelete] = useState(null);

  function handleSaveSlot() {
    if (!slotForm.cls.trim() || !slotForm.subject.trim()) return;
    addSlot(slotForm);
    setSlotForm(emptySlotForm);
    setShowSlotForm(false);
  }

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto ruled-bg px-5 py-4" style={{ paddingBottom: "100px" }}>
        {timetable.length === 0 ? (
          <EmptyState
            Icon={Clock}
            message="Set up your weekly timetable so Add Lesson can suggest today's classes automatically."
          />
        ) : (
          DAY_NAMES.map((day) => {
            const slots = timetable.filter((t) => t.day === day);
            if (slots.length === 0) return null;
            return (
              <div key={day} className="mb-4">
                <p className="font-display text-emerald-900 dark:text-emerald-300 text-lg">{day}</p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {slots.map((s) => (
                    <div
                      key={s.id}
                      className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-full pl-3 pr-1.5 py-1 flex items-center gap-1.5 text-xs"
                    >
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300">{s.cls}</span>
                      <span className="text-slate-400 dark:text-slate-500">·</span>
                      <span className="text-amber-800 dark:text-amber-300">{s.subject}</span>
                      <button
                        onClick={() => setConfirmDelete(s.id)}
                        className="text-slate-300 hover:text-red-600 dark:hover:text-red-400 p-0.5 transition-colors"
                        aria-label={`Remove ${s.cls} ${s.subject}`}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      <button
        onClick={() => setShowSlotForm(true)}
        style={{ bottom: "78px" }}
        className="absolute right-6 bg-amber-500 hover:bg-amber-600 active:scale-95 transition-transform text-white rounded-full p-4 shadow-lg z-20"
        title="Add a class slot"
        aria-label="Add a class slot"
      >
        <Plus size={22} />
      </button>

      {/* Add slot form */}
      <BottomSheet
        open={showSlotForm}
        onClose={() => {
          setShowSlotForm(false);
          setSlotForm(emptySlotForm);
        }}
        title="Add a class slot"
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Day</label>
            <select
              value={slotForm.day}
              onChange={(e) => setSlotForm({ ...slotForm, day: e.target.value })}
              className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200"
            >
              {DAY_NAMES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Class / section</label>
            <input
              type="text"
              list="class-options"
              value={slotForm.cls}
              onChange={(e) => setSlotForm({ ...slotForm, cls: e.target.value })}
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
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Subject</label>
            <input
              type="text"
              list="subject-options"
              value={slotForm.subject}
              onChange={(e) => setSlotForm({ ...slotForm, subject: e.target.value })}
              placeholder="e.g. Science"
              className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
            <datalist id="subject-options">
              {subjects.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button
            onClick={() => {
              setShowSlotForm(false);
              setSlotForm(emptySlotForm);
            }}
            className="flex-1 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2.5 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveSlot}
            disabled={!slotForm.cls.trim() || !slotForm.subject.trim()}
            className="flex-1 bg-emerald-800 disabled:bg-stone-300 dark:disabled:bg-stone-600 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors"
          >
            Add slot
          </button>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={!!confirmDelete}
        message="Remove this class slot from the timetable?"
        onConfirm={() => {
          deleteSlot(confirmDelete);
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </>
  );
}
