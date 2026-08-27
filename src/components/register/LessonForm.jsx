import React, { useState, useMemo, useRef } from "react";
import { ChevronDown, Camera, Loader2, Check, AlertCircle } from "lucide-react";
import BottomSheet from "../common/BottomSheet";
import { useData, todayStr } from "../../contexts/DataContext";
import { CBSE_CURRICULUM } from "../../data/preloadedCurriculum";
import { recognizeTextFromImage } from "../../lib/ocr";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function dayNameFromDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return DAY_NAMES[(d.getDay() + 6) % 7];
}

const emptyForm = { date: "", cls: "", subject: "", topic: "", notes: "", hw: false, test: false };

export default function LessonForm({ open, onClose, editingId, editData }) {
  const { timetable, classes, subjects, addLesson, updateLesson } = useData();

  const initialForm = editData
    ? { date: editData.date, cls: editData.cls, subject: editData.subject, topic: editData.topic, notes: editData.notes, hw: !!editData.hw, test: !!editData.test }
    : { ...emptyForm, date: todayStr() };

  const [form, setForm] = useState(initialForm);
  const [showCurriculumPicker, setShowCurriculumPicker] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  // OCR scanning state
  const [scanningField, setScanningField] = useState(null); // 'topic' | 'notes' | null
  const [scanStatusMsg, setScanStatusMsg] = useState("");
  const [scanSuccessField, setScanSuccessField] = useState(null); // 'topic' | 'notes' | null
  const [scanError, setScanError] = useState("");

  const topicCameraRef = useRef(null);
  const notesCameraRef = useRef(null);

  // Reset form when opened with different data
  React.useEffect(() => {
    if (open) {
      if (editData) {
        setForm({
          date: editData.date,
          cls: editData.cls,
          subject: editData.subject,
          topic: editData.topic,
          notes: editData.notes,
          hw: !!editData.hw,
          test: !!editData.test,
        });
      } else {
        setForm({ ...emptyForm, date: todayStr() });
      }
      setShowCurriculumPicker(false);
      setScanningField(null);
      setScanStatusMsg("");
      setScanSuccessField(null);
      setScanError("");
    }
  }, [open, editData]);

  const todaysSuggestions = useMemo(() => {
    if (!form.date) return [];
    const day = dayNameFromDate(form.date);
    return timetable.filter((t) => t.day === day);
  }, [form.date, timetable]);

  // Curriculum topics for auto-complete
  const curriculumTopics = useMemo(() => {
    if (!selectedGrade || !selectedSubject) return [];
    return CBSE_CURRICULUM[selectedGrade]?.[selectedSubject] || [];
  }, [selectedGrade, selectedSubject]);

  const grades = Object.keys(CBSE_CURRICULUM);

  const availableSubjects = useMemo(() => {
    if (!selectedGrade) return [];
    return Object.keys(CBSE_CURRICULUM[selectedGrade] || {});
  }, [selectedGrade]);

  async function handleImageCapture(e, field) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setScanningField(field);
    setScanError("");
    setScanStatusMsg("Reading book with camera...");

    try {
      const extractedText = await recognizeTextFromImage(file, field, (pct, status) => {
        setScanStatusMsg(status || `Scanning... ${pct}%`);
      });

      if (!extractedText || !extractedText.trim()) {
        throw new Error("No clear text found in this photo. Please hold camera closer and steady.");
      }

      if (field === "topic") {
        setForm((prev) => ({ ...prev, topic: extractedText.trim() }));
      } else if (field === "notes") {
        setForm((prev) => ({
          ...prev,
          notes: prev.notes ? `${prev.notes}\n${extractedText.trim()}` : extractedText.trim(),
        }));
      }

      setScanSuccessField(field);
      setTimeout(() => setScanSuccessField(null), 3000);
    } catch (err) {
      console.error("Camera OCR scan error:", err);
      setScanError(err.message || "Could not read text. Please take a clear, well-lit photo of the book.");
    } finally {
      setScanningField(null);
      setScanStatusMsg("");
      e.target.value = "";
    }
  }

  function handleSave() {
    if (!form.date || !form.cls.trim() || !form.subject.trim() || !form.topic.trim()) return;
    if (editingId) {
      updateLesson(editingId, form);
    } else {
      addLesson(form);
    }
    onClose();
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={editingId ? "Edit lesson" : "Log a lesson"}>
      {/* Hidden file inputs for direct mobile camera capture */}
      <input
        ref={topicCameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleImageCapture(e, "topic")}
      />
      <input
        ref={notesCameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleImageCapture(e, "notes")}
      />

      <div className="space-y-3">
        {/* Status / Error alerts */}
        {scanningField && (
          <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-xl p-3 animate-fadeIn shadow-sm">
            <Loader2 size={16} className="animate-spin shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold">{scanStatusMsg || `Scanning ${scanningField} from book photo...`}</span>
          </div>
        )}

        {scanSuccessField && (
          <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-xl p-3 animate-fadeIn shadow-sm">
            <Check size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold">Text successfully scanned into {scanSuccessField === "topic" ? "Topic" : "Notes"}!</span>
          </div>
        )}

        {scanError && (
          <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl p-3 animate-fadeIn shadow-sm">
            <AlertCircle size={16} className="shrink-0 text-red-600" />
            <span>{scanError}</span>
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Date</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200"
          />
        </div>

        {todaysSuggestions.length > 0 && (
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Today's timetable:</p>
            <div className="flex flex-wrap gap-1.5">
              {todaysSuggestions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setForm({ ...form, cls: s.cls, subject: s.subject })}
                  className="text-xs bg-emerald-50 dark:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-full px-2.5 py-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                >
                  {s.cls} · {s.subject}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Class / section</label>
          <input
            type="text"
            list="class-options"
            value={form.cls}
            onChange={(e) => setForm({ ...form, cls: e.target.value })}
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
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g. Science"
            className="w-full mt-1 border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
          />
          <datalist id="subject-options">
            {subjects.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>

        {/* Topic taught with Camera Button */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Topic taught</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => topicCameraRef.current?.click()}
                disabled={scanningField === "topic"}
                className="flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-md px-2 py-0.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                title="Scan book topic with camera"
              >
                {scanningField === "topic" ? (
                  <Loader2 size={13} className="animate-spin text-emerald-600" />
                ) : (
                  <Camera size={13} />
                )}
                <span>Scan book</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCurriculumPicker(!showCurriculumPicker)}
                className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                {showCurriculumPicker ? "Type manually" : "Pick from CBSE"}
              </button>
            </div>
          </div>

          {showCurriculumPicker ? (
            <div className="mt-1 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    value={selectedGrade}
                    onChange={(e) => { setSelectedGrade(e.target.value); setSelectedSubject(""); }}
                    className="w-full appearance-none border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-xs bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 pr-7"
                  >
                    <option value="">Grade</option>
                    {grades.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="relative flex-1">
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    disabled={!selectedGrade}
                    className="w-full appearance-none border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-xs bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 pr-7 disabled:opacity-50"
                  >
                    <option value="">Subject</option>
                    {availableSubjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
              {curriculumTopics.length > 0 && (
                <div className="max-h-32 overflow-y-auto border border-stone-200 dark:border-stone-600 rounded-lg">
                  {curriculumTopics.map((topic, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setForm({ ...form, topic });
                        setShowCurriculumPicker(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors ${
                        form.topic === topic
                          ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 font-semibold"
                          : "text-slate-700 dark:text-slate-300"
                      } ${i !== curriculumTopics.length - 1 ? "border-b border-stone-100 dark:border-stone-700" : ""}`}
                    >
                      {i + 1}. {topic}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="relative mt-1">
              <input
                type="text"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="e.g. Animal classification or click camera"
                className="w-full border border-stone-300 dark:border-stone-600 rounded-lg pl-3 pr-12 py-2.5 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => topicCameraRef.current?.click()}
                disabled={scanningField === "topic"}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 transition-all shadow flex items-center justify-center"
                title="Open camera to scan book topic"
                aria-label="Open camera to scan book topic"
              >
                {scanningField === "topic" ? (
                  <Loader2 size={16} className="animate-spin text-white" />
                ) : (
                  <Camera size={16} />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Notes with Camera Button */}
        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Notes (optional)</label>
          <div className="relative mt-1">
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything worth remembering, or click camera button to scan from book..."
              rows={3}
              className="w-full border border-stone-300 dark:border-stone-600 rounded-lg pl-3 pr-12 py-2 text-sm bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 resize-none placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={() => notesCameraRef.current?.click()}
              disabled={scanningField === "notes"}
              className="absolute right-1.5 top-2 p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 transition-all shadow flex items-center justify-center"
              title="Open camera to scan notes from book"
              aria-label="Open camera to scan notes from book"
            >
              {scanningField === "notes" ? (
                <Loader2 size={16} className="animate-spin text-white" />
              ) : (
                <Camera size={16} />
              )}
            </button>
          </div>
        </div>

        <div className="flex gap-4 pt-1">
          <label className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.hw}
              onChange={(e) => setForm({ ...form, hw: e.target.checked })}
              className="accent-emerald-700"
            />{" "}
            Homework given
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.test}
              onChange={(e) => setForm({ ...form, test: e.target.checked })}
              className="accent-emerald-700"
            />{" "}
            Test / assessment
          </label>
        </div>
      </div>

      <div className="flex gap-2 mt-5">
        <button
          onClick={onClose}
          className="flex-1 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2.5 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!form.date || !form.cls.trim() || !form.subject.trim() || !form.topic.trim()}
          className="flex-1 bg-emerald-800 disabled:bg-stone-300 dark:disabled:bg-stone-600 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors"
        >
          {editingId ? "Save changes" : "Add to register"}
        </button>
      </div>
    </BottomSheet>
  );
}
