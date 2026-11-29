import { ListChecks, Plus, ClipboardList, Users, TrendingUp } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Assessment {
  _id: string; name: string; exam: string; scheduledDate: string;
  batches: string; registered: number; status: "Scheduled" | "Live" | "Completed";
}

export function AAssessmentManagement() {
  const { t } = useTheme();
  const { data: tests, loading, reload } = useLiveCollection<Assessment>("/api/assessments", "assessments:changed");

  const statusStyle = (s: string) => s === "Live" ? { color: "#DC2626", bg: "#FEF2F2" } : s === "Scheduled" ? { color: NAVY, bg: "#EFF6FF" } : { color: t.textMuted, bg: t.bgInput };

  async function createTest() {
    const name = window.prompt("Test name?");
    if (!name) return;
    const exam = window.prompt("Exam (e.g. JEE Advanced)?") || "";
    const scheduledDate = window.prompt("Scheduled date (e.g. 14 Jul 2026)?") || "";
    const batches = window.prompt("Batches (comma separated)?") || "";
    try {
      await api.post("/api/assessments", { name, exam, scheduledDate, batches, registered: 0, status: "Scheduled" });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to create test."));
    }
  }

  const liveCount = tests.filter(t2 => t2.status === "Live" || t2.status === "Scheduled").length;
  const scheduledCount = tests.filter(t2 => t2.status === "Scheduled").length;
  const totalRegistered = tests.reduce((sum, t2) => sum + (t2.registered || 0), 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={ListChecks} label="Active Test Series" value={String(liveCount)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={ClipboardList} label="Tests Scheduled" value={String(scheduledCount)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Users} label="Total Registrations" value={String(totalRegistered)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={TrendingUp} label="Total Tests" value={String(tests.length)} color="#15803D" bg="#F0FDF4" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>ASSESSMENT MANAGEMENT</h2>
        <ActionBtn gold small onClick={createTest}><Plus size={11} /> Create Test</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Test Schedule" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : tests.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No tests scheduled yet. Create one to get started.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Test", "Exam", "Date", "Batches", "Registered", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tests.map((tt) => {
                  const s = statusStyle(tt.status);
                  return (
                    <tr key={tt._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{tt.name}</td>
                      <td className="px-4 py-2.5" style={{ color: GOLD }}>{tt.exam}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{tt.scheduledDate}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{tt.batches}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{tt.registered}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{tt.status}</span></td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1.5">
                          {tt.status === "Completed" ? <ActionBtn small>Results</ActionBtn> : <ActionBtn small>Edit</ActionBtn>}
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