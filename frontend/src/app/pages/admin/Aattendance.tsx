import { CheckSquare, Users, AlertTriangle, TrendingDown } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface AttendanceRecord {
  _id: string; batch: string; session: string; date: string; present: number; total: number;
}

export function AAttendance() {
  const { t } = useTheme();
  const { data: batches, loading } = useLiveCollection<AttendanceRecord>("/api/attendance", "attendance:changed");

  const totalPresent = batches.reduce((s, b) => s + b.present, 0);
  const totalStudents = batches.reduce((s, b) => s + b.total, 0);
  const avgPct = totalStudents ? Math.round((totalPresent / totalStudents) * 100) : 0;
  const belowThreshold = batches.filter(b => b.total > 0 && Math.round((b.present / b.total) * 100) < 75).length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={CheckSquare} label="Avg Attendance Today" value={`${avgPct}%`} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Users} label="Present Today" value={`${totalPresent} / ${totalStudents}`} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={AlertTriangle} label="Batches Below 75%" value={String(belowThreshold)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={TrendingDown} label="Batches Tracked" value={String(batches.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>ATTENDANCE — TODAY</h2>
        <ActionBtn small>View Historical Trends</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Batch-wise Attendance" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : batches.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No attendance recorded for today yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Batch", "Session", "Present", "Attendance %", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => {
                  const pct = b.total ? Math.round((b.present / b.total) * 100) : 0;
                  const low = pct < 75;
                  return (
                    <tr key={b._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{b.batch}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{b.session}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{b.present}/{b.total}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 rounded-full" style={{ background: t.border }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: low ? LIVE_RED : GOLD }} />
                          </div>
                          <span className="font-bold text-[11px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: low ? LIVE_RED : t.textPrimary }}>{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>View Roster</ActionBtn>{low && <ActionBtn small>Notify Parents</ActionBtn>}</div></td>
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