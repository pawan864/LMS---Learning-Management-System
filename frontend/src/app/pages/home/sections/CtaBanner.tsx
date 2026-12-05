import { ArrowRight, Sparkles } from "lucide-react";
import { GOLD, NAVY } from "../../../lib/theme";
import { useHomeCms } from "../cms";

export function CtaBanner({ onRegister }: { onRegister: () => void }) {
  const { cms } = useHomeCms();
  const cta = cms.ctaBanner;
  if (cta.visible === false) return null;

  return (
    <section className="relative overflow-hidden py-16" style={{ background: GOLD }}>
      <div
        className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-20"
        style={{ background: NAVY }}
      />
      <div
        className="absolute -bottom-20 -left-10 w-72 h-72 rounded-full opacity-10"
        style={{ background: NAVY }}
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold uppercase tracking-wide mb-4"
          style={{ background: "rgba(19,33,59,0.1)", color: NAVY, border: `1px solid ${NAVY}30` }}
        >
          <Sparkles size={12} /> {cta.badge}
        </span>

        <h2
          className="font-black mb-3"
          style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(26px, 4vw, 38px)", color: NAVY }}
        >
          {cta.heading}
        </h2>
        <p className="text-[15px] mb-8 max-w-xl mx-auto leading-relaxed" style={{ color: "#5a4310" }}>
          {cta.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onRegister}
            className="group/btn relative overflow-hidden inline-flex items-center gap-2 px-7 py-3.5 rounded-sm text-sm font-bold cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
            style={{ background: NAVY, color: "#fff" }}
          >
            <span className="relative z-10 flex items-center gap-2">
              {cta.buttonLabel}
              <ArrowRight size={15} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
            </span>
            <span
              className="absolute inset-0 scale-x-0 group-hover/btn:scale-x-100 origin-left transition-transform duration-500 ease-out"
              style={{ background: "#1e3a5f" }}
            />
          </button>

          <span className="text-[12.5px] font-medium" style={{ color: "#5a4310" }}>
            No credit card required · Cancel anytime
          </span>
        </div>
      </div>
    </section>
  );
}