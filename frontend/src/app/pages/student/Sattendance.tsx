import { CheckSquare, Users } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { useAuth } from "../../lib/auth";

interface AttendanceRecord { _id: string; batch: string; session: string; date: string; present: number; total: number; }

export function SAttendance() {
  const { t } = useTheme();
  const { user } = useAuth();
  const { data: records, loading } = useLiveCollection<AttendanceRecord>("/api/attendance", "attendance:changed");

  const myBatchRecords = user?.batch ? records.filter(r => r.batch === user.batch) : records;
  const totalPresent = myBatchRecords.reduce((s, r) => s + r.present, 0);
  const totalStudents = myBatchRecords.reduce((s, r) => s + r.total, 0);
  const avgPct = totalStudents ? Math.round((totalPresent / totalStudents) * 100) : 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <StatCard icon={CheckSquare} label="Batch Attendance Today" value={`${avgPct}%`} color={avgPct < 75 ? LIVE_RED : "#15803D"} bg={avgPct < 75 ? "#FEF2F2" : "#F0FDF4"} />
        <StatCard icon={Users} label="Sessions Tracked" value={String(myBatchRecords.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>
      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>ATTENDANCE</h2>
      <div className="text-[11px] mb-1" style={{ color: t.textMuted }}>
        Showing batch-wide attendance for {user?.batch || "your batch"} — per-student attendance tracking isn't set up yet.
      </div>
      <Card>
        <SectionHead title="Today's Sessions" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : myBatchRecords.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No attendance recorded for today yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Session", "Present", "Attendance %"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {myBatchRecords.map((r) => {
                  const pct = r.total ? Math.round((r.present / r.total) * 100) : 0;
                  return (
                    <tr key={r._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{r.session}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{r.present}/{r.total}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: pct < 75 ? LIVE_RED : t.textPrimary }}>{pct}%</td>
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