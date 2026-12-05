// ── Homepage content data
export const PROGRAMS = [
  { id: "jee", name: "JEE Main + Advanced", tag: "Engineering", students: "3,200+", color: "#1D4ED8", bg: "#EFF6FF", duration: "1 / 2 Year Track", desc: "Physics, Chemistry & Maths mastery with daily problem-solving and All-India test series." },
  { id: "neet", name: "NEET UG", tag: "Medical", students: "2,400+", color: "#15803D", bg: "#F0FDF4", duration: "1 / 2 Year Track", desc: "Biology-heavy curriculum with NCERT-first approach and 50+ full-length mocks." },
  { id: "cuet", name: "CUET UG", tag: "University Entrance", students: "1,500+", color: "#7C3AED", bg: "#FAF5FF", duration: "6 Month Crash", desc: "Domain-subject test prep for top central universities, including DU & BHU." },
  { id: "govt", name: "Govt Exams (SSC/Bank)", tag: "Government Jobs", students: "2,100+", color: "#C2410C", bg: "#FFF7ED", duration: "Flexible Track", desc: "SSC CGL, Banking, Railways — reasoning, quant and GK with daily current affairs." },
  { id: "gate", name: "GATE (CSE/ECE/ME)", tag: "PG Engineering", students: "650+", color: "#0E7490", bg: "#ECFEFF", duration: "1 Year Track", desc: "Concept-first GATE prep for PSU recruitment and top M.Tech admissions." },
  { id: "placement", name: "Placement Prep", tag: "Career Launch", students: "900+", color: "#BE185D", bg: "#FDF2F8", duration: "3 Month Sprint", desc: "DSA, aptitude, resume reviews and mock interviews with industry mentors." },
];

export const FEATURES = [
  { icon: "Radio", title: "Live Interactive Classes", desc: "Daily live sessions with real-time doubt solving — never fall behind a topic." },
  { icon: "Video", title: "Recorded Lecture Library", desc: "Rewatch every class anytime, with chapter-wise bookmarks and notes." },
  { icon: "ClipboardList", title: "All-India Mock Tests", desc: "Weekly proctored tests benchmarked against 50,000+ aspirants nationwide." },
  { icon: "BarChart2", title: "Deep Performance Analytics", desc: "Subject-wise strength/weakness mapping with personalised improvement plans." },
  { icon: "MessageSquare", title: "24×7 Doubt Resolution", desc: "Post a doubt and get a faculty response within 6 hours, guaranteed." },
  { icon: "CreditCard", title: "Flexible Fee EMI", desc: "No-cost EMI plans starting at ₹1,499/month with zero processing fee." },
];

export const TESTIMONIALS = [
  { name: "Arjun Sharma", result: "JEE Advanced AIR 47 · IIT Bombay", img: "photo-1599566150163-29194dcaad36", quote: "The daily problem sets and faculty feedback loop is what pushed my rank from 4000s to under 50. Best decision of my prep." },
  { name: "Sneha Reddy", result: "NEET AIR 88 · AIIMS Delhi", img: "photo-1517841905240-472988babdf9", quote: "Doubt resolution within hours meant I never lost momentum. The mock test analytics told me exactly what to fix every week." },
  { name: "Vikram Singh", result: "GATE CSE AIR 15 · NTPC", img: "photo-1438761681033-6461ffad8d80", quote: "Faculty here don't just teach syllabus, they teach exam strategy. That difference is what got me into the top 20." },
  { name: "Ananya Iyer", result: "CUET 99.2 Percentile · DU", img: "photo-1544005313-94ddf0286df2", quote: "Coming from a small town, the live classes gave me the same access as any metro student. Forever grateful." },
];

export const FAQS = [
  { q: "How are live classes different from recorded lectures?", a: "Live classes happen on a fixed daily schedule with real-time doubt solving and attendance tracking. Every live class is also recorded automatically and added to your library for revision." },
  { q: "Is there a free trial before I pay?", a: "Yes — every new student gets 3 days of full platform access including 2 live classes and 1 mock test, completely free, no card required." },
  { q: "Can I switch exam tracks after enrolling (e.g. JEE to NEET)?", a: "Yes, you can request a one-time track switch within the first 15 days of enrollment at no extra cost, subject to seat availability in the new batch." },
  { q: "What if I miss a live class?", a: "Every class is recorded within 30 minutes and added to your dashboard. You can also raise any doubt from that class directly to the faculty." },
  { q: "Do you offer EMI or scholarship options?", a: "Yes, no-cost EMI starts at ₹1,499/month and merit-based scholarships up to 60% are available based on a free scholarship test." },
];

export const STATS = [
  { value: "10,000+", label: "Student Selections" },
  { value: "95%", label: "Success Rate" },
  { value: "150+", label: "Expert Faculty" },
  { value: "18", label: "Active Batches" },
];

export const TOPPERS = [
  { title: "Arjun Sharma Scores JEE Advanced AIR 47 — Joins IIT Bombay CS", date: "27 Jun 2026", color: "#1D4ED8", bg: "#EFF6FF" },
  { title: "NEET 2026 Results: 14 GCW Students in Top 100 All India", date: "24 Jun 2026", color: "#15803D", bg: "#F0FDF4" },
  { title: "GATE CSE 2026: Vikram Singh Scores AIR 15, Joins NTPC", date: "20 Jun 2026", color: "#0E7490", bg: "#ECFEFF" },
  { title: "Sneha Reddy Scores NEET AIR 88 — Joins AIIMS Delhi", date: "18 Jun 2026", color: "#BE185D", bg: "#FDF2F8" },
  { title: "Ananya Iyer Scores 99.2 Percentile in CUET — Joins DU", date: "15 Jun 2026", color: "#7C3AED", bg: "#FAF5FF" },
  { title: "SSC CGL 2026: 22 GCW Students Selected Across Departments", date: "10 Jun 2026", color: "#C2410C", bg: "#FFF7ED" },
  { title: "Rohan Mehta Cracks JEE Main with 99.6 Percentile", date: "6 Jun 2026", color: "#B45309", bg: "#FFFBEB" },
  { title: "Placement Drive: 40 Students Placed at Average ₹9.2 LPA", date: "2 Jun 2026", color: "#0F766E", bg: "#F0FDFA" },
];

export interface ResultCardItem {
  id: string;
  name: string;
  exam: string;
  detail: string;
  score: string;
  description: string;
  img: string;
  youtubeUrl: string;
}

export const DEFAULT_RESULT_CARDS: ResultCardItem[] = [
  {
    id: "ranker-1",
    name: "Aditi Sharma",
    exam: "JEE",
    detail: "AIR 47",
    score: "99.8 %ile",
    description: "Consistent mock analysis and daily Physics DPPs helped push rank under AIR 50.",
    img: "photo-1494790108377-be9c29b29330",
    youtubeUrl: "",
  },
  {
    id: "ranker-2",
    name: "Rohan Kulkarni",
    exam: "NEET",
    detail: "AIR 112",
    score: "715 / 720",
    description: "NCERT line-by-line revision strategy with weekly Biology rapid-fire drills.",
    img: "photo-1500648767791-00dcc994a43e",
    youtubeUrl: "",
  },
  {
    id: "ranker-3",
    name: "Sneha Iyer",
    exam: "JEE",
    detail: "AIR 203",
    score: "99.6 %ile",
    description: "Turned weak Organic Chemistry topics into scoring strengths in 6 months.",
    img: "photo-1517841905240-472988babdf9",
    youtubeUrl: "",
  },
  {
    id: "ranker-4",
    name: "Karan Mehta",
    exam: "CUET",
    detail: "AIR 9",
    score: "99.9 %ile",
    description: "Timed sectional mocks and speed-accuracy mentoring for top DU admission.",
    img: "photo-1472099645785-5658abf4ff4e",
    youtubeUrl: "",
  },
  {
    id: "ranker-5",
    name: "Priyanka Das",
    exam: "NEET",
    detail: "AIR 58",
    score: "718 / 720",
    description: "24x7 faculty doubt support cleared conceptual blocks before every major test.",
    img: "photo-1544005313-94ddf0286df2",
    youtubeUrl: "",
  },
  {
    id: "ranker-6",
    name: "Vikram Singh",
    exam: "GATE",
    detail: "AIR 22",
    score: "941 / 1000",
    description: "Concept-first GATE test series and PYQ workshops led to a top-25 rank.",
    img: "photo-1507003211169-0a1dd7228f2d",
    youtubeUrl: "",
  },
  {
    id: "ranker-7",
    name: "Ananya Gupta",
    exam: "JEE",
    detail: "AIR 315",
    score: "99.4 %ile",
    description: "Structured revision sprints and 1-on-1 faculty feedback elevated overall score.",
    img: "photo-1531123897727-8f129e1688ce",
    youtubeUrl: "",
  },
  {
    id: "ranker-8",
    name: "Farhan Ali",
    exam: "CUET",
    detail: "AIR 26",
    score: "99.7 %ile",
    description: "Domain-subject mastery and exam temperament coaching unlocked top percentile.",
    img: "photo-1519085360753-af0119f7cbe7",
    youtubeUrl: "",
  },
];

export function resolveResultImage(img: string, apiBase: string): string {
  const val = (img || "").trim();
  if (!val) {
    return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=300&fit=crop&auto=format";
  }
  if (/^https?:\/\//i.test(val) || val.startsWith("data:")) return val;
  if (val.startsWith("/api/")) return `${apiBase}${val}`;
  return `https://images.unsplash.com/${val}?w=400&h=300&fit=crop&auto=format`;
}

export function extractYouTubeId(url?: string): string | null {
  const raw = (url || "").trim();
  if (!raw) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = raw.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}