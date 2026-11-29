import { useState } from "react";
import { Radio, Plus, Play, Square } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface LiveSessionRow {
  _id: string;
  subject: string;
  batch: string;
  faculty: string;
  time: string;
  status: "Scheduled" | "Live" | "Ended";
  attendees: number;
}

export function FLiveSessionManagement() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: sessions, loading, reload } = useLiveCollection<LiveSessionRow>("/api/live-sessions", "live-sessions:changed");
  const [subject, setSubject] = useState("");
  const [batch, setBatch] = useState("JEE 2026 Batch A");
  const [time, setTime] = useState("Today, 6:00 PM");
  const [saving, setSaving] = useState(false);

  async function createSession(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) { notify("Enter subject / topic."); return; }
    setSaving(true);
    try {
      await api.post("/api/live-sessions", {
        subject: subject.trim(),
        batch,
        faculty: user?.name ?? "Faculty",
        time,
        status: "Scheduled",
        attendees: 0,
      });
      setSubject("");
      notify("Live session scheduled.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to schedule session."));
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(s: LiveSessionRow, status: LiveSessionRow["status"]) {
    try {
      await api.put(`/api/live-sessions/${s._id}`, { status });
      notify(`${s.subject} is now ${status}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update status."));
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Schedule Live Class" badge="Live Studio" badgeColor={LIVE_RED} />
        <form onSubmit={createSession} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Topic (e.g. Electrostatics Part 2)"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            placeholder="Batch"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="Time (e.g. Today, 6:00 PM)"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> {saving ? "Scheduling..." : "Schedule Class"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Live Sessions (${sessions.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No live sessions scheduled.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {sessions.map((s) => (
              <div key={s._id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Radio size={15} color={s.status === "Live" ? LIVE_RED : GOLD} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{s.subject}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{s.batch} · {s.time} · {s.attendees} attendees</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold"
                    style={{
                      background: s.status === "Live" ? "#FEF2F2" : s.status === "Scheduled" ? "#EFF6FF" : t.bgInput,
                      color: s.status === "Live" ? LIVE_RED : s.status === "Scheduled" ? "#1D4ED8" : t.textMuted,
                    }}
                  >
                    {s.status}
                  </span>
                  {s.status === "Scheduled" && (
                    <button
                      type="button"
                      onClick={() => void setStatus(s, "Live")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
                      style={{ background: LIVE_RED, color: "#fff" }}
                    >
                      <Play size={11} /> Go Live
                    </button>
                  )}
                  {s.status === "Live" && (
                    <button
                      type="button"
                      onClick={() => void setStatus(s, "Ended")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
                      style={{ background: NAVY, color: "#fff" }}
                    >
                      <Square size={11} /> End
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
