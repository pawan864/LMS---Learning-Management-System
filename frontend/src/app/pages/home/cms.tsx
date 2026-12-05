import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../../lib/api";
import {
  DEFAULT_RESULT_CARDS,
  FAQS,
  FEATURES,
  PROGRAMS,
  STATS,
  TESTIMONIALS,
  TOPPERS,
  resolveResultImage,
  type ResultCardItem,
} from "./data";
import { NAV_MEGA_MENUS, type MegaMenuColumn } from "./sections/navbarMenus";

export interface NavLinkItem {
  id: string;
  href: string;
  label: string;
  visible: boolean;
}

export interface TickerItem {
  id: string;
  title: string;
  date: string;
  color: string;
  bg: string;
}

export interface ProgramItem {
  id: string;
  name: string;
  tag: string;
  students: string;
  color: string;
  bg: string;
  duration: string;
  desc: string;
  linkUrl?: string;
}

export interface StudyResourceCardItem {
  id: string;
  category: string;
  badge: string;
  title: string;
  desc: string;
  highlights: string[];
  iconName: string;
  color: string;
  linkUrl?: string;
}

export interface PlatformCardItem {
  id: string;
  name: string;
  tag: string;
  desc: string;
  features: string[];
  iconName: string;
  color: string;
  linkUrl?: string;
}

export interface FeatureCardItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
}

export interface MilestoneItem {
  id: string;
  year: string;
  title: string;
  desc: string;
}

export interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  tag: string;
  img: string;
  linkedinUrl?: string;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  popular: boolean;
  features: string[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  result: string;
  img: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface HomeCmsConfig {
  navbar: {
    brandShort: string;
    brandName: string;
    links: NavLinkItem[];
    megaMenus: Record<string, MegaMenuColumn[]>;
  };
  ticker: {
    visible: boolean;
    items: TickerItem[];
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    primaryBtn: string;
    secondaryBtn: string;
    bgImage: string;
    slides: string[];
    stats: { value: string; label: string }[];
  };
  programs: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    items: ProgramItem[];
  };
  studyResources: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    cards: StudyResourceCardItem[];
  };
  platforms: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    cards: PlatformCardItem[];
  };
  about: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    milestones: MilestoneItem[];
    missionTitle: string;
    missionDesc: string;
    visionTitle: string;
    visionDesc: string;
    team: TeamMemberItem[];
    quoteText: string;
    quoteAuthor: string;
    quoteRole: string;
    stats: { icon: string; value: string; label: string }[];
  };
  features: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    items: FeatureCardItem[];
  };
  results: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    cards: ResultCardItem[];
    stats: { icon: string; value: string; label: string }[];
  };
  pricing: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    disclaimer: string;
    plans: PricingPlanItem[];
  };
  testimonials: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    items: TestimonialItem[];
  };
  faq: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    items: FaqItem[];
    supportTitle: string;
    supportSubtitle: string;
    supportBtn: string;
  };
  ctaBanner: {
    visible: boolean;
    badge: string;
    heading: string;
    subtitle: string;
    buttonLabel: string;
  };
  footer: {
    visible: boolean;
    description: string;
    email: string;
    phone: string;
    address: string;
    copyright: string;
    socials: { platform: string; href: string }[];
    columns: { title: string; items: { label: string; href: string }[] }[];
  };
}

export const DEFAULT_STUDY_RESOURCE_CARDS: StudyResourceCardItem[] = [
  {
    id: "pdf-notes",
    category: "PDF Notes",
    badge: "250+ PDFs",
    title: "PDF Notes & Handwritten Guides",
    desc: "Structured NCERT highlights, handwritten topper notes, and chapter summaries ready for fast download.",
    highlights: ["Chapter-wise Concept Notes", "Highlighted NCERT Extracts", "Print-Ready Revision Sets"],
    iconName: "FileText",
    color: "#1D4ED8",
    linkUrl: "",
  },
  {
    id: "video-lectures",
    category: "Video Lectures",
    badge: "HD Lectures",
    title: "Video Lectures & One-Shots",
    desc: "Concept-first recorded masterclasses, animated problem solving, and exam-week marathon revision videos.",
    highlights: ["Chapter Masterclasses", "One-Shot Marathon Series", "Step-by-Step Numericals"],
    iconName: "Video",
    color: "#DC2626",
    linkUrl: "",
  },
  {
    id: "daily-gk-gs",
    category: "Daily GK & GS",
    badge: "Updated Daily",
    title: "Daily GK & GS Capsules",
    desc: "Bite-sized daily current affairs, static GK compendiums, polity, economy, and general science digests.",
    highlights: ["Daily 10-Min CA Digest", "Static GK & GS One-Liners", "Monthly Compilation PDFs"],
    iconName: "Globe2",
    color: "#15803D",
    linkUrl: "",
  },
  {
    id: "ppt-decks",
    category: "PPT",
    badge: "Visual Slides",
    title: "PPT Classroom Presentations",
    desc: "Clean visual slide decks used in live lectures — packed with flowcharts, reaction maps, and diagrams.",
    highlights: ["Flowchart Concept Decks", "Diagram & Mechanism Slides", "Quick Classroom Recaps"],
    iconName: "Presentation",
    color: "#C2410C",
    linkUrl: "",
  },
  {
    id: "pyqs",
    category: "PYQs",
    badge: "10+ Years",
    title: "PYQs (Previous Year Questions)",
    desc: "Solved chapter-wise previous year papers for JEE, NEET, CUET, GATE, and Govt exams with detailed keys.",
    highlights: ["Topic-Tagged PYQ Bank", "Detailed Solution Keys", "Trend & Frequency Tags"],
    iconName: "BookCheck",
    color: "#7C3AED",
    linkUrl: "",
  },
  {
    id: "formula-sheets",
    category: "More",
    badge: "Quick Recall",
    title: "Formula & Cheat Sheets",
    desc: "Single-page formula sheets, physics constants, named organic reactions, and maths identities for last-day recall.",
    highlights: ["Physics Formula Bank", "Organic Reaction Maps", "Maths Identity Cards"],
    iconName: "Calculator",
    color: "#0E7490",
    linkUrl: "",
  },
  {
    id: "dpps",
    category: "More",
    badge: "Daily Practice",
    title: "DPPs & Practice Workbooks",
    desc: "Daily Practice Problems graded Easy → Advanced with hints so you build speed and accuracy every day.",
    highlights: ["Level-Graded Worksheets", "Full Hint Explanations", "Self-Check Answer Keys"],
    iconName: "NotebookPen",
    color: "#BE185D",
    linkUrl: "",
  },
  {
    id: "syllabus-planner",
    category: "More",
    badge: "Roadmaps",
    title: "Syllabus Tracker & Weightage",
    desc: "Official exam syllabi, high-weightage chapter priority charts, and weekly revision countdown planners.",
    highlights: ["High-Yield Topic Matrix", "Weekly Revision Planner", "Cut-off Trend Benchmarks"],
    iconName: "Compass",
    color: "#B45309",
    linkUrl: "",
  },
];

export const DEFAULT_PLATFORM_CARDS: PlatformCardItem[] = [
  {
    id: "plat-student",
    name: "Student Learning Portal",
    tag: "For Aspirants",
    desc: "Join live classes, watch recorded lectures, attempt CBT mock tests, track attendance, and resolve doubts 24×7.",
    features: ["Live & Recorded Library", "Test Analytics & Rank Cards", "Certificates & Career Hub"],
    iconName: "GraduationCap",
    color: "#1D4ED8",
    linkUrl: "",
  },
  {
    id: "plat-faculty",
    name: "Faculty Teaching Studio",
    tag: "For Educators",
    desc: "Go live with one click, upload up to 500 MB videos/PDFs/links, manage question banks, and monitor batch performance.",
    features: ["One-Click Class Hosting", "Multi-Format Content Upload", "Real-Time Batch Analytics"],
    iconName: "Monitor",
    color: "#15803D",
    linkUrl: "",
  },
  {
    id: "plat-admin",
    name: "Admin Command Console",
    tag: "For Management",
    desc: "Manage students, faculty dashboards, batch enrollments, fee collections, audit logs, and live portal settings.",
    features: ["Full Faculty & Student Control", "Homepage & Portal CMS", "Fee & Revenue Oversight"],
    iconName: "ShieldCheck",
    color: "#7C3AED",
    linkUrl: "",
  },
  {
    id: "plat-ai",
    name: "AI & CBT Assessment Engine",
    tag: "Smart Platform",
    desc: "AI study & content assistant paired with NTA-pattern Computer Based Testing for instant rank and accuracy feedback.",
    features: ["AI Study & Content Helper", "Real-Time Socket.IO Sync", "Desktop, Tablet & Mobile Web"],
    iconName: "Bot",
    color: "#C2410C",
    linkUrl: "",
  },
];

