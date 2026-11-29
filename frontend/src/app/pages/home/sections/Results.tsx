import { useState } from "react";
import { Trophy, Star, TrendingUp } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";

const EXAM_FILTERS = ["All", "JEE", "NEET", "CUET", "GATE"] as const;
type ExamFilter = (typeof EXAM_FILTERS)[number];

const RANKERS = [
  { name: "Aditi Sharma", exam: "JEE", detail: "AIR 47", score: "99.8 %ile", img: "photo-1494790108377-be9c29b29330" },
  { name: "Rohan Kulkarni", exam: "NEET", detail: "AIR 112", score: "715 / 720", img: "photo-1500648767791-00dcc994a43e" },
  { name: "Sneha Iyer", exam: "JEE", detail: "AIR 203", score: "99.6 %ile", img: "photo-1517841905240-472988babdf9" },
  { name: "Karan Mehta", exam: "CUET", detail: "AIR 9", score: "99.9 %ile", img: "photo-1472099645785-5658abf4ff4e" },
  { name: "Priyanka Das", exam: "NEET", detail: "AIR 58", score: "718 / 720", img: "photo-1544005313-94ddf0286df2" },
  { name: "Vikram Singh", exam: "GATE", detail: "AIR 22", score: "941 / 1000", img: "photo-1507003211169-0a1dd7228f2d" },
  { name: "Ananya Gupta", exam: "JEE", detail: "AIR 315", score: "99.4 %ile", img: "photo-1531123897727-8f129e1688ce" },
  { name: "Farhan Ali", exam: "CUET", detail: "AIR 26", score: "99.7 %ile", img: "photo-1519085360753-af0119f7cbe7" },
];

const RESULT_STATS = [
  { icon: Trophy, value: "14", label: "NEET Top-100 Rankers" },
  { icon: Star, value: "62", label: "JEE Advanced Qualifiers" },
  { icon: TrendingUp, value: "94%", label: "Students Improved Rank" },
];

export function Results() {
  const { t } = useTheme();
  const [filter, setFilter] = useState<ExamFilter>("All");

  const visible = filter === "All" ? RANKERS : RANKERS.filter((r) => r.exam === filter);

  return (
    <section id="results" className="py-16 sm:py-20" style={{ background: t.bgPage }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            Real Outcomes
          </span>
          <h2
            className="font-black mt-2 mb-3"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
          >
            Our Students, Our Results
          </h2>
          <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
            From All India Ranks to board-topping scores — here's proof our method works, across every exam we teach.
          </p>
        </div>

        {/* Exam filter tabs */}
        <div className="flex items-center justify-center flex-wrap gap-2 mb-10">
          {EXAM_FILTERS.map((f) => {
            const isActive = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-2 rounded-full text-[13px] font-bold transition-all duration-300 cursor-pointer"
                style={{
                  background: isActive ? GOLD : t.bgCard,
                  color: isActive ? NAVY : t.textSecondary,
                  border: `1px solid ${isActive ? GOLD : t.border}`,
                }}
              >
                {f}
              </button>
            );
          })}
        </div>

        {/* Ranker grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {visible.map((r) => (
            <div
              key={r.name}
              className="group relative rounded-sm overflow-hidden transition-all duration-300 hover:-translate-y-1.5 cursor-default"
              style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={`https://images.unsplash.com/${r.img}?w=300&h=300&fit=crop&auto=format`}
                  alt={r.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span
                  className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10.5px] font-bold uppercase tracking-wide"
                  style={{ background: GOLD, color: NAVY }}
                >
                  {r.exam}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <Trophy size={13} color={GOLD} />
                  <span className="text-[12px] font-bold" style={{ color: GOLD }}>{r.detail}</span>
                </div>
                <h3 className="font-bold text-[14px] mb-0.5" style={{ color: t.textPrimary }}>{r.name}</h3>
                <p className="text-[12px]" style={{ color: t.textMuted }}>{r.score}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats banner */}
        <div className="rounded-sm p-6 sm:p-8 grid sm:grid-cols-3 gap-6" style={{ background: NAVY }}>
          {RESULT_STATS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex items-center gap-4 group cursor-default">
                <div
                  className="w-12 h-12 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${GOLD}22` }}
                >
                  <Icon size={22} color={GOLD} />
                </div>
                <div>
                  <div className="font-black" style={{ fontFamily: "'JetBrains Mono', monospace", color: "#fff", fontSize: 26 }}>
                    {s.value}
                  </div>
                  <div className="text-white/55 text-[12.5px]">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}