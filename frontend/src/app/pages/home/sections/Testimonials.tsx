import { useState } from "react";
import { Quote } from "lucide-react";
import { GOLD, NAVY } from "../../../lib/theme";
import { resolveResultImage, useHomeCms } from "../cms";

export function Testimonials() {
  const { cms } = useHomeCms();
  const [isPaused, setIsPaused] = useState(false);
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const testi = cms.testimonials;
  if (testi.visible === false || testi.items.length === 0) return null;

  // duplicate the list so the marquee loops seamlessly
  const loopItems = [...testi.items, ...testi.items];

  return (
    <section id="testimonials" className="py-16 sm:py-20 overflow-hidden" style={{ background: NAVY }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
          {testi.eyebrow}
        </span>
        <h2
          className="font-black mt-2 mb-10"
          style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: "#fff" }}
        >
          {testi.heading}
        </h2>
      </div>

      <div
        className="relative w-full"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* fade edges */}
        <div className="pointer-events-none absolute left-0 top-0 h-full w-16 sm:w-32 z-10" style={{ background: `linear-gradient(to right, ${NAVY}, transparent)` }} />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-16 sm:w-32 z-10" style={{ background: `linear-gradient(to left, ${NAVY}, transparent)` }} />

        <div
          className="flex gap-5 w-max"
          style={{
            animation: "marqueeSlide 35s linear infinite",
            animationPlayState: isPaused ? "paused" : "running",
          }}
        >
          {loopItems.map((item, i) => (
            <div
              key={`${item.id || item.name}-${i}`}
              className="shrink-0 w-[300px] sm:w-[360px] rounded-sm p-6 sm:p-7 text-left transition-transform duration-300 hover:-translate-y-1 cursor-default"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <Quote size={26} color={GOLD} className="mb-4 opacity-60" />
              <p className="text-white/85 text-[14px] leading-relaxed mb-6 min-h-[80px]">
                "{item.quote}"
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={resolveResultImage(item.img, apiBase)}
                  alt={item.name}
                  className="w-11 h-11 rounded-full object-cover"
                  style={{ border: `2px solid ${GOLD}` }}
                />
                <div>
                  <div className="font-bold text-white text-[13.5px]">{item.name}</div>
                  <div className="text-[11.5px]" style={{ color: GOLD }}>{item.result}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marqueeSlide {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}