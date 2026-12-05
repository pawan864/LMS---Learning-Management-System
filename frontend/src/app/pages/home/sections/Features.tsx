import * as Icons from "lucide-react";
import { useTheme, GOLD } from "../../../lib/theme";
import { useHomeCms } from "../cms";

export function Features() {
  const { t } = useTheme();
  const { cms } = useHomeCms();
  const feat = cms.features;
  if (feat.visible === false) return null;

  return (
    <section id="features" className="py-16 sm:py-20" style={{ background: t.bgCard, borderTop: `1px solid ${t.border}`, borderBottom: `1px solid ${t.border}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            {feat.eyebrow}
          </span>
          <h2
            className="font-black mt-2 mb-3"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
          >
            {feat.heading}
          </h2>
          <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
            {feat.subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {feat.items.map((f, idx) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[f.icon] || Icons.Sparkles;
            return (
              <div
                key={f.id || f.title}
                className="group relative flex gap-4 p-5 rounded-sm transition-all duration-300 hover:-translate-y-1 cursor-default"
                style={{ background: t.bgPage, border: `1px solid ${t.border}` }}
              >
                <div
                  className="absolute top-0 left-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                  style={{ background: GOLD }}
                />

                <div
                  className="w-11 h-11 rounded-sm flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                  style={{ background: `${GOLD}1c` }}
                >
                  {Icon && <Icon size={20} color={GOLD} className="transition-transform duration-300 group-hover:rotate-6" />}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-[15px]" style={{ color: t.textPrimary }}>
                      {f.title}
                    </h3>
                    <span
                      className="text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ color: GOLD }}
                    >
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-[13px] leading-relaxed" style={{ color: t.textSecondary }}>
                    {f.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}