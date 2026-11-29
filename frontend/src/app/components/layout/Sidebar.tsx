import { useState } from "react";
import type { ElementType } from "react";
import { X } from "lucide-react";
import { useTheme, GOLD } from "../../lib/theme";

export function Sidebar({ nav, activePage, setPage, open, onClose, iconSize = 21, width = 78 }: {
  nav: { id: string; icon: ElementType; label: string }[];
  activePage: string; setPage: (p: string) => void; open: boolean; onClose: () => void;
  iconSize?: number;
  width?: number;
}) {
  const { t } = useTheme();
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />}
      <style>{`
        .admin-sidebar-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(232,163,61,0.35) transparent;
        }
        .admin-sidebar-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-thumb {
          background-color: rgba(232,163,61,0.3);
          border-radius: 999px;
          transition: background-color 0.2s ease;
        }
        .admin-sidebar-scroll:hover::-webkit-scrollbar-thumb {
          background-color: rgba(232,163,61,0.55);
        }
        .admin-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background-color: ${GOLD};
        }
      `}</style>
      <aside
        className={`admin-sidebar-scroll fixed lg:sticky top-0 lg:top-[64px] left-0 h-screen lg:h-[calc(100vh-64px)] z-40 lg:z-auto flex flex-col shrink-0 overflow-y-auto transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ background: t.bgSidebar, width }}
      >
        <button
          onClick={onClose}
          className="lg:hidden absolute top-3 right-2 p-1 text-white/50 hover:text-white cursor-pointer transition-all duration-200 hover:scale-125 hover:rotate-90"
        >
          <X size={14} />
        </button>
        <nav className="flex flex-col items-center gap-0.5 pt-2 pb-6">
          {nav.map(({ id, icon: Icon, label }) => {
            const active = activePage === id;
            const isHovered = hovered === id;
            return (
              <button
                key={id}
                onClick={() => { setPage(id); onClose(); }}
                onMouseEnter={() => setHovered(id)}
                onMouseLeave={() => setHovered(null)}
                className="flex flex-col items-center gap-1 w-full px-1.5 py-2.5 transition-colors duration-150 cursor-pointer active:scale-95 group"
                style={{
                  background: active
                    ? "rgba(232,163,61,0.12)"
                    : isHovered
                    ? "rgba(255,255,255,0.06)"
                    : "transparent",
                  borderLeft: `3px solid ${active ? GOLD : isHovered ? "rgba(232,163,61,0.4)" : "transparent"}`,
                }}
              >
                <Icon
                  size={iconSize}
                  className="transition-transform duration-150 group-hover:scale-110"
                  style={{
                    color: active ? GOLD : isHovered ? "rgba(232,163,61,0.85)" : "rgba(255,255,255,0.45)",
                  }}
                />
                <span
                  className="text-center leading-tight transition-colors duration-200"
                  style={{
                    fontSize: width > 90 ? 10 : 8.5,
                    color: active ? GOLD : isHovered ? "rgba(232,163,61,0.75)" : "rgba(255,255,255,0.4)",
                    fontWeight: active ? 700 : 400,
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}