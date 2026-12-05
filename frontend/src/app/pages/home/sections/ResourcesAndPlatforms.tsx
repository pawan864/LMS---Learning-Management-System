import { useState } from "react";
import {
  FileText, Video, Globe2, Presentation, BookCheck, Calculator,
  NotebookPen, Compass, GraduationCap, Monitor, ShieldCheck, Bot,
  ArrowRight, Layers, Sparkles,
} from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";

const RESOURCE_CATEGORIES = [
  "All",
  "PDF Notes",
  "Video Lectures",
  "Daily GK & GS",
  "PPT",
  "PYQs",
  "More",
] as const;
type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

const STUDY_RESOURCE_CARDS = [
  {
    id: "pdf-notes",
    category: "PDF Notes",
    badge: "250+ PDFs",
    title: "PDF Notes & Handwritten Guides",
    desc: "Structured NCERT highlights, handwritten topper notes, and chapter summaries ready for fast download.",
    highlights: ["Chapter-wise Concept Notes", "Highlighted NCERT Extracts", "Print-Ready Revision Sets"],
    icon: FileText,
    color: "#1D4ED8",
  },
  {
    id: "video-lectures",
    category: "Video Lectures",
    badge: "HD Lectures",
    title: "Video Lectures & One-Shots",
    desc: "Concept-first recorded masterclasses, animated problem solving, and exam-week marathon revision videos.",
    highlights: ["Chapter Masterclasses", "One-Shot Marathon Series", "Step-by-Step Numericals"],
    icon: Video,
    color: "#DC2626",
  },
  {
    id: "daily-gk-gs",
    category: "Daily GK & GS",
    badge: "Updated Daily",
    title: "Daily GK & GS Capsules",
    desc: "Bite-sized daily current affairs, static GK compendiums, polity, economy, and general science digests.",
    highlights: ["Daily 10-Min CA Digest", "Static GK & GS One-Liners", "Monthly Compilation PDFs"],
    icon: Globe2,
    color: "#15803D",
  },
  {
    id: "ppt-decks",
    category: "PPT",
    badge: "Visual Slides",
    title: "PPT Classroom Presentations",
    desc: "Clean visual slide decks used in live lectures — packed with flowcharts, reaction maps, and diagrams.",
    highlights: ["Flowchart Concept Decks", "Diagram & Mechanism Slides", "Quick Classroom Recaps"],
    icon: Presentation,
    color: "#C2410C",
  },
  {
    id: "pyqs",
    category: "PYQs",
    badge: "10+ Years",
    title: "PYQs (Previous Year Questions)",
    desc: "Solved chapter-wise previous year papers for JEE, NEET, CUET, GATE, and Govt exams with detailed keys.",
    highlights: ["Topic-Tagged PYQ Bank", "Detailed Solution Keys", "Trend & Frequency Tags"],
    icon: BookCheck,
    color: "#7C3AED",
  },
  {
    id: "formula-sheets",
    category: "More",
    badge: "Quick Recall",
    title: "Formula & Cheat Sheets",
    desc: "Single-page formula sheets, physics constants, named organic reactions, and maths identities for last-day recall.",
    highlights: ["Physics Formula Bank", "Organic Reaction Maps", "Maths Identity Cards"],
    icon: Calculator,
    color: "#0E7490",
  },
  {
    id: "dpps",
    category: "More",
    badge: "Daily Practice",
    title: "DPPs & Practice Workbooks",
    desc: "Daily Practice Problems graded Easy → Advanced with hints so you build speed and accuracy every day.",
    highlights: ["Level-Graded Worksheets", "Full Hint Explanations", "Self-Check Answer Keys"],
    icon: NotebookPen,
    color: "#BE185D",
  },
  {
    id: "syllabus-planner",
    category: "More",
    badge: "Roadmaps",
    title: "Syllabus Tracker & Weightage",
    desc: "Official exam syllabi, high-weightage chapter priority charts, and weekly revision countdown planners.",
    highlights: ["High-Yield Topic Matrix", "Weekly Revision Planner", "Cut-off Trend Benchmarks"],
    icon: Compass,
    color: "#B45309",
  },
];

