import { useEffect, useState } from "react";
import { Trophy, Star, TrendingUp, Play, X, ExternalLink, Youtube } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";
import { api } from "../../../lib/api";
import {
  DEFAULT_RESULT_CARDS,
  extractYouTubeId,
  resolveResultImage,
  type ResultCardItem,
} from "../data";

const EXAM_FILTERS = ["All", "JEE", "NEET", "CUET", "GATE"] as const;
type ExamFilter = (typeof EXAM_FILTERS)[number];

const RESULT_STATS = [
  { icon: Trophy, value: "14", label: "NEET Top-100 Rankers" },
  { icon: Star, value: "62", label: "JEE Advanced Qualifiers" },
  { icon: TrendingUp, value: "94%", label: "Students Improved Rank" },
];

export function Results() {
  const { t } = useTheme();
  const [filter, setFilter] = useState<ExamFilter>("All");
  const [cards, setCards] = useState<ResultCardItem[]>(DEFAULT_RESULT_CARDS);
  const [activeVideoCard, setActiveVideoCard] = useState<ResultCardItem | null>(null);

  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    api
      .get<{ cards: ResultCardItem[] | null }>("/api/portal-settings/public/home-results")
      .then((res) => {
        if (Array.isArray(res.data?.cards) && res.data.cards.length > 0) {
          setCards(res.data.cards);
        }
      })
      .catch(() => {
        // Fallback silently to DEFAULT_RESULT_CARDS if backend is waking up
      });
  }, []);

  const visible =
    filter === "All"
      ? cards
      : cards.filter((r) => (r.exam || "").toUpperCase() === filter);

  function handleOpenVideo(card: ResultCardItem) {
    const rawUrl = (card.youtubeUrl || "").trim();
    if (!rawUrl) return;
    const ytId = extractYouTubeId(rawUrl);
    if (ytId) {
      setActiveVideoCard(card);
    } else {
      const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
      window.open(normalized, "_blank", "noopener,noreferrer");
    }
  }

  const activeYtId = activeVideoCard ? extractYouTubeId(activeVideoCard.youtubeUrl) : null;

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
                type="button"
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

        {/* Ranker grid (8 cards) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {visible.map((r, idx) => {
            const hasVideo = Boolean((r.youtubeUrl || "").trim());
            return (
              <div
                key={r.id || `${r.name}-${idx}`}
                className="group relative rounded-sm overflow-hidden transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
                style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
              >
                <div
                  className={`relative h-40 overflow-hidden ${hasVideo ? "cursor-pointer" : ""}`}
                  onClick={() => hasVideo && handleOpenVideo(r)}
                >
                  <img
                    src={resolveResultImage(r.img, apiBase)}
                    alt={r.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <span
                    className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10.5px] font-bold uppercase tracking-wide"
                    style={{ background: GOLD, color: NAVY }}
                  >
                    {r.exam}
                  </span>
                  {hasVideo && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenVideo(r);
                      }}
                      title="Watch Student Story on YouTube"
                      className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-90 group-hover:opacity-100 group-hover:bg-black/40 transition-all cursor-pointer"
                    >
                      <span
                        className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
                        style={{ background: "#DC2626", color: "#fff" }}
                      >
                        <Play size={18} fill="#fff" className="ml-0.5" />
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        <Trophy size={13} color={GOLD} />
                        <span className="text-[12px] font-bold" style={{ color: GOLD }}>{r.detail}</span>
                      </div>
                      <span className="text-[11px] font-semibold" style={{ color: t.textMuted }}>{r.score}</span>
                    </div>
                    <h3 className="font-bold text-[14.5px] mb-1" style={{ color: t.textPrimary }}>{r.name}</h3>
                    {r.description && (
                      <p className="text-[12px] leading-relaxed line-clamp-3" style={{ color: t.textSecondary }}>
                        {r.description}
                      </p>
                    )}
                  </div>

                  {hasVideo && (
                    <button
                      type="button"
                      onClick={() => handleOpenVideo(r)}
                      className="mt-1 inline-flex items-center justify-center gap-1.5 w-full py-1.5 px-3 rounded-sm text-[11.5px] font-bold transition-opacity hover:opacity-90 cursor-pointer"
                      style={{ background: "rgba(220,38,38,0.12)", color: "#DC2626", border: "1px solid rgba(220,38,38,0.28)" }}
                    >
                      <Youtube size={14} /> Watch Video Story
                    </button>
                  )}
                </div>
              </div>
            );
          })}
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

      {/* Embedded YouTube Story Modal */}
      {activeVideoCard && activeYtId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          onClick={() => setActiveVideoCard(null)}
        >
          <div
            className="w-full max-w-3xl rounded-md overflow-hidden shadow-2xl page-enter"
            style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: t.divider }}>
              <div>
                <div className="text-sm font-bold" style={{ color: t.textPrimary }}>
                  {activeVideoCard.name} — {activeVideoCard.exam} {activeVideoCard.detail}
                </div>
                {activeVideoCard.description && (
                  <div className="text-[11px]" style={{ color: t.textMuted }}>
                    {activeVideoCard.description}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeVideoCard.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1"
                  style={{ background: t.bgInput, color: t.textPrimary }}
                >
                  <ExternalLink size={12} /> YouTube
                </a>
                <button
                  type="button"
                  onClick={() => setActiveVideoCard(null)}
                  className="p-1 rounded cursor-pointer"
                  style={{ color: t.textMuted }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeYtId}?autoplay=1&rel=0`}
                title={`${activeVideoCard.name} Result Story`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
