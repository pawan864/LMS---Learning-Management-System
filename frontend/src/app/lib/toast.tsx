import { createContext, useContext, useState, useCallback } from "react";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { GOLD, NAVY } from "./theme";

interface Toast { id: number; message: string; }

const ToastCtx = createContext<{ notify: (msg: string) => void }>({ notify: () => {} });
export const useToast = () => useContext(ToastCtx).notify;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2800);
  }, []);

  return (
    <ToastCtx.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-sm shadow-lg text-white text-[12px] font-medium animate-in fade-in slide-in-from-bottom-2"
            style={{ background: NAVY, border: `1px solid ${GOLD}` }}
          >
            <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: GOLD }}>
              <Check size={10} color={NAVY} />
            </span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
