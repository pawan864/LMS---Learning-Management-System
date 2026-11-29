import { useState } from "react";
import { NotebookPen, Plus } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface AssignmentRow {
  _id: string;
  title: string;
  batch: string;
  faculty: string;
  dueDate: string;
  submitted: number;
  total: number;
}

export function FAssignmentManagement() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: assignments, loading, reload } = useLiveCollection<AssignmentRow>("/api/assignments", "assignments:changed");
  const [title, setTitle] = useState("");
  const [batch, setBatch] = useState("JEE 2026 Batch A");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [total, setTotal] = useState("60");
  const [saving, setSaving] = useState(false);

  async function createAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { notify("Assignment title is required."); return; }
    setSaving(true);
    try {
      await api.post("/api/assignments", {
        title: title.trim(),
        batch,
        faculty: user?.name ?? "Faculty",
        dueDate,
        submitted: 0,
        total: Number(total) || 50,
      });
      setTitle("");
      notify("Assignment published.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to create assignment."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Create New Assignment" />
        <form onSubmit={createAssignment} className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assignment title (e.g. DPP 14 — Optics)"
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            placeholder="Target batch"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> {saving ? "Creating..." : "Publish"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Active Assignments (${assignments.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading assignments...</div>
        ) : assignments.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No assignments published yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {assignments.map((a) => (
              <div key={a._id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <NotebookPen size={15} color={GOLD} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{a.title}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{a.batch} · Due {a.dueDate}</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded font-mono text-[11px] font-bold" style={{ background: t.bgInput, color: t.textPrimary }}>
                  {a.submitted}/{a.total} submitted
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