export const DEFAULT_HOME_CMS: HomeCmsConfig = {
  navbar: {
    brandShort: "GCW",
    brandName: "GenZ Career Wing",
    links: [
      { id: "nav-about", href: "#about", label: "About Us", visible: true },
      { id: "nav-programs", href: "#programs", label: "Programs", visible: true },
      { id: "nav-resources", href: "#study-resources", label: "Study Resources", visible: true },
      { id: "nav-platforms", href: "#platforms", label: "Platforms", visible: true },
      { id: "nav-features", href: "#features", label: "Why Us", visible: true },
      { id: "nav-results", href: "#results", label: "Results", visible: true },
      { id: "nav-testimonials", href: "#testimonials", label: "Stories", visible: true },
      { id: "nav-pricing", href: "#pricing", label: "Pricing", visible: true },
      { id: "nav-faq", href: "#faq", label: "FAQ", visible: true },
      { id: "nav-careers", href: "#careers", label: "Careers", visible: true },
      { id: "nav-contact", href: "#contact", label: "Contact", visible: true },
    ],
    megaMenus: JSON.parse(JSON.stringify(NAV_MEGA_MENUS)),
  },
  ticker: {
    visible: true,
    items: TOPPERS.map((t, i) => ({ id: `ticker-${i + 1}`, ...t })),
  },
  hero: {
    badge: "Admissions Open · 2026–27 Batches",
    titleLine1: "India's Most Focused",
    titleLine2: "Exam Prep Platform",
    subtitle:
      "Live classes, mock tests, deep analytics and 24×7 doubt resolution for JEE, NEET, CUET, GATE and Government exams — all on one platform.",
    primaryBtn: "Start Free Trial",
    secondaryBtn: "Explore Programs",
    bgImage: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1600&q=60&auto=format&fit=crop",
    slides: [
      "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=900&q=70&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&q=70&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=70&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=70&auto=format&fit=crop",
    ],
    stats: STATS.map((s) => ({ ...s })),
  },
  programs: {
    visible: true,
    eyebrow: "Choose Your Path",
    heading: "Programs Built Around Your Exam",
    subtitle:
      "Every track comes with live classes, full-length mocks, and faculty mentorship tailored to that exact exam pattern.",
    items: PROGRAMS.map((p) => ({ ...p, linkUrl: "" })),
  },
  studyResources: {
    visible: true,
    eyebrow: "Free & Portal Study Vault",
    heading: "Study Resources",
    subtitle:
      "Everything you need in one place — PDF Notes, Video Lectures, Daily GK & GS, PPT Slides, PYQs, Formula Sheets, and DPPs.",
    cards: DEFAULT_STUDY_RESOURCE_CARDS,
  },
  platforms: {
    visible: true,
    eyebrow: "Unified Ecosystem",
    heading: "Our Learning Platforms",
    subtitle:
      "Dedicated portals for Students, Faculty, and Administrators — powered by real-time updates, AI assistance, and interactive testing.",
    cards: DEFAULT_PLATFORM_CARDS,
  },
  about: {
    visible: true,
    eyebrow: "Who We Are",
    heading: "Built By Educators Who've Been There",
    subtitle:
      "GenZ Career Wing was founded by IITians and AIIMS alumni who wanted exam prep that actually adapts to each student — not one-size-fits-all lectures.",
    milestones: [
      { id: "m-1", year: "2019", title: "Founded in a Noida Garage", desc: "Started with 40 students and a single JEE batch, taught live by our founders." },
      { id: "m-2", year: "2021", title: "Crossed 50,000 Learners", desc: "Launched NEET and CUET tracks, and opened our first dedicated studio for live classes." },
      { id: "m-3", year: "2023", title: "ISO 9001:2015 Certified", desc: "Built our in-house analytics engine to track every student's weak areas in real time." },
      { id: "m-4", year: "2026", title: "2.5 Lakh+ Students Strong", desc: "Now serving JEE, NEET, CUET, GATE and Government exam aspirants across India." },
    ],
    missionTitle: "Our Mission",
    missionDesc:
      "To make personalised, high-quality exam coaching accessible to every serious student in India — regardless of city or budget.",
    visionTitle: "Our Vision",
    visionDesc:
      "To become the most trusted name in exam preparation across Asia, known for outcomes — not just enrolments.",
    team: [
      { id: "t-1", name: "Dr. Ananya Rao", role: "Co-Founder & CEO", tag: "AIIMS Delhi Alumna", img: "photo-1573496359142-b8d87734a5a2", linkedinUrl: "#" },
      { id: "t-2", name: "Rohit Malhotra", role: "Co-Founder & Academic Head", tag: "IIT Bombay, B.Tech", img: "photo-1560250097-0b93528c311a", linkedinUrl: "#" },
      { id: "t-3", name: "Priya Nair", role: "Head of Curriculum", tag: "IIT Delhi, M.Tech", img: "photo-1580489944761-15a19d654956", linkedinUrl: "#" },
      { id: "t-4", name: "Arjun Verma", role: "Head of Student Success", tag: "NIT Trichy, B.Tech", img: "photo-1519085360753-af0119f7cbe7", linkedinUrl: "#" },
    ],
    quoteText:
      "We built the platform we wished existed when we were preparing for JEE and NEET — one that actually notices when a student is stuck.",
    quoteAuthor: "Dr. Ananya Rao",
    quoteRole: "Co-Founder & CEO",
    stats: [
      { icon: "Users2", value: "2.5L+", label: "Students Mentored" },
      { icon: "GraduationCap", value: "180+", label: "Expert Faculty" },
      { icon: "Award", value: "14", label: "NEET Top-100 Rankers" },
      { icon: "Rocket", value: "7", label: "Years of Impact" },
    ],
  },
  features: {
    visible: true,
    eyebrow: "Why GenZ Career Wing",
    heading: "Everything You Need, One Platform",
    subtitle: "A complete ecosystem built around your exam — not just video lectures.",
    items: FEATURES.map((f, i) => ({ id: `feat-${i + 1}`, ...f })),
  },
  results: {
    visible: true,
    eyebrow: "Real Outcomes",
    heading: "Our Students, Our Results",
    subtitle: "From All India Ranks to board-topping scores — here's proof our method works, across every exam we teach.",
    cards: DEFAULT_RESULT_CARDS,
    stats: [
      { icon: "Trophy", value: "14", label: "NEET Top-100 Rankers" },
      { icon: "Star", value: "62", label: "JEE Advanced Qualifiers" },
      { icon: "TrendingUp", value: "94%", label: "Students Improved Rank" },
    ],
  },
  pricing: {
    visible: true,
    eyebrow: "Simple, Transparent Pricing",
    heading: "Plans That Fit Your Prep",
    subtitle: "No hidden fees. Switch or cancel anytime. All plans start with a free 3-day trial.",
    disclaimer: "*Rank-improvement guarantee applies to Elite plan, terms apply. No credit card required for trial.",
    plans: [
      {
        id: "starter",
        name: "Starter",
        tagline: "For focused self-learners",
        monthly: 999,
        yearly: 799,
        popular: false,
        features: [
          "Recorded lectures for 1 exam track",
          "Weekly mock tests",
          "Basic performance analytics",
          "Community doubt forum",
          "Email support",
        ],
      },
      {
        id: "pro",
        name: "Pro",
        tagline: "Our most-enrolled plan",
        monthly: 2499,
        yearly: 1999,
        popular: true,
        features: [
          "Live classes + recordings, 1 exam track",
          "Unlimited full-length mock tests",
          "Deep analytics with weak-area mapping",
          "24×7 doubt resolution",
          "Monthly 1:1 mentor call",
          "Printed study material",
        ],
      },
      {
        id: "elite",
        name: "Elite",
        tagline: "For top-rank aspirants",
        monthly: 4499,
        yearly: 3599,
        popular: false,
        features: [
          "Everything in Pro, all exam tracks",
          "Weekly 1:1 mentor calls",
          "Personalised study plan",
          "Priority doubt resolution (<15 min)",
          "Rank-improvement guarantee*",
          "Dedicated success manager",
        ],
      },
    ],
  },
  testimonials: {
    visible: true,
    eyebrow: "Success Stories",
    heading: "Real Students, Real Results",
    items: TESTIMONIALS.map((x, i) => ({ id: `testi-${i + 1}`, ...x })),
  },
  faq: {
    visible: true,
    eyebrow: "Got Questions?",
    heading: "Frequently Asked Questions",
    subtitle: "Can't find what you're looking for? Reach out to our support team anytime.",
    items: FAQS.map((f, i) => ({ id: `faq-${i + 1}`, ...f })),
    supportTitle: "Still have questions?",
    supportSubtitle: "Our team typically replies within an hour.",
    supportBtn: "Contact Support",
  },
  ctaBanner: {
    visible: true,
    badge: "Limited Time Offer",
    heading: "Your Selection Starts With One Step",
    subtitle: "Join 10,000+ students who trusted GenZ Career Wing for their exam preparation. Start your free 3-day trial today.",
    buttonLabel: "Create Free Account",
  },
  footer: {
    visible: true,
    description:
      "India's most focused exam prep platform for JEE, NEET, CUET, GATE and Government exams — built by IITians and AIIMS alumni.",
    email: "support@gcw.in",
    phone: "+91 98765 43210",
    address: "Sector 62, Noida, UP — 201301",
    copyright: "© 2026 GenZ Career Wing Pvt. Ltd. All rights reserved.",
    socials: [
      { platform: "Instagram", href: "#" },
      { platform: "YouTube", href: "#" },
      { platform: "LinkedIn", href: "#" },
      { platform: "Twitter", href: "#" },
    ],
    columns: [
      {
        title: "Programs",
        items: ["JEE Main + Advanced", "NEET UG", "CUET UG", "GATE", "Government Exams"].map((label) => ({
          label,
          href: "#programs",
        })),
      },
      {
        title: "Company",
        items: ["About Us", "Our Faculty", "Careers", "Results", "Contact"].map((label) => ({
          label,
          href: label === "About Us" ? "#about" : label === "Results" ? "#results" : label === "Contact" ? "#contact" : "#careers",
        })),
      },
      {
        title: "Support",
        items: ["Help Center", "Fee Structure", "Scholarship Test", "Refund Policy", "Terms of Service"].map((label) => ({
          label,
          href: "#faq",
        })),
      },
    ],
  },
};

