import React from "react";

export default React.memo(function EmptyState({ Icon, message }) {
  return (
    <div className="text-center mt-16">
      {Icon && <Icon className="mx-auto text-stone-300 dark:text-stone-600" size={40} />}
      <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm px-4">{message}</p>
    </div>
  );
});
