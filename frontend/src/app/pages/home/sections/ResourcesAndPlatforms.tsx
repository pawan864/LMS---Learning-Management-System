import { useState } from "react";
import * as Icons from "lucide-react";
import { ArrowRight, Layers, Sparkles, ExternalLink } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";
import { useHomeCms } from "../cms";

function renderIconByName(name: string, size = 20, Fallback: Icons.LucideIcon = Icons.FileText) {
  const registry = Icons as unknown as Record<string, Icons.LucideIcon>;
  const Comp = registry[name] || Fallback;
  return <Comp size={size} />;
}

export function ResourcesAndPlatforms({
  onLogin,
  onRegister,
}: {
  onLogin: () => void;
  onRegister: () => void;
}) {
  const { t } = useTheme();
  const { cms } = useHomeCms();
  const [selectedCat, setSelectedCat] = useState("All");

  const sr = cms.studyResources;
  const platSec = cms.platforms;

  const categories = [
    "All",
    ...Array.from(new Set(sr.cards.map((c) => c.category).filter(Boolean))),
  ];
  const visibleCards =
    selectedCat === "All" ? sr.cards : sr.cards.filter((c) => c.category === selectedCat);

  function openUrlOrPortal(linkUrl?: string) {
    const raw = (linkUrl || "").trim();
    if (raw) {
      if (raw.startsWith("#")) {
        document.querySelector(raw)?.scrollIntoView({ behavior: "smooth" });
      } else {
        const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
        window.open(href, "_blank", "noopener,noreferrer");
      }
      return;
    }
    onLogin();
  }

  return (
    <>
      {sr.visible !== false && (
        <section id="study-resources" className="py-16 sm:py-20" style={{ background: t.bgCard }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                <Layers size={13} /> {sr.eyebrow}
              </span>
              <h2
                className="font-black mt-2 mb-3"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
              >
                {sr.heading}
              </h2>
              <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
                {sr.subtitle}
              </p>
            </div>

            <div className="flex items-center justify-center flex-wrap gap-2 mb-10">
              {categories.map((cat) => {
                const active = selectedCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className="px-4 py-2 rounded-full text-[13px] font-bold transition-all duration-300 cursor-pointer"
                    style={{
                      background: active ? GOLD : t.bgPage,
                      color: active ? NAVY : t.textSecondary,
                      border: `1px solid ${active ? GOLD : t.border}`,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleCards.map((card) => (
                <div
                  key={card.id || card.title}
                  className="group rounded-sm p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
                  style={{ background: t.bgPage, border: `1px solid ${t.border}` }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div
                        className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{ background: `${card.color || GOLD}15`, color: card.color || GOLD }}
                      >
                        {renderIconByName(card.iconName, 20, Icons.FileText)}
                      </div>
                      <span
                        className="px-2 py-0.5 rounded text-[10.5px] font-bold uppercase tracking-wide"
                        style={{ background: `${GOLD}20`, color: GOLD }}
                      >
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-[15px] mb-1.5" style={{ color: t.textPrimary }}>
                      {card.title}
                    </h3>
                    <p className="text-[12.5px] leading-relaxed mb-3" style={{ color: t.textSecondary }}>
                      {card.desc}
                    </p>
                    <ul className="space-y-1 mb-4">
                      {(card.highlights || []).map((h, i) => (
                        <li key={`${h}-${i}`} className="text-[11.5px] flex items-center gap-1.5" style={{ color: t.textMuted }}>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: GOLD }} />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => openUrlOrPortal(card.linkUrl)}
                    className="w-full py-2 px-3 rounded-sm text-[12px] font-bold flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ background: t.bgCard, color: t.textPrimary, border: `1px solid ${t.borderStrong}` }}
                  >
                    {card.linkUrl ? (
                      <>
                        Open Resource <ExternalLink size={12} />
                      </>
                    ) : (
                      <>
                        Access in Portal <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {platSec.visible !== false && (
        <section id="platforms" className="py-16 sm:py-20" style={{ background: t.bgPage }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                <Sparkles size={13} /> {platSec.eyebrow}
              </span>
              <h2
                className="font-black mt-2 mb-3"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
              >
                {platSec.heading}
              </h2>
              <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
                {platSec.subtitle}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {platSec.cards.map((plat) => (
                <div
                  key={plat.id || plat.name}
                  className="group rounded-sm p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
                  style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div
                        className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{ background: `${plat.color || GOLD}15`, color: plat.color || GOLD }}
                      >
                        {renderIconByName(plat.iconName, 20, Icons.Monitor)}
                      </div>
                      <span
                        className="px-2 py-0.5 rounded text-[10.5px] font-bold uppercase tracking-wide"
                        style={{ background: t.bgInput, color: t.textMuted }}
                      >
                        {plat.tag}
                      </span>
                    </div>
                    <h3 className="font-bold text-[15px] mb-1.5" style={{ color: t.textPrimary }}>
                      {plat.name}
                    </h3>
                    <p className="text-[12.5px] leading-relaxed mb-3" style={{ color: t.textSecondary }}>
                      {plat.desc}
                    </p>
                    <ul className="space-y-1 mb-4">
                      {(plat.features || []).map((f, i) => (
                        <li key={`${f}-${i}`} className="text-[11.5px] flex items-center gap-1.5" style={{ color: t.textMuted }}>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: plat.color || GOLD }} />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openUrlOrPortal(plat.linkUrl)}
                      className="flex-1 py-2 px-3 rounded-sm text-[12px] font-bold cursor-pointer transition-opacity hover:opacity-90"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      {plat.linkUrl ? "Open Link" : "Launch Portal"}
                    </button>
                    <button
                      type="button"
                      onClick={onRegister}
                      className="py-2 px-3 rounded-sm text-[12px] font-bold cursor-pointer transition-opacity hover:opacity-80"
                      style={{ background: t.bgInput, color: t.textPrimary, border: `1px solid ${t.border}` }}
                    >
                      Try Free
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