export function mergeHomeCms(
  partial?: Partial<HomeCmsConfig> | null,
  overrideResultCards?: ResultCardItem[] | null
): HomeCmsConfig {
  const base = DEFAULT_HOME_CMS;
  if (!partial && !overrideResultCards) return base;
  const p = partial || {};
  return {
    navbar: { ...base.navbar, ...(p.navbar || {}) },
    ticker: { ...base.ticker, ...(p.ticker || {}) },
    hero: { ...base.hero, ...(p.hero || {}) },
    programs: { ...base.programs, ...(p.programs || {}) },
    studyResources: { ...base.studyResources, ...(p.studyResources || {}) },
    platforms: { ...base.platforms, ...(p.platforms || {}) },
    about: { ...base.about, ...(p.about || {}) },
    features: { ...base.features, ...(p.features || {}) },
    results: {
      ...base.results,
      ...(p.results || {}),
      cards:
        overrideResultCards && overrideResultCards.length > 0
          ? overrideResultCards
          : p.results?.cards && p.results.cards.length > 0
          ? p.results.cards
          : base.results.cards,
    },
    pricing: { ...base.pricing, ...(p.pricing || {}) },
    testimonials: { ...base.testimonials, ...(p.testimonials || {}) },
    faq: { ...base.faq, ...(p.faq || {}) },
    ctaBanner: { ...base.ctaBanner, ...(p.ctaBanner || {}) },
    footer: { ...base.footer, ...(p.footer || {}) },
  };
}

export { resolveResultImage };

interface HomeCmsCtxValue {
  cms: HomeCmsConfig;
  reload: () => void;
}

const HomeCmsCtx = createContext<HomeCmsCtxValue>({
  cms: DEFAULT_HOME_CMS,
  reload: () => {},
});

export function HomeCmsProvider({ children }: { children: ReactNode }) {
  const [cms, setCms] = useState<HomeCmsConfig>(DEFAULT_HOME_CMS);

  const reload = useCallback(() => {
    api
      .get<{ cms: Partial<HomeCmsConfig> | null; resultCards: ResultCardItem[] | null }>(
        "/api/portal-settings/public/home-cms"
      )
      .then((res) => {
        setCms(mergeHomeCms(res.data?.cms, res.data?.resultCards));
      })
      .catch(() => {
        // Fallback smoothly to defaults
      });
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return <HomeCmsCtx.Provider value={{ cms, reload }}>{children}</HomeCmsCtx.Provider>;
}

export function useHomeCms() {
  return useContext(HomeCmsCtx);
}
