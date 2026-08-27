import React, { useState, useMemo } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import BottomSheet from "../common/BottomSheet";

function formatDateHeader(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function filterByRange(lessons, range) {
  if (range === "all") return lessons;
  const now = new Date();
  let start;
  if (range === "week") {
    const offset = (now.getDay() + 6) % 7;
    start = new Date(now);
    start.setDate(now.getDate() - offset);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  }
  const startStr = start.toISOString().slice(0, 10);
  return lessons.filter((l) => l.date >= startStr);
}

function buildExportText(entries, rangeLabel) {
  const dates = Array.from(new Set(entries.map((e) => e.date))).sort();
  if (dates.length === 0) return `Lesson Register — ${rangeLabel}\n\nNothing logged in this range.`;
  let out = `Lesson Register — ${rangeLabel}\n\n`;
  dates.forEach((date) => {
    out += `${formatDateHeader(date)}\n`;
    entries
      .filter((e) => e.date === date)
      .forEach((e) => {
        out += `- ${e.cls} | ${e.subject}: ${e.topic}`;
        if (e.notes) out += ` (${e.notes})`;
        if (e.hw) out += " [HW]";
        if (e.test) out += " [Test]";
        out += "\n";
      });
    out += "\n";
  });
  return out.trim();
}

export default function ExportSheet({ open, onClose, lessons }) {
  const [exportRange, setExportRange] = useState("week");
  const [copied, setCopied] = useState(false);

  const rangeLabel = exportRange === "week" ? "This week" : exportRange === "month" ? "This month" : "All time";
  const exportEntries = useMemo(() => filterByRange(lessons, exportRange), [lessons, exportRange]);
  const exportText = useMemo(() => buildExportText(exportEntries, rangeLabel), [exportEntries, rangeLabel]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Lesson Register", text: exportText });
      } catch (e) {}
    } else {
      handleCopy();
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Export summary">
      <div className="flex gap-2 mb-3">
        {[
          { id: "week", label: "This week" },
          { id: "month", label: "This month" },
          { id: "all", label: "All time" },
        ].map((r) => (
          <button
            key={r.id}
            onClick={() => setExportRange(r.id)}
            className={`flex-1 text-xs rounded-full py-2 font-semibold transition-colors ${
              exportRange === r.id
                ? "bg-emerald-800 text-white"
                : "bg-white dark:bg-stone-700 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <textarea
        readOnly
        value={exportText}
        rows={10}
        className="w-full border border-stone-300 dark:border-stone-600 rounded-lg px-3 py-2 text-xs bg-white dark:bg-stone-700 text-slate-700 dark:text-slate-200 resize-none font-mono"
      />
      <div className="flex gap-2 mt-4">
        <button
          onClick={handleCopy}
          className="flex-1 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}
        </button>
        <button
          onClick={handleShare}
          className="flex-1 bg-emerald-800 text-white rounded-full py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-emerald-900 transition-colors"
        >
          <Share2 size={15} /> Share
        </button>
      </div>
    </BottomSheet>
  );
}
