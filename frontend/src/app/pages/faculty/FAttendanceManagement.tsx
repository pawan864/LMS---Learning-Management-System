import { useState } from "react";
import { ClipboardCheck, Users, CheckCircle2, XCircle } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface AttendanceRow {
  _id: string;
  batch: string;
  session: string;
  date: string;
  present: number;
  total: number;
}

interface BatchRow {
  _id: string;
  name: string;
  exam?: string;
}

interface StudentRow {
  _id: string;
  name: string;
  uid?: string;
  batch?: string;
}

export function FAttendanceManagement() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: records, loading, reload } = useLiveCollection<AttendanceRow>("/api/attendance", "attendance:changed");
  const { data: batches } = useLiveCollection<BatchRow>("/api/batches", "batches:changed");
  const { data: students } = useLiveCollection<StudentRow>("/api/students", "students:changed");

  const [batch, setBatch] = useState("JEE 2026 Batch A");
  const [session, setSession] = useState("Morning Concept Lecture");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [presentMap, setPresentMap] = useState<Record<string, boolean>>({});
  const [manualPresent, setManualPresent] = useState("42");
  const [manualTotal, setManualTotal] = useState("48");
  const [saving, setSaving] = useState(false);

  const batchNames = Array.from(
    new Set(["JEE 2026 Batch A", "NEET 2026 Batch B", "Foundation Class 10", ...batches.map((b) => b.name)])
  );
  const batchStudents = students.filter((s) => !s.batch || s.batch === batch);
  const useRollCall = batchStudents.length > 0;

  const isStudentPresent = (id: string) => presentMap[id] !== false;
  const rollPresentCount = batchStudents.filter((s) => isStudentPresent(s._id)).length;

  const avgPct =
    records.length > 0
      ? Math.round(
          records.reduce((sum, r) => sum + (r.total > 0 ? (r.present / r.total) * 100 : 0), 0) / records.length
        )
      : 0;

  function toggleAll(markPresent: boolean) {
    const next: Record<string, boolean> = { ...presentMap };
    for (const s of batchStudents) next[s._id] = markPresent;
    setPresentMap(next);
  }

  async function submitAttendance(e: React.FormEvent) {
    e.preventDefault();
    if (!session.trim()) {
      notify("Session title is required.");
      return;
    }
    const present = useRollCall ? rollPresentCount : Math.max(0, Number(manualPresent) || 0);
    const total = useRollCall ? batchStudents.length : Math.max(1, Number(manualTotal) || 1);
    if (present > total) {
      notify("Present count cannot exceed total strength.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/attendance", {
        batch,
        session: session.trim(),
        date,
        present,
        total,
      });
      notify("Attendance recorded successfully.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to save attendance."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={ClipboardCheck} label="Recorded Sessions" value={String(records.length)} delta="Live register" />
        <StatCard icon={Users} label="Students in Roster" value={String(batchStudents.length)} delta={batch} />
        <StatCard icon={CheckCircle2} label="Average Attendance" value={`${avgPct}%`} delta="Across batches" />
      </div>

      <Card className="p-5">
        <SectionHead title="Mark Session Attendance" sub="Log daily lecture attendance or run quick roll-call" />
        <form onSubmit={submitAttendance} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                Batch
              </label>
              <select
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              >
                {batchNames.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                Session / Topic
              </label>
              <input
                value={session}
                onChange={(e) => setSession(e.target.value)}
                placeholder="e.g. Rotational Mechanics L-4"
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              />
            </div>
          </div>

          {useRollCall ? (
            <div className="p-3 rounded-xl space-y-3" style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold" style={{ color: t.text }}>
                  Student Roll-Call ({rollPresentCount} / {batchStudents.length} Present)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAll(true)}
                    className="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer"
                    style={{ background: "rgba(34,197,94,0.15)", color: "#22C55E" }}
                  >
                    Mark All Present
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAll(false)}
                    className="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer"
                    style={{ background: "rgba(239,68,68,0.15)", color: "#EF4444" }}
                  >
                    Mark All Absent
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                {batchStudents.map((s) => {
                  const present = isStudentPresent(s._id);
                  return (
                    <button
                      type="button"
                      key={s._id}
                      onClick={() => setPresentMap((prev) => ({ ...prev, [s._id]: !present }))}
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs cursor-pointer transition-colors"
                      style={{
                        background: t.surface,
                        border: `1px solid ${present ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)"}`,
                        color: t.text,
                      }}
                    >
                      <div className="truncate pr-2">
                        <div className="font-semibold truncate">{s.name}</div>
                        <div className="text-[10px]" style={{ color: t.textMuted }}>
                          {s.uid || "Student"}
                        </div>
                      </div>
                      {present ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 text-red-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                  Present Count
                </label>
                <input
                  type="number"
                  min={0}
                  value={manualPresent}
                  onChange={(e) => setManualPresent(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                  Total Batch Strength
                </label>
                <input
                  type="number"
                  min={1}
                  value={manualTotal}
                  onChange={(e) => setManualTotal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            {saving ? "Saving..." : "Submit Attendance"}
          </button>
        </form>
      </Card>

      <Card className="p-5">
        <SectionHead title="Attendance History" sub="Recent batch attendance logs" />
        {loading ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            Loading attendance records...
          </p>
        ) : records.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No attendance records logged yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left" style={{ color: t.textMuted, borderBottom: `1px solid ${t.border}` }}>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Batch</th>
                  <th className="py-2 pr-3">Session</th>
                  <th className="py-2 pr-3">Present / Total</th>
                  <th className="py-2">Rate</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const pct = r.total > 0 ? Math.round((r.present / r.total) * 100) : 0;
                  return (
                    <tr key={r._id} style={{ borderBottom: `1px solid ${t.border}` }}>
                      <td className="py-2.5 pr-3 font-mono">{r.date}</td>
                      <td className="py-2.5 pr-3 font-medium" style={{ color: t.text }}>
                        {r.batch}
                      </td>
                      <td className="py-2.5 pr-3" style={{ color: t.textMuted }}>
                        {r.session}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold" style={{ color: t.text }}>
                        {r.present} / {r.total}
                      </td>
                      <td className="py-2.5">
                        <span
                          className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                          style={{
                            background: pct >= 75 ? "rgba(34,197,94,0.15)" : "rgba(245,158,11,0.15)",
                            color: pct >= 75 ? "#22C55E" : "#F59E0B",
                          }}
                        >
                          {pct}%
                        </span>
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
