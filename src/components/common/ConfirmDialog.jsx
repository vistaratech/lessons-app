import React from "react";

export default function ConfirmDialog({ open, message, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 px-6 animate-fadeIn">
      <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 w-full max-w-xs shadow-2xl animate-scaleIn">
        <p className="text-slate-700 dark:text-slate-200 text-sm">{message}</p>
        <div className="flex gap-2 mt-4">
          <button
            onClick={onCancel}
            className="flex-1 border border-stone-300 dark:border-stone-600 text-slate-600 dark:text-slate-300 rounded-full py-2 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-700 hover:bg-red-800 text-white rounded-full py-2 text-sm font-semibold transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
