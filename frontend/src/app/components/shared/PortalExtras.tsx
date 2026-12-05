import { useState } from "react";
import {
  ShieldCheck, KeyRound, Lock, Moon, Sun, Bell, LifeBuoy, Bot, Send,
  CheckCircle2, Sparkles, LogOut,
} from "lucide-react";
import { Card, SectionHead, ActionBtn } from "./index";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useAuth, getToken } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

export function PortalAuthPanel() {
  const { t } = useTheme();
  const { user, login, logout } = useAuth();
  const notify = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const persistedSession = Boolean(localStorage.getItem("gcw_token"));
  const hasToken = Boolean(getToken());

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      notify("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      notify("New password and confirmation do not match.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/auth/change-password", { currentPassword, newPassword });
      if (user) login({ ...user, mustChangePassword: false });
      notify("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      notify(getErrorMessage(err, "Could not update password."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textMuted }}>
            <ShieldCheck size={14} color="#16A34A" /> Account Status
          </div>
          <div className="text-base font-bold" style={{ color: t.textPrimary }}>{hasToken ? "Authenticated Session" : "Guest"}</div>
          <div className="text-[11px] mt-0.5" style={{ color: t.textSecondary }}>
            Role: <strong className="uppercase">{user?.role}</strong> · ID: <strong>{user?.uid}</strong>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textMuted }}>
            <KeyRound size={14} color={GOLD} /> Two-Step OTP Login
          </div>
          <div className="text-base font-bold" style={{ color: "#16A34A" }}>Enabled (5-Digit OTP)</div>
          <div className="text-[11px] mt-0.5" style={{ color: t.textSecondary }}>
            Verified via {user?.email}
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textMuted }}>
            <Lock size={14} color={NAVY} /> Session Persistence
          </div>
          <div className="text-base font-bold" style={{ color: t.textPrimary }}>
            {persistedSession ? "Keep Me Signed In" : "Current Tab Session"}
          </div>
          <div className="text-[11px] mt-0.5" style={{ color: t.textSecondary }}>JWT expiry: 8 hours</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <SectionHead title="Change Password" />
          <form onSubmit={handleChangePassword} className="space-y-3 pt-3">
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3 py-2 rounded-sm text-xs outline-none"
                style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>New Password (min 6 chars)</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full px-3 py-2 rounded-sm text-xs outline-none"
                style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full px-3 py-2 rounded-sm text-xs outline-none"
                style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
              style={{ background: GOLD, color: NAVY }}
            >
              {saving ? "Updating..." : "Update Password"}
            </button>
          </form>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div>
            <SectionHead title="Active Identity & Session Control" />
            <div className="space-y-2.5 pt-3 text-xs">
              {[
                ["Full Name", user?.name ?? "—"],
                ["Email Address", user?.email ?? "—"],
                ["Portal ID", user?.uid ?? "—"],
                ["Access Role", user?.role ?? "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b" style={{ borderColor: t.divider }}>
                  <span style={{ color: t.textMuted }}>{k}</span>
                  <span className="font-semibold" style={{ color: t.textPrimary }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-4">
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer"
              style={{ background: "#FEF2F2", color: LIVE_RED, border: `1px solid ${LIVE_RED}40` }}
            >
              <LogOut size={14} /> Sign Out of Portal
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function PortalSettingsPanel() {
  const { t, isDark, toggleDark } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const key = `gcw_prefs_${user?.uid ?? "user"}`;
  const [prefs, setPrefs] = useState<{ classReminders: boolean; emailAlerts: boolean; compactMode: boolean }>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return { classReminders: true, emailAlerts: true, compactMode: false };
  });

  function togglePref(field: keyof typeof prefs) {
    const next = { ...prefs, [field]: !prefs[field] };
    setPrefs(next);
    localStorage.setItem(key, JSON.stringify(next));
    notify("Preferences saved.");
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Appearance & Theme" />
        <div className="flex items-center justify-between pt-3">
          <div>
            <div className="text-sm font-bold" style={{ color: t.textPrimary }}>Portal Color Mode</div>
            <div className="text-xs" style={{ color: t.textMuted }}>Currently using {isDark ? "Dark Mode" : "Light Mode"}</div>
          </div>
          <button
            type="button"
            onClick={toggleDark}
            className="flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer"
            style={{ background: GOLD, color: NAVY }}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
            Switch to {isDark ? "Light" : "Dark"} Mode
          </button>
        </div>
      </Card>

      <Card className="p-4">
        <SectionHead title="Notifications & Security Preferences" />
        <div className="divide-y pt-2" style={{ borderColor: t.divider }}>
          {[
            { k: "classReminders" as const, label: "Live Class & Schedule Reminders", desc: "Notify 15 minutes before live sessions start", icon: Bell },
            { k: "emailAlerts" as const, label: "Assignment & Exam Result Alerts", desc: "Receive updates when tests or grades are published", icon: CheckCircle2 },
            { k: "compactMode" as const, label: "Compact Dashboard Cards", desc: "Keep tables and analytics tightly spaced", icon: ShieldCheck },
          ].map(({ k, label, desc, icon: Icon }) => (
            <div key={k} className="flex items-center justify-between py-3">
              <div className="flex items-start gap-2.5">
                <Icon size={16} color={GOLD} className="mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{label}</div>
                  <div className="text-[11px]" style={{ color: t.textMuted }}>{desc}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => togglePref(k)}
                className="px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer"
                style={{
                  background: prefs[k] ? "#F0FDF4" : t.bgInput,
                  color: prefs[k] ? "#15803D" : t.textMuted,
                  border: `1px solid ${prefs[k] ? "#86EFAC" : t.borderStrong}`,
                }}
              >
                {prefs[k] ? "Enabled" : "Disabled"}
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

interface TicketRow {
  _id: string;
  raisedBy: string;
  category: string;
  subject: string;
  status: "Open" | "In Progress" | "Escalated" | "Resolved";
  createdAt: string;
}

export function PortalSupportPanel({ role }: { role: "student" | "faculty" }) {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: tickets, loading, reload } = useLiveCollection<TicketRow>("/api/grievances", "grievances:changed");
  const [category, setCategory] = useState(role === "student" ? "Technical Support" : "Faculty Support");
  const [subject, setSubject] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) { notify("Please describe your query."); return; }
    setSubmitting(true);
    try {
      await api.post("/api/grievances", {
        raisedBy: user?.name ?? (role === "student" ? "Student" : "Faculty"),
        category,
        subject: subject.trim(),
        status: "Open",
      });
      setSubject("");
      notify("Support ticket submitted.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to submit ticket."));
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id: string, status: TicketRow["status"]) {
    try {
      await api.put(`/api/grievances/${id}`, { status });
      notify(`Ticket marked ${status}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update ticket."));
    }
  }

  const badgeColor = (s: TicketRow["status"]) =>
    s === "Resolved" ? { bg: "#F0FDF4", fg: "#15803D" }
    : s === "Escalated" ? { bg: "#FEF2F2", fg: LIVE_RED }
    : s === "In Progress" ? { bg: "#EFF6FF", fg: "#1D4ED8" }
    : { bg: "#FFFBEB", fg: "#B45309" };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead
          title={role === "student" ? "Raise a Support Ticket" : "Submit Support Query"}
          badge="Helpdesk"
          badgeColor={NAVY}
        />
        <form onSubmit={submitTicket} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>Technical Support</option>
            <option>Fee & Billing</option>
            <option>Academic / Batch</option>
            <option>Live Class Audio/Video</option>
            <option>Faculty Support</option>
          </select>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Describe your issue or request..."
            className="md:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <LifeBuoy size={13} /> {submitting ? "Sending..." : "Submit Ticket"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={role === "student" ? "My Support Tickets" : "Student & Faculty Support Queue"} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No support tickets yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {tickets.map((tk) => {
              const b = badgeColor(tk.status);
              return (
                <div key={tk._id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{tk.subject}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>
                      {tk.category} · Raised by {tk.raisedBy} · {new Date(tk.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ background: b.bg, color: b.fg }}>
                      {tk.status}
                    </span>
                    {role === "faculty" && tk.status !== "Resolved" && (
                      <button
                        type="button"
                        onClick={() => void updateStatus(tk._id, "Resolved")}
                        className="px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer"
                        style={{ background: GOLD, color: NAVY }}
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

type ChatMsg = { sender: "user" | "ai"; text: string };

const STUDENT_PROMPTS = [
  "Build a 7-day revision plan for JEE Physics",
  "How to avoid negative marking in NEET mocks?",
  "Give me 3 high-yield Organic Chemistry tips",
  "How should I analyze my mock test score?",
];

const FACULTY_PROMPTS = [
  "Create a 45-min lecture outline for Electrostatics",
  "Draft 3 JEE-level MCQ questions on Integration",
  "Suggest quick ways to boost batch attendance",
  "Write a motivating announcement for upcoming mocks",
];

function generateAssistantReply(prompt: string, role: "student" | "faculty"): string {
  const q = prompt.toLowerCase();
  if (role === "faculty") {
    if (q.includes("outline") || q.includes("lecture")) {
      return "45-Min Lecture Plan:\n1) 0–8 min: Quick recap + 2 warm-up conceptual polls\n2) 8–28 min: Core derivation with 1 real-exam numerical\n3) 28–38 min: Timed 3-question mini drill (NEET/JEE pattern)\n4) 38–45 min: Common pitfalls summary + homework assignment.";
    }
    if (q.includes("mcq") || q.includes("question")) {
      return "Draft MCQ Template:\n• Q1 (Easy - Concept Check): Direct formula application with unit trap\n• Q2 (Moderate - Multi-Concept): Combine kinematics/calculus or reaction mechanism\n• Q3 (Hard - Assertion/Previous Year): Edge-case boundary check. You can paste these directly into Create Test or Question Bank!";
    }
    if (q.includes("announcement") || q.includes("mock")) {
      return "Announcement Draft:\n\"Hi Batch! Our weekly full-syllabus mock goes live this Sunday at 10 AM. Revise your mistake notebook from the last test and attempt Section A in the first 35 minutes. Drop any last-minute doubts in the Doubts Queue before Saturday 8 PM!\"";
    }
    return `Here is a structured faculty workflow for "${prompt}":\n• Break the topic into 15-min concept blocks\n• Attach 5 practice PYQs in Upload Material\n• Track weak areas after class via Performance Analytics.`;
  }

  if (q.includes("revision") || q.includes("plan")) {
    return "7-Day Focus Plan:\n• Days 1–2: Revise core formulas & solve 25 PYQs/day\n• Days 3–4: Target your 2 weakest sub-topics from mock analytics\n• Day 5: Attempt 1 timed sectional test (60 mins)\n• Day 6: Error-log review & flashcard recap\n• Day 7: Full-length mock + 30-min deep analysis.";
  }
  if (q.includes("negative") || q.includes("mock") || q.includes("score")) {
    return "Mock Test Accuracy Strategy:\n1) Use a 2-pass rule: solve sure-shot questions first, mark 50/50 ones for Pass 2.\n2) Never guess blindly when more than 2 options remain.\n3) Categorize every mistake after the test into: Concept Gap, Silly Calculation Error, or Time Pressure.";
  }
  return `Study Tip for "${prompt}":\n• Start with NCERT / core lecture notes for 20 minutes\n• Solve 15 timed questions without checking solutions\n• Post any stuck step in the Doubts tab so faculty resolve it within 6 hours!`;
}

export function PortalAiAssistant({ role }: { role: "student" | "faculty" }) {
  const { t } = useTheme();
  const storageKey = `gcw_ai_${role}`;
  const prompts = role === "student" ? STUDENT_PROMPTS : FACULTY_PROMPTS;

  const [messages, setMessages] = useState<ChatMsg[]>(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return [
      {
        sender: "ai",
        text: role === "student"
          ? "Hi! I'm your GCW AI Learning Assistant. Pick a prompt below or ask for study plans, formula recaps, or mock test tips."
          : "Hi Professor! I'm your GCW AI Content Assistant. Ask me to draft lecture outlines, practice MCQs, or batch announcements.",
      },
    ];
  });
  const [input, setInput] = useState("");

  function sendPrompt(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = generateAssistantReply(trimmed, role);
    const next: ChatMsg[] = [...messages, { sender: "user", text: trimmed }, { sender: "ai", text: reply }];
    setMessages(next);
    setInput("");
    sessionStorage.setItem(storageKey, JSON.stringify(next));
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center" style={{ background: GOLD, color: NAVY }}>
              <Bot size={16} />
            </div>
            <div>
              <div className="text-sm font-bold" style={{ color: t.textPrimary }}>
                {role === "student" ? "AI Learning Assistant" : "AI Content Assistant"}
              </div>
              <div className="text-[11px]" style={{ color: t.textMuted }}>Instant academic helper & study planner</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold" style={{ background: `${GOLD}22`, color: GOLD }}>
            <Sparkles size={11} /> Ready
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {prompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendPrompt(p)}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-opacity hover:opacity-80"
              style={{ background: t.bgInput, color: t.textSecondary, border: `1px solid ${t.borderStrong}` }}
            >
              {p}
            </button>
          ))}
        </div>

        <div
          className="rounded-sm p-3 space-y-2.5 max-h-[340px] overflow-y-auto mb-3"
          style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
        >
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className="max-w-[85%] rounded-sm px-3 py-2 text-xs whitespace-pre-line leading-relaxed"
                style={{
                  background: m.sender === "user" ? NAVY : t.bgCard,
                  color: m.sender === "user" ? "#fff" : t.textPrimary,
                  border: m.sender === "user" ? "none" : `1px solid ${t.border}`,
                }}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); sendPrompt(input); }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={role === "student" ? "Ask a study question or request a timetable..." : "Ask for lecture notes, MCQs, or class summaries..."}
            className="flex-1 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{ background: GOLD, color: NAVY }}
          >
            <Send size={13} /> Ask
          </button>
        </form>
      </Card>
    </div>
  );
}
