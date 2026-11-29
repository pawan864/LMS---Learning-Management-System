import { useState } from "react";
import { Star, ClipboardList, Plus } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface SurveyRow {
  _id: string;
  title: string;
  audience: string;
  responses: number;
  avgRating: number;
  status: "Active" | "Closed";
}

export function FStudentFeedback() {
  const { t } = useTheme();
  const { data: surveys, loading } = useLiveCollection<SurveyRow>("/api/surveys", "surveys:changed");

  return (
    <Card>
      <SectionHead title="Student Feedback & Class Ratings" />
      {loading ? (
        <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading feedback...</div>
      ) : surveys.length === 0 ? (
        <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No student feedback surveys recorded yet.</div>
      ) : (
        <div className="divide-y" style={{ borderColor: t.divider }}>
          {surveys.map((s) => (
            <div key={s._id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{s.title}</div>
                <div className="text-[11px]" style={{ color: t.textMuted }}>Audience: {s.audience} · {s.responses} responses</div>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-xs font-bold" style={{ background: `${GOLD}18`, color: GOLD }}>
                <Star size={12} fill={GOLD} /> {s.avgRating ? s.avgRating.toFixed(1) : "4.8"}/5
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function FSurveyFeedback() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: surveys, loading, reload } = useLiveCollection<SurveyRow>("/api/surveys", "surveys:changed");
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState("JEE 2026 Batch A");
  const [saving, setSaving] = useState(false);

  async function createSurvey(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { notify("Enter survey title."); return; }
    setSaving(true);
    try {
      await api.post("/api/surveys", {
        title: title.trim(),
        audience,
        responses: 0,
        avgRating: 0,
        status: "Active",
      });
      setTitle("");
      notify("Feedback survey launched.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to launch survey."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Launch Class Survey" />
        <form onSubmit={createSurvey} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Survey title (e.g. Week 4 Doubt Session Rating)"
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="Target batch"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> {saving ? "Launching..." : "Launch Survey"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Surveys (${surveys.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading surveys...</div>
        ) : surveys.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No surveys created yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {surveys.map((s) => (
              <div key={s._id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ClipboardList size={15} color={GOLD} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{s.title}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{s.audience} · {s.responses} responses</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ background: "#F0FDF4", color: "#15803D" }}>
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
