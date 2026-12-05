import { useState } from "react";
import * as Icons from "lucide-react";
import { Target, Eye, Linkedin, Quote } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";
import { resolveResultImage, useHomeCms } from "../cms";

const TABS = [
  { key: "story", label: "Our Story" },
  { key: "mission", label: "Mission & Vision" },
  { key: "team", label: "Leadership" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function About() {
  const { t } = useTheme();
  const { cms } = useHomeCms();
  const about = cms.about;
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const [activeTab, setActiveTab] = useState<TabKey>("story");
  const [hoveredMember, setHoveredMember] = useState<number | null>(null);

  if (about.visible === false) return null;

  return (
    <section id="about" className="py-16 sm:py-20" style={{ background: t.bgPage }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            {about.eyebrow}
          </span>
          <h2
            className="font-black mt-2 mb-3"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
          >
            {about.heading}
          </h2>
          <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
            {about.subtitle}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center justify-center gap-2 mb-12">
          <div className="inline-flex p-1 rounded-sm gap-1" style={{ background: t.bgCard, border: `1px solid ${t.border}` }}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="relative px-4 py-2 rounded-sm text-[13px] font-bold transition-all duration-300 cursor-pointer"
                  style={{
                    background: isActive ? GOLD : "transparent",
                    color: isActive ? NAVY : t.textSecondary,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Story tab: timeline */}
        {activeTab === "story" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
            {about.milestones.map((m, i) => (
              <div
                key={m.id || m.year}
                className="group relative p-5 rounded-sm transition-all duration-300 hover:-translate-y-1.5 cursor-default"
                style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = GOLD; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = t.border; }}
              >
                <div
                  className="absolute top-0 left-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                  style={{ background: GOLD }}
                />
                <div
                  className="font-black mb-2 transition-colors duration-300"
                  style={{ fontFamily: "'JetBrains Mono', monospace", color: GOLD, fontSize: 22 }}
                >
                  {m.year}
                </div>
                <h3 className="font-bold text-[14.5px] mb-1.5" style={{ color: t.textPrimary }}>
                  {m.title}
                </h3>
                <p className="text-[12.5px] leading-relaxed" style={{ color: t.textSecondary }}>
                  {m.desc}
                </p>
                <span
                  className="absolute bottom-4 right-4 text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ color: GOLD }}
                >
                  0{i + 1}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Mission tab */}
        {activeTab === "mission" && (
          <div className="grid sm:grid-cols-2 gap-5 mb-14 max-w-4xl mx-auto">
            <div
              className="group relative p-6 rounded-sm overflow-hidden transition-all duration-300 hover:-translate-y-1.5"
              style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
            >
              <div className="w-12 h-12 rounded-sm flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: `${GOLD}1c` }}>
                <Target size={22} color={GOLD} />
              </div>
              <h3 className="font-bold text-[16px] mb-2" style={{ color: t.textPrimary }}>{about.missionTitle}</h3>
              <p className="text-[13.5px] leading-relaxed" style={{ color: t.textSecondary }}>
                {about.missionDesc}
              </p>
            </div>
            <div
              className="group relative p-6 rounded-sm overflow-hidden transition-all duration-300 hover:-translate-y-1.5"
              style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
            >
              <div className="w-12 h-12 rounded-sm flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: `${GOLD}1c` }}>
                <Eye size={22} color={GOLD} />
              </div>
              <h3 className="font-bold text-[16px] mb-2" style={{ color: t.textPrimary }}>{about.visionTitle}</h3>
              <p className="text-[13.5px] leading-relaxed" style={{ color: t.textSecondary }}>
                {about.visionDesc}
              </p>
            </div>
          </div>
        )}

        {/* Team tab */}
        {activeTab === "team" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
            {about.team.map((member, i) => (
              <div
                key={member.id || member.name}
                className="group relative rounded-sm overflow-hidden transition-all duration-300 hover:-translate-y-1.5 cursor-default"
                style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
                onMouseEnter={() => setHoveredMember(i)}
                onMouseLeave={() => setHoveredMember(null)}
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={resolveResultImage(member.img, apiBase)}
                    alt={member.name}
                    className="w-full h-full object-cover transition-transform duration-500"
                    style={{ transform: hoveredMember === i ? "scale(1.08)" : "scale(1)" }}
                  />
                  <div
                    className="absolute inset-0 flex items-center justify-center gap-2 transition-opacity duration-300"
                    style={{ background: "rgba(19,33,59,0.55)", opacity: hoveredMember === i ? 1 : 0 }}
                  >
                    <a href={member.linkedinUrl || "#"} target={member.linkedinUrl && member.linkedinUrl !== "#" ? "_blank" : undefined} rel="noopener noreferrer" className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: GOLD }}>
                      <Linkedin size={14} color={NAVY} />
                    </a>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-[14px]" style={{ color: t.textPrimary }}>{member.name}</h3>
                  <p className="text-[12px] font-semibold mb-1" style={{ color: GOLD }}>{member.role}</p>
                  <p className="text-[11.5px]" style={{ color: t.textMuted }}>{member.tag}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats + founder quote */}
        <div
          className="rounded-sm p-6 sm:p-8 grid sm:grid-cols-2 gap-8 items-center"
          style={{ background: NAVY }}
        >
          <div className="flex items-start gap-3">
            <Quote size={28} color={GOLD} className="shrink-0 opacity-70" />
            <div>
              <p className="text-white/85 text-[14px] leading-relaxed mb-3">
                {about.quoteText}
              </p>
              <p className="text-white text-[13px] font-bold">{about.quoteAuthor}</p>
              <p className="text-[11.5px]" style={{ color: GOLD }}>{about.quoteRole}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {about.stats.map((s) => {
              const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[s.icon] || Icons.Award;
              return (
                <div key={s.label} className="group cursor-default transition-transform duration-300 hover:-translate-y-1">
                  <Icon size={16} color={GOLD} className="mb-1.5" />
                  <div className="font-black" style={{ fontFamily: "'JetBrains Mono', monospace", color: "#fff", fontSize: 21 }}>
                    {s.value}
                  </div>
                  <div className="text-white/50 text-[11px] mt-0.5">{s.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}