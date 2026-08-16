import { useState } from "react";

export function Tooltip2({ content, children }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-xs text-slate-300 shadow-2xl z-50 leading-relaxed">
          {content}
        </span>
      )}
    </span>
  );
}
