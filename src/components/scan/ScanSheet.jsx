import React, { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import BottomSheet from "../common/BottomSheet";
import ExtractedEntryCard from "./ExtractedEntryCard";
import { useData, newId } from "../../contexts/DataContext";

export default function ScanSheet({ open, onClose }) {
  const { addBulkLessons } = useData();

  const [preview, setPreview] = useState(null);
  const [base64, setBase64] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [entries, setEntries] = useState([]);

  function reset() {
    setPreview(null);
    setBase64(null);
    setMediaType(null);
    setError("");
    setEntries([]);
    setLoading(false);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleImageSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setEntries([]);
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const match = reader.result.match(/^data:(.*);base64,(.*)$/);
      if (!match) return;
      setPreview(reader.result);
      setMediaType(match[1]);
      setBase64(match[2]);
    };
    reader.readAsDataURL(file);
  }

  async function extractFromImage() {
    if (!base64) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaType, data: base64 }),
      });
      if (!response.ok) throw new Error("Server error");
      const parsed = await response.json();
      if (!Array.isArray(parsed)) throw new Error("Unexpected response");
      const withIds = parsed.map((p, i) => ({
        id: newId() + i,
        date: p.date || "",
        cls: p.cls || "",
        subject: p.subject || "",
        topic: p.topic || "",
        notes: p.notes || "",
      }));
      setEntries(withIds);
      if (withIds.length === 0) {
        setError("Couldn't find any lesson entries on this page. Try a clearer photo.");
      }
    } catch (e) {
      setError(
        "Couldn't read that page. Make sure the /api/scan backend is deployed with an API key (see README), or try a clearer photo."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateEntry(id, field, value) {
    setEntries((prev) => prev.map((en) => (en.id === id ? { ...en, [field]: value } : en)));
  }

  function removeEntry(id) {
    setEntries((prev) => prev.filter((en) => en.id !== id));
  }

  function commitEntries() {
    const valid = entries.filter(
      (e) => e.date && e.cls.trim() && e.subject.trim() && e.topic.trim()
    );
    if (valid.length === 0) return;
    addBulkLessons(valid.map(({ id, ...rest }) => rest));
    handleClose();
  }

  const incompleteCount = entries.filter(
    (e) => !(e.date && e.cls.trim() && e.subject.trim() && e.topic.trim())
  ).length;

  return (
    <BottomSheet open={open} onClose={handleClose} title="Scan a notebook page" maxHeight="90vh">
      {!preview && (
        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-stone-300 dark:border-stone-600 rounded-2xl py-10 text-center cursor-pointer bg-white dark:bg-stone-700 hover:bg-stone-50 dark:hover:bg-stone-600 transition-colors">
          <ImagePlus className="text-emerald-800 dark:text-emerald-400" size={28} />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Take a photo or choose one
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 px-6">
            Line the page up well-lit and flat for the best reading
          </span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageSelect}
            className="hidden"
          />
        </label>
      )}

      {preview && (
        <div className="space-y-3">
          <img
            src={preview}
            alt="Notebook page"
            className="w-full rounded-xl border border-stone-200 dark:border-stone-600 max-h-56 object-cover"
          />

          {entries.length === 0 && !loading && (
            <div className="flex gap-2">
              <label className="flex-1 text-center border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2.5 text-sm font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors">
                Choose another
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>
              <button
                onClick={extractFromImage}
                className="flex-1 bg-emerald-800 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors"
              >
                Read this page
              </button>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-sm py-4">
              <Loader2 className="animate-spin" size={18} /> Reading the page…
            </div>
          )}

          {error && (
            <p className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {entries.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                Found {entries.length} {entries.length === 1 ? "entry" : "entries"} — check
                they're correct before adding.
                {incompleteCount > 0 && ` ${incompleteCount} need a bit more filled in.`}
              </p>
              <div className="space-y-3">
                {entries.map((en) => (
                  <ExtractedEntryCard
                    key={en.id}
                    entry={en}
                    onUpdate={(field, value) => updateEntry(en.id, field, value)}
                    onRemove={() => removeEntry(en.id)}
                  />
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={handleClose}
                  className="flex-1 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2.5 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={commitEntries}
                  className="flex-1 bg-emerald-800 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors"
                >
                  Add to register
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
