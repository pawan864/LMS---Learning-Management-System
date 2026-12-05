import { Trophy } from "lucide-react";
import { useTheme, GOLD } from "../../../lib/theme";
import { useHomeCms } from "../cms";

export function ResultsTicker() {
  const { t, isDark } = useTheme();
  const { cms } = useHomeCms();
  if (cms.ticker.visible === false || cms.ticker.items.length === 0) return null;
  const loop = [...cms.ticker.items, ...cms.ticker.items];
  const bg = isDark ? "#FFFFFF" : t.bgCard;

  function goToResults() {
    const el = document.querySelector("#results");
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 118;
    window.scrollTo({ top, behavior: "smooth" });
  }

  return (
    <div
      className="sticky top-[65px] z-40 w-full overflow-hidden py-3"
      style={{ background: bg, borderBottom: `1px solid ${t.borderStrong}`, borderTop: `2px solid ${GOLD}` }}
    >
      {/* edge fade masks so items appear to flow in/out smoothly */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10" style={{ background: `linear-gradient(90deg, ${bg}, transparent)` }} />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10" style={{ background: `linear-gradient(270deg, ${bg}, transparent)` }} />

      <div className="flex items-center gap-10 animate-marquee whitespace-nowrap">
        {loop.map((h, i) => (
          <button
            key={i}
            type="button"
            onClick={goToResults}
            className="group flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Trophy size={14} color={h.color} />
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide underline-offset-2 group-hover:underline transition-transform duration-150 group-hover:scale-105"
              style={{
                color: h.color,
                background: h.bg,
                border: `1px solid ${h.color}45`,
              }}
            >
              Click here
            </span>
            <span className="text-[13px] font-semibold group-hover:underline underline-offset-2" style={{ color: h.color }}>
              {h.title}
            </span>
            <span className="text-[11px]" style={{ color: isDark ? "#6B7280" : t.textMuted }}>· {h.date}</span>
          </button>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-marquee {
          animation: marquee 11s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}