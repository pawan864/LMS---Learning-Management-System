import { Radio, Plus, Users, Clock, Video } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Session { _id: string; subject: string; batch: string; faculty: string; time: string; status: "Scheduled" | "Live" | "Ended"; attendees: number; }

export function ALiveClassManagement() {
  const { t } = useTheme();
  const { data: sessions, loading, reload } = useLiveCollection<Session>("/api/live-sessions", "live-sessions:changed");

  const statusStyle = (s: string) => s === "Live" ? { color: LIVE_RED, bg: "#FEF2F2" } : s === "Scheduled" ? { color: NAVY, bg: "#EFF6FF" } : { color: t.textMuted, bg: t.bgInput };

  async function scheduleSession() {
    const subject = window.prompt("Subject?");
    if (!subject) return;
    const batch = window.prompt("Batch?") || "";
    const faculty = window.prompt("Faculty?") || "";
    const time = window.prompt("Time (e.g. 9:00 – 10:30 AM)?") || "";
    try {
      await api.post("/api/live-sessions", { subject, batch, faculty, time, status: "Scheduled", attendees: 0 });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to schedule session.")); }
  }

  async function goLive(id: string) {
    try { await api.put(`/api/live-sessions/${id}`, { status: "Live" }); reload(); }
    catch (err) { alert(getErrorMessage(err, "Failed to update session.")); }
  }

  const liveCount = sessions.filter(s => s.status === "Live").length;
  const scheduledCount = sessions.filter(s => s.status === "Scheduled").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Radio} label="Live Now" value={String(liveCount)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={Clock} label="Scheduled" value={String(scheduledCount)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Video} label="Total Sessions" value={String(sessions.length)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={Users} label="Total Attendees Tracked" value={String(sessions.reduce((s, x) => s + x.attendees, 0))} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>LIVE CLASS MANAGEMENT</h2>
        <ActionBtn gold small onClick={scheduleSession}><Plus size={11} /> Schedule Session</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Sessions" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : sessions.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No sessions scheduled yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Subject", "Batch", "Faculty", "Time", "Status", "Attendees", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {sessions.map((s) => {
                  const st = statusStyle(s.status);
                  return (
                    <tr key={s._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{s.subject}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{s.batch}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{s.faculty}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{s.time}</td>
                      <td className="px-4 py-2.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1" style={{ color: st.color, background: st.bg }}>
                          {s.status === "Live" && <span className="w-1.5 h-1.5 rounded-full" style={{ background: LIVE_RED }} />}
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{s.attendees || "—"}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1.5">
                          {s.status === "Live" && <ActionBtn small gold>Monitor</ActionBtn>}
                          {s.status === "Scheduled" && <ActionBtn small onClick={() => goLive(s._id)}>Go Live</ActionBtn>}
                          {s.status === "Ended" && <ActionBtn small>Recording</ActionBtn>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}