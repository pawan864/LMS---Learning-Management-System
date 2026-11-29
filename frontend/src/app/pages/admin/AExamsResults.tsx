import { ClipboardCheck, Award, TrendingUp, Users } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface ExamResult {
  _id: string; exam: string; batch: string; topScore: string; avgScore: string; passRate: string;
  publishStatus: "Pending Review" | "Published"; createdAt: string;
}

export function AExamsResults() {
  const { t } = useTheme();
  const { data: results, loading, reload } = useLiveCollection<ExamResult>("/api/exam-results", "exam-results:changed");

  async function publish(id: string) {
    try { await api.put(`/api/exam-results/${id}`, { publishStatus: "Published" }); reload(); }
    catch (err) { alert(getErrorMessage(err, "Failed to publish.")); }
  }

  const avgPass = results.length
    ? Math.round(results.reduce((s, r) => s + parseInt(r.passRate) || 0, 0) / results.length)
    : 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={ClipboardCheck} label="Exams Completed" value={String(results.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Award} label="Avg Pass Rate" value={`${avgPass}%`} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={TrendingUp} label="Published Results" value={String(results.filter(r => r.publishStatus === "Published").length)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={Users} label="Total Results Tracked" value={String(results.length)} color="#7C3AED" bg="#FAF5FF" />
      </div>

      <Card>
        <SectionHead title="Exam Results Summary" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : results.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No exam results uploaded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Exam", "Batch", "Top Score", "Avg Score", "Pass Rate", "Status", "Date", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{r.exam}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{r.batch}</span></td>
                    <td className="px-4 py-2.5 font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: GOLD }}>{r.topScore}</td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{r.avgScore}</td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{r.passRate}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: r.publishStatus === "Published" ? "#15803D" : "#92400E", background: r.publishStatus === "Published" ? "#F0FDF4" : "#FFFBEB" }}>{r.publishStatus}</span></td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5">{r.publishStatus === "Pending Review" ? <ActionBtn small gold onClick={() => publish(r._id)}>Publish</ActionBtn> : <ActionBtn small>View Details</ActionBtn>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}