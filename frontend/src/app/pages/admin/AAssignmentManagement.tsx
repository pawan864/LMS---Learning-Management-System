import { NotebookPen, Plus, CheckSquare, Clock, Users } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Assignment {
  _id: string; title: string; batch: string; faculty: string; dueDate: string; submitted: number; total: number;
}

export function AAssignmentManagement() {
  const { t } = useTheme();
  const { data: assignments, loading, reload } = useLiveCollection<Assignment>("/api/assignments", "assignments:changed");

  async function createAssignment() {
    const title = window.prompt("Assignment title?");
    if (!title) return;
    const batch = window.prompt("Batch?") || "";
    const faculty = window.prompt("Assigned faculty?") || "";
    const dueDate = window.prompt("Due date (e.g. 14 Jul 2026)?") || "";
    const total = Number(window.prompt("Total students in batch?") || "0");
    try {
      await api.post("/api/assignments", { title, batch, faculty, dueDate, submitted: 0, total });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to create assignment."));
    }
  }

  const avgRate = assignments.length
    ? Math.round(assignments.reduce((s, a) => s + (a.total ? a.submitted / a.total : 0), 0) / assignments.length * 100)
    : 0;
  const overdue = assignments.filter(a => a.total > 0 && a.submitted < a.total).reduce((s, a) => s + (a.total - a.submitted), 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={NotebookPen} label="Active Assignments" value={String(assignments.length)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={CheckSquare} label="Avg Submission Rate" value={`${avgRate}%`} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Clock} label="Total Due" value={String(assignments.length)} color="#92400E" bg="#FFFBEB" />
        <StatCard icon={Users} label="Pending Submissions" value={String(overdue)} color={LIVE_RED} bg="#FEF2F2" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>ASSIGNMENT MANAGEMENT</h2>
        <ActionBtn gold small onClick={createAssignment}><Plus size={11} /> New Assignment</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Active Assignments" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : assignments.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No assignments yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Title", "Batch", "Faculty", "Due Date", "Submission Rate", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => {
                  const pct = a.total ? Math.round((a.submitted / a.total) * 100) : 0;
                  const low = pct < 70;
                  return (
                    <tr key={a._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{a.title}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{a.batch}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{a.faculty}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{a.dueDate}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 rounded-full" style={{ background: t.border }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: low ? LIVE_RED : GOLD }} />
                          </div>
                          <span className="font-bold text-[11px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: low ? LIVE_RED : t.textPrimary }}>{a.submitted}/{a.total}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>View</ActionBtn><ActionBtn small>Remind</ActionBtn></div></td>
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