import React, { useEffect } from "react";
import { X } from "lucide-react";

export default function BottomSheet({ open, onClose, title, children, maxHeight = "88vh" }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-end justify-center z-30 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-stone-50 dark:bg-stone-800 w-full max-w-md rounded-t-3xl p-5 shadow-2xl overflow-y-auto animate-slideUp"
        style={{ maxHeight }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl text-emerald-900 dark:text-emerald-300">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
