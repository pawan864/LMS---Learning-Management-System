import { ArrowRight, Users } from "lucide-react";
import { useTheme, GOLD } from "../../../lib/theme";
import { useHomeCms } from "../cms";

export function Programs({ onEnroll }: { onEnroll: (programName: string) => void }) {
  const { t } = useTheme();
  const { cms } = useHomeCms();
  const sec = cms.programs;
  if (sec.visible === false) return null;

  return (
    <section id="programs" className="py-16 sm:py-20" style={{ background: t.bgPage }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            {sec.eyebrow}
          </span>
          <h2
            className="font-black mt-2 mb-3"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
          >
            {sec.heading}
          </h2>
          <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
            {sec.subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sec.items.map((p) => (
            <div
              key={p.id || p.name}
              className="group relative rounded-sm p-5 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer"
              style={{ background: t.bgCard, border: `1px solid ${t.border}`, boxShadow: "0 0 0 rgba(0,0,0,0)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = `0 12px 28px -8px ${p.color}33`; (e.currentTarget as HTMLDivElement).style.borderColor = p.color; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 0 0 rgba(0,0,0,0)"; (e.currentTarget as HTMLDivElement).style.borderColor = t.border; }}
            >
              <div
                className="absolute top-0 left-0 h-full w-[3px] scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top"
                style={{ background: p.color }}
              />

              <div className="flex items-start justify-between mb-3">
                <span
                  className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wide"
                  style={{ background: p.bg, color: p.color }}
                >
                  {p.tag}
                </span>
                <span className="flex items-center gap-1 text-[11px]" style={{ color: t.textMuted }}>
                  <Users size={12} /> {p.students}
                </span>
              </div>

              <h3 className="font-bold text-[17px] mb-1.5 transition-colors duration-300" style={{ color: t.textPrimary }}>
                {p.name}
              </h3>
              <p className="text-[13px] leading-relaxed mb-1.5" style={{ color: t.textSecondary }}>
                {p.desc}
              </p>
              <p className="text-[12px] font-semibold mb-4" style={{ color: p.color }}>
                {p.duration}
              </p>

              <button
                onClick={() => {
                  if (p.linkUrl && /^https?:\/\//i.test(p.linkUrl.trim())) {
                    window.open(p.linkUrl.trim(), "_blank", "noopener,noreferrer");
                  } else {
                    onEnroll(p.name);
                  }
                }}
                className="group/btn relative w-full overflow-hidden flex items-center justify-center gap-1.5 py-2.5 rounded-sm text-[13px] font-bold cursor-pointer"
                style={{ background: t.bgInput, color: t.textPrimary, border: `1px solid ${t.borderStrong}` }}
              >
                <span
                  className="absolute inset-0 scale-x-0 group-hover/btn:scale-x-100 origin-left transition-transform duration-500 ease-out"
                  style={{ background: "#2563eb" }}
                />
                <span className="relative z-10 flex items-center gap-1.5 transition-colors duration-500 group-hover/btn:text-white">
                  Enroll Now
                  <ArrowRight size={14} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}