import { useCallback, useEffect, useState } from "react";
import { HelpCircle, Calendar, CheckSquare, Users, Play, Mic, FileText, UploadCloud, ChevronRight, BarChart3 } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useSocket } from "../../lib/socket";

interface BatchPerformanceMetric {
  batch: string;
  averageScore: number | null;
  attendancePct: number | null;
  studentsCount: number;
  trend: string;
  source: string;
}

export function FDashboard({ setPage }: { setPage: (p: string) => void }) {
  const { t } = useTheme();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [data, setData] = useState({
    totalStudents: 0,
    classesToday: 0,
    pendingGrades: 0,
    openDoubts: 0,
    classesList: [] as any[],
    doubtsList: [] as any[],
    announcements: [] as any[],
    performanceMetrics: [] as BatchPerformanceMetric[],
  });

  const loadDashboard = useCallback(() => {
    api.get("/api/dashboard/faculty").then(res => setData(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!socket) return;
    const events = [
      "live-sessions:changed",
      "doubts:changed",
      "announcements:changed",
      "batches:changed",
      "exam-results:changed",
      "test-results:changed",
      "tests:changed",
      "attendance:changed",
      "assignments:changed",
      "students:changed",
      "faculty:changed",
    ];
    events.forEach(ev => socket.on(ev, loadDashboard));
    return () => {
      events.forEach(ev => socket.off(ev, loadDashboard));
    };
  }, [socket, loadDashboard]);

  return (
    <div className="space-y-4 dashboard-stagger page-stage">
      {/* Welcome Banner */}
      <div 
        className="rounded-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden"
        style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
      >
        <div className="relative z-10">
          <h2 className="font-black mb-1.5" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 24 }}>
            Welcome back, {user?.name || "Faculty"}!
          </h2>
          <p className="text-[13px]" style={{ color: t.textSecondary }}>
            You have <strong style={{ color: LIVE_RED }}>{data.classesToday} classes</strong> and <strong style={{ color: '#7C3AED' }}>{data.openDoubts} unresolved doubts</strong> today. Let's get to work!
          </p>
        </div>
        <div className="flex gap-2 relative z-10">
          <ActionBtn gold onClick={() => setPage('classes')}><Mic size={14} /> Go Live</ActionBtn>
          <ActionBtn onClick={() => setPage('doubts')}><HelpCircle size={14} /> View Doubts</ActionBtn>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Users} label="Total Students" value={String(data.totalStudents)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Calendar} label="Classes Today" value={String(data.classesToday)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={CheckSquare} label="Pending Grades" value={String(data.pendingGrades)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={HelpCircle} label="Open Doubts" value={String(data.openDoubts)} color="#7C3AED" bg="#FAF5FF" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { icon: UploadCloud, label: "Upload Material", desc: "Share notes or PDFs", action: () => setPage("upload"), color: "#10B981" },
          { icon: FileText, label: "Create Test", desc: "Design a new mock test", action: () => setPage("createTest"), color: "#3B82F6" },
          { icon: BarChart3, label: "Grade Submissions", desc: "Review student assignments", action: () => setPage("grade"), color: "#F59E0B" }
        ].map((item, i) => (
          <div 
            key={i} 
            onClick={item.action}
            className="flex items-center gap-3 p-3 rounded-sm cursor-pointer transition-opacity hover:opacity-80"
            style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
          >
            <div className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0" style={{ background: t.bgInput, color: item.color }}>
              <item.icon size={18} />
            </div>
            <div className="flex-1">
              <div className="text-[13px] font-bold" style={{ color: t.textPrimary }}>{item.label}</div>
              <div className="text-[11px]" style={{ color: t.textMuted }}>{item.desc}</div>
            </div>
            <ChevronRight size={14} style={{ color: t.textMuted }} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Classes Card */}
        <Card className="flex flex-col">
          <SectionHead title="Today's Classes" action={<button onClick={() => setPage('classes')} className="text-[11px] hover:underline" style={{ color: GOLD }}>View Schedule</button>} />
          <div className="flex-1">
            {data.classesList.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full p-8 opacity-50">
                <Calendar size={32} style={{ color: t.textMuted, marginBottom: 8 }} />
                <div className="text-[12px]" style={{ color: t.textMuted }}>No classes scheduled today.</div>
              </div>
            )}
            {data.classesList.map((c, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {c.status === "Live" && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded text-white" style={{ background: LIVE_RED }}>
                        LIVE
                      </span>
                    )}
                    <span className="text-[13px] font-semibold" style={{ color: t.textPrimary }}>{c.subject}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]" style={{ color: t.textMuted }}>
                    <span>{c.time}</span>
                    {c.attendees > 0 && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1"><Users size={10} /> {c.attendees} joined</span>
                      </>
                    )}
                  </div>
                </div>
                <ActionBtn gold={c.status === "Live"} small onClick={() => window.open("https://meet.google.com/new", "_blank")}>
                  {c.status === "Live" ? <><Mic size={11} /> Manage</> : <><Play size={11} /> Start</>}
                </ActionBtn>
              </div>
            ))}
          </div>
        </Card>

        {/* Doubts Card */}
        <Card className="flex flex-col">
          <SectionHead title="Recent Student Doubts" action={<button onClick={() => setPage('doubts')} className="text-[11px] hover:underline" style={{ color: GOLD }}>Resolve All</button>} />
          <div className="flex-1">
            {data.doubtsList.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full p-8 opacity-50">
                <HelpCircle size={32} style={{ color: t.textMuted, marginBottom: 8 }} />
                <div className="text-[12px]" style={{ color: t.textMuted }}>No pending doubts! You're all caught up.</div>
              </div>
            )}
            {data.doubtsList.map((d, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
                <div className="w-8 h-8 rounded flex items-center justify-center text-[12px] font-bold text-white shrink-0" style={{ background: NAVY }}>
                  {d.studentName?.[0] || "?"}
                </div>
                <div className="flex-1">
                  <div className="text-[13px] font-semibold mb-1" style={{ color: t.textPrimary }}>
                    {d.question}
                  </div>
                  <div className="text-[11px] flex items-center gap-1" style={{ color: t.textMuted }}>
                    <span style={{ color: t.textSecondary }}>{d.studentName}</span> 
                    <span>·</span> 
                    <span>{d.subject}</span>
                  </div>
                </div>
                <ActionBtn small onClick={() => setPage('doubts')}>Reply</ActionBtn>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Batch Performance */}
        <Card className="flex flex-col">
          <SectionHead title="Batch Performance Overview (Real-Time)" action={<button onClick={() => setPage('performance')} className="text-[11px] hover:underline cursor-pointer" style={{ color: GOLD }}>Full Analytics</button>} />
          <div className="p-4 space-y-3">
            {data.performanceMetrics?.map((m, i) => {
              const isNegative = m.trend.startsWith("-");
              const isPositive = m.trend.startsWith("+");
              return (
                <div key={m.batch || i} className="flex items-center justify-between p-3 rounded-sm" style={{ border: `1px solid ${t.borderStrong}` }}>
                  <div>
                    <div className="text-[13px] font-bold" style={{ color: t.textPrimary }}>{m.batch}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>
                      {m.source}
                      {m.studentsCount > 0 ? ` · ${m.studentsCount} students` : ""}
                      {m.attendancePct !== null ? ` · ${m.attendancePct}% attendance` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[16px] font-black" style={{ color: m.averageScore !== null ? GOLD : t.textMuted }}>
                      {m.averageScore !== null ? `${m.averageScore}%` : "—"}
                    </div>
                    <div
                      className="text-[11px] font-bold flex items-center justify-end gap-1"
                      style={{ color: isPositive ? "#15803D" : isNegative ? LIVE_RED : t.textMuted }}
                    >
                      {isPositive ? "▲ " : isNegative ? "▼ " : ""}{m.trend}
                    </div>
                  </div>
                </div>
              );
            })}
            {!data.performanceMetrics?.length && (
              <div className="text-[12px] text-center py-6" style={{ color: t.textMuted }}>
                No batch or exam performance records yet. Add batches, attendance, or exam results to see live metrics.
              </div>
            )}
          </div>
        </Card>

        {/* Announcements */}
        <Card className="flex flex-col">
          <SectionHead title="Admin Announcements" action={<button onClick={() => setPage('announcements')} className="text-[11px] hover:underline" style={{ color: GOLD }}>View All</button>} />
          <div className="p-4 space-y-3">
            {data.announcements?.length === 0 && (
              <div className="text-[12px] text-center py-8" style={{ color: t.textMuted }}>No new announcements.</div>
            )}
            {data.announcements?.map((a: any, i: number) => (
              <div key={i} className="relative p-3 rounded-sm" style={{ background: t.bgInput, border: `1px solid ${a.priority === "Urgent" ? `${LIVE_RED}40` : t.borderStrong}` }}>
                {a.priority === "Urgent" && <div className="absolute top-0 left-0 w-1 h-full" style={{ background: LIVE_RED }}></div>}
                <div className="flex items-start justify-between mb-1">
                  <div className="text-[13px] font-bold" style={{ color: t.textPrimary }}>{a.title}</div>
                  <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded" style={{ background: a.priority === "Urgent" ? "#FEF2F2" : "transparent", color: a.priority === "Urgent" ? LIVE_RED : t.textMuted }}>
                    {a.priority || "Normal"}
                  </span>
                </div>
                <div className="text-[12px] leading-relaxed mb-2" style={{ color: t.textSecondary }}>{a.body}</div>
                <div className="text-[10px] font-medium" style={{ color: t.textMuted }}>{new Date(a.createdAt).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
