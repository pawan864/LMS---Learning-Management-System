import { useState } from "react";
import { X, AlertCircle } from "lucide-react";

export function NotificationBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div className="w-full flex items-center justify-between px-4 py-1.5 text-white text-[11px]" style={{ background: "#1A4A8A" }}>
      <div className="flex items-center gap-2">
        <AlertCircle size={12} style={{ flexShrink: 0 }} />
        <span>JEE Main 2027 Session 1 registration closes <strong>31 Jul 2026</strong> — <a href="#" className="underline">Register on NTA Portal</a> &nbsp;|&nbsp; New mock test uploaded: <a href="#" className="underline">JEE Full Test 5 — Attempt Now</a></span>
      </div>
      <button onClick={() => setVisible(false)} className="ml-4 opacity-60 hover:opacity-100 shrink-0"><X size={13} /></button>
    </div>
  );
}
