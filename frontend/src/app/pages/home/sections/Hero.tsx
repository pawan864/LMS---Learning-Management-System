import { useState, useEffect, useRef } from "react";
import { ArrowRight, Play, CheckCircle2 } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";
import { STATS } from "../data";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=900&q=70&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&q=70&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=70&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=70&auto=format&fit=crop",
];

// duplicate first image at the end so the strip can slide seamlessly into a "loop"
const SLIDES = [...HERO_IMAGES, HERO_IMAGES[0]];

export function Hero({ onRegister, onExplore }: { onRegister: () => void; onExplore: () => void }) {
  const { t } = useTheme();
  const [slideIdx, setSlideIdx] = useState(0);
  const [withTransition, setWithTransition] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setSlideIdx((i) => i + 1), 3500);
    return () => clearInterval(id);
  }, []);

  // when we land on the duplicated last slide, snap back to real index 0 instantly (no animation)
  useEffect(() => {
    if (slideIdx === SLIDES.length - 1) {
      const timeout = setTimeout(() => {
        setWithTransition(false);
        setSlideIdx(0);
      }, 700); // matches transition duration
      return () => clearTimeout(timeout);
    } else {
      setWithTransition(true);
    }
  }, [slideIdx]);

  const dotIdx = slideIdx % HERO_IMAGES.length;

  return (
    <section id="top" className="relative overflow-hidden" style={{ background: NAVY }}>
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: "url(https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1600&q=60&auto=format&fit=crop)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(19,33,59,0.85) 0%, rgba(19,33,59,0.97) 100%)" }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold uppercase tracking-wide mb-5 transition-transform duration-300 hover:scale-105" style={{ background: "rgba(232,163,61,0.15)", color: GOLD, border: `1px solid ${GOLD}40` }}>
              <CheckCircle2 size={12} /> Admissions Open · 2026–27 Batches
            </span>
            <h1 className="font-black leading-[1.05] mb-5" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(36px, 5.5vw, 60px)", color: "#fff" }}>
              India's Most Focused<br />Exam Prep Platform
            </h1>
            <p className="text-white/65 text-[15.5px] sm:text-base leading-relaxed mb-8 max-w-lg">
              Live classes, mock tests, deep analytics and 24×7 doubt resolution for JEE, NEET, CUET, GATE and Government exams — all on one platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 mb-10">
              <button
                onClick={onRegister}
                className="group/btn relative overflow-hidden flex items-center gap-2 px-6 py-3 rounded-sm text-sm font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                <span className="relative z-10 flex items-center gap-2 transition-transform duration-300 group-hover/btn:translate-x-0.5">
                  Start Free Trial <ArrowRight size={15} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                </span>
              </button>
              <button
                onClick={onExplore}
                className="flex items-center gap-2 px-6 py-3 rounded-sm text-sm font-bold text-white transition-all duration-300 hover:bg-white/10 hover:scale-[1.03] cursor-pointer"
                style={{ border: "1px solid rgba(255,255,255,0.3)" }}
              >
                <Play size={14} /> Explore Programs
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {STATS.map((s) => (
                <div key={s.label} className="group cursor-default transition-transform duration-300 hover:-translate-y-1">
                  <div className="font-black transition-colors duration-300" style={{ fontFamily: "'JetBrains Mono', monospace", color: GOLD, fontSize: 23 }}>
                    {s.value}
                  </div>
                  <div className="text-white/50 text-[11.5px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="relative rounded-sm overflow-hidden shadow-2xl h-[420px]" style={{ border: "1px solid rgba(255,255,255,0.12)" }}>
              <div
                className="flex h-full"
                style={{
                  width: `${SLIDES.length * 100}%`,
                  transform: `translateX(-${slideIdx * (100 / SLIDES.length)}%)`,
                  transition: withTransition ? "transform 0.7s ease-in-out" : "none",
                }}
              >
                {SLIDES.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="Students in live class"
                    className="h-full object-cover shrink-0"
                    style={{ width: `${100 / SLIDES.length}%` }}
                  />
                ))}
              </div>

              <div className="absolute bottom-4 right-4 flex gap-1.5 z-10">
                {HERO_IMAGES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setWithTransition(true); setSlideIdx(i); }}
                    className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                    style={{ width: i === dotIdx ? 20 : 7, background: i === dotIdx ? GOLD : "rgba(255,255,255,0.4)" }}
                  />
                ))}
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 rounded-sm px-4 py-3 shadow-xl flex items-center gap-3 transition-transform duration-300 hover:-translate-y-1" style={{ background: t.bgCard, border: `1px solid ${t.border}` }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "#F0FDF4" }}>
                <CheckCircle2 size={16} color="#15803D" />
              </div>
              <div>
                <div className="text-[12.5px] font-bold" style={{ color: t.textPrimary }}>14 Students</div>
                <div className="text-[10.5px]" style={{ color: t.textMuted }}>in NEET Top 100 this year</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}