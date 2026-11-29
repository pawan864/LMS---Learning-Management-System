import { useState } from "react";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface AssessmentRow {
  _id: string;
  name: string;
  exam: string;
  scheduledDate: string;
  batches: string;
  registered: number;
  status: "Scheduled" | "Live" | "Completed";
}

export function FAssessmentManagement() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: items, loading, reload } = useLiveCollection<AssessmentRow>("/api/assessments", "assessments:changed");
  const [name, setName] = useState("");
  const [exam, setExam] = useState("JEE Main + Advanced");
  const [scheduledDate, setScheduledDate] = useState(() => new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  const [batches, setBatches] = useState("All Batches");
  const [saving, setSaving] = useState(false);

  async function addAssessment(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { notify("Assessment name is required."); return; }
    setSaving(true);
    try {
      await api.post("/api/assessments", {
        name: name.trim(),
        exam,
        scheduledDate,
        batches,
        status: "Scheduled",
      });
      setName("");
      notify("Assessment scheduled.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to schedule assessment."));
    } finally {
      setSaving(false);
    }
  }

  async function cycleStatus(a: AssessmentRow) {
    const next: AssessmentRow["status"] = a.status === "Scheduled" ? "Live" : a.status === "Live" ? "Completed" : "Scheduled";
    try {
      await api.put(`/api/assessments/${a._id}`, { status: next });
      notify(`${a.name} marked ${next}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Status update failed."));
    }
  }

  async function removeAssessment(id: string) {
    try {
      await api.delete(`/api/assessments/${id}`);
      notify("Assessment deleted.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Delete failed."));
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Schedule Assessment" />
        <form onSubmit={addAssessment} className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Assessment title"
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <select
            value={exam}
            onChange={(e) => setExam(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>JEE Main + Advanced</option>
            <option>NEET UG</option>
            <option>CUET UG</option>
            <option>GATE</option>
          </select>
          <input
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> {saving ? "Saving..." : "Schedule"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Assessments (${items.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading assessments...</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No assessments scheduled yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {items.map((a) => (
              <div key={a._id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ListChecks size={15} color={GOLD} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{a.name}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{a.exam} · {a.scheduledDate} · {a.batches || "All"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void cycleStatus(a)}
                    className="px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer"
                    style={{
                      background: a.status === "Live" ? "#FEF2F2" : a.status === "Completed" ? "#F0FDF4" : "#EFF6FF",
                      color: a.status === "Live" ? LIVE_RED : a.status === "Completed" ? "#15803D" : "#1D4ED8",
                    }}
                  >
                    {a.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeAssessment(a._id)}
                    className="p-1.5 rounded hover:bg-red-50 cursor-pointer"
                    aria-label="Delete assessment"
                  >
                    <Trash2 size={14} color={LIVE_RED} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