const PLATFORM_CARDS = [
  {
    name: "Student Learning Portal",
    tag: "For Aspirants",
    desc: "Join live classes, watch recorded lectures, attempt CBT mock tests, track attendance, and resolve doubts 24×7.",
    features: ["Live & Recorded Library", "Test Analytics & Rank Cards", "Certificates & Career Hub"],
    icon: GraduationCap,
    color: "#1D4ED8",
  },
  {
    name: "Faculty Teaching Studio",
    tag: "For Educators",
    desc: "Go live with one click, upload up to 500 MB videos/PDFs/links, manage question banks, and monitor batch performance.",
    features: ["One-Click Class Hosting", "Multi-Format Content Upload", "Real-Time Batch Analytics"],
    icon: Monitor,
    color: "#15803D",
  },
  {
    name: "Admin Command Console",
    tag: "For Management",
    desc: "Manage students, faculty dashboards, batch enrollments, fee collections, audit logs, and live portal settings.",
    features: ["Full Faculty & Student Control", "Homepage & Portal CMS", "Fee & Revenue Oversight"],
    icon: ShieldCheck,
    color: "#7C3AED",
  },
  {
    name: "AI & CBT Assessment Engine",
    tag: "Smart Platform",
    desc: "AI study & content assistant paired with NTA-pattern Computer Based Testing for instant rank and accuracy feedback.",
    features: ["AI Study & Content Helper", "Real-Time Socket.IO Sync", "Desktop, Tablet & Mobile Web"],
    icon: Bot,
    color: "#C2410C",
  },
];

export function ResourcesAndPlatforms({
  onLogin,
  onRegister,
}: {
  onLogin: () => void;
  onRegister: () => void;
}) {
  const { t } = useTheme();
  const [selectedCat, setSelectedCat] = useState<ResourceCategory>("All");

  const visibleCards =
    selectedCat === "All"
      ? STUDY_RESOURCE_CARDS
      : STUDY_RESOURCE_CARDS.filter((c) => c.category === selectedCat);

  return (
    <>
      {/* STUDY RESOURCES SECTION */}
      <section id="study-resources" className="py-16 sm:py-20" style={{ background: t.bgCard }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
              <Layers size={13} /> Free & Portal Study Vault
            </span>
            <h2
              className="font-black mt-2 mb-3"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
            >
              Study Resources
            </h2>
            <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
              Everything you need in one place — PDF Notes, Video Lectures, Daily GK &amp; GS, PPT Slides, PYQs, Formula Sheets, and DPPs.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center justify-center flex-wrap gap-2 mb-10">
            {RESOURCE_CATEGORIES.map((cat) => {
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

          {/* Study Resource Cards Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="group rounded-sm p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
                  style={{ background: t.bgPage, border: `1px solid ${t.border}` }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div
                        className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{ background: `${card.color}15`, color: card.color }}
                      >
                        <Icon size={20} />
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
                      {card.highlights.map((h) => (
                        <li key={h} className="text-[11.5px] flex items-center gap-1.5" style={{ color: t.textMuted }}>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: GOLD }} />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={onLogin}
                    className="w-full py-2 px-3 rounded-sm text-[12px] font-bold flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ background: t.bgCard, color: t.textPrimary, border: `1px solid ${t.borderStrong}` }}
                  >
                    Access in Portal <ArrowRight size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PLATFORMS SECTION */}
      <section id="platforms" className="py-16 sm:py-20" style={{ background: t.bgPage }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
              <Sparkles size={13} /> Unified Ecosystem
            </span>
            <h2
              className="font-black mt-2 mb-3"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
            >
              Our Learning Platforms
            </h2>
            <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
              Dedicated portals for Students, Faculty, and Administrators — powered by real-time updates, AI assistance, and interactive testing.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLATFORM_CARDS.map((plat) => {
              const Icon = plat.icon;
              return (
                <div
                  key={plat.name}
                  className="group rounded-sm p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
                  style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div
                        className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{ background: `${plat.color}15`, color: plat.color }}
                      >
                        <Icon size={20} />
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
                      {plat.features.map((f) => (
                        <li key={f} className="text-[11.5px] flex items-center gap-1.5" style={{ color: t.textMuted }}>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: plat.color }} />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onLogin}
                      className="flex-1 py-2 px-3 rounded-sm text-[12px] font-bold cursor-pointer transition-opacity hover:opacity-90"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      Launch Portal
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
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
