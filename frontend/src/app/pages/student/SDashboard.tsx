import { useEffect, useState } from "react";
import { ChevronRight, BookOpen, FileText, BarChart2, Calendar, Award, Mail } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { api } from "../../lib/api";

interface Announcement { _id: string; title: string; body: string; priority: string; createdAt: string; }
interface Message { _id: string; subject: string; from: string; unread: boolean; createdAt: string; }
interface DashboardStats { attendancePct: string; lastTestRank: string; pendingAssignments: string; nextLiveClass: string; }

export function SDashboard() {
  const { t } = useTheme();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ attendancePct: "—", lastTestRank: "—", pendingAssignments: "—", nextLiveClass: "—" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<Announcement[]>("/api/announcements").catch(() => ({ data: [] })),
      api.get<Message[]>("/api/messages").catch(() => ({ data: [] })),
      api.get<DashboardStats>("/api/dashboard/student").catch(() => ({ data: { attendancePct: "—", lastTestRank: "—", pendingAssignments: "—", nextLiveClass: "—" } })),
    ]).then(([a, m, s]) => {
      setAnnouncements(a.data.slice(0, 4));
      setMessages(m.data.slice(0, 4));
      setStats(s.data);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-stagger page-stage">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
        <StatCard icon={BookOpen} label="Attendance" value={stats.attendancePct} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={BarChart2} label="Last Test Rank" value={stats.lastTestRank} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={FileText} label="Pending Assignments" value={stats.pendingAssignments} color="#C2410C" bg="#FFF7ED" />
        <StatCard icon={Calendar} label="Next Live Class" value={stats.nextLiveClass} color="#7C3AED" bg="#FAF5FF" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 space-y-3">
          <Card>
            <SectionHead badge="Announcements" action={<a href="#" className="text-[12px] font-medium flex items-center gap-1" style={{ color: GOLD }}>View All<ChevronRight size={13} /></a>} />
            {loading ? (
              <div className="p-4 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
            ) : announcements.length === 0 ? (
              <div className="p-4 text-center text-[12px]" style={{ color: t.textMuted }}>No announcements yet.</div>
            ) : (
              <div className="p-3 space-y-2">
                {announcements.map(a => (
                  <div key={a._id} className="text-[12px] px-2.5 py-2 rounded-sm" style={{ background: t.bgInput, color: t.textPrimary }}>
                    <div className="font-semibold">{a.title}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: t.textSecondary }}>{a.body}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <div className="rounded-sm overflow-hidden relative" style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1e3a6e 100%)`, minHeight: 180 }}>
            <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1">
                <div className="inline-block text-[11px] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2" style={{ background: "rgba(232,163,61,0.2)", color: GOLD, border: "1px solid rgba(232,163,61,0.3)" }}>
                  GCW Placement Record
                </div>
                <div className="text-white/70 text-[15px] mb-1">Track your progress and stay ahead of your goals</div>
                <ActionBtn gold onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'results' }))}><Award size={14} /> View Results</ActionBtn>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <Card>
            <SectionHead badge="My Messages" badgeColor="#1D4ED8" action={<a href="#" className="text-[12px]" style={{ color: GOLD }}>Inbox</a>} />
            {loading ? (
              <div className="p-4 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
            ) : messages.length === 0 ? (
              <div className="p-4 text-center text-[12px]" style={{ color: t.textMuted }}>No messages yet.</div>
            ) : (
              messages.map((m) => (
                <div key={m._id} className="flex items-start gap-2 px-3 py-2.5 border-b last:border-0" style={{ borderColor: t.divider }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: m.unread ? "#EFF6FF" : t.bgInput }}>
                    <Mail size={12} style={{ color: m.unread ? "#1D4ED8" : t.textMuted }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] leading-snug" style={{ color: t.textPrimary, fontWeight: m.unread ? 700 : 400 }}>{m.subject}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{m.from} · {new Date(m.createdAt).toLocaleDateString()}</div>
                  </div>
                  {m.unread && <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: LIVE_RED }} />}
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}