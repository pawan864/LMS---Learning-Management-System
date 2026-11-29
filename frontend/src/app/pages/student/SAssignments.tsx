import { useState } from "react";
import { Upload, Check, Clock } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Assignment { _id: string; title: string; batch: string; dueDate: string; }
interface Submission { _id: string; assignmentId: Assignment; marks: number | null; total: number | null; feedback: string; status: "Submitted" | "Graded"; createdAt: string; }

export function SAssignments() {
  const { t } = useTheme();
  const [tab, setTab] = useState<"pending" | "submitted">("pending");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data: pending, loading: loadingP, reload: reloadP } = useLiveCollection<Assignment>("/api/student-assignments/pending", "assignment-submissions:changed");
  const { data: submitted, loading: loadingS, reload: reloadS } = useLiveCollection<Submission>("/api/student-assignments/submitted", "assignment-submissions:changed");

  async function submit(assignmentId: string) {
    setSubmitting(true);
    try {
      await api.post("/api/student-assignments", { assignmentId, fileName: "uploaded-file" });
      setUploadingId(null);
      reloadP();
      reloadS();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to submit assignment."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2 mb-1">
        {(["pending", "submitted"] as const).map(tb => (
          <button key={tb} onClick={() => setTab(tb)} className="px-4 py-1.5 rounded-sm text-[12px] font-bold capitalize transition-colors"
            style={{ background: tab === tb ? NAVY : t.bgCard, color: tab === tb ? "#fff" : t.textMuted, border: `1px solid ${tab === tb ? NAVY : t.border}` }}>
            {tb === "pending" ? `Pending (${pending.length})` : `Submitted (${submitted.length})`}
          </button>
        ))}
      </div>
      {tab === "pending" ? (
        loadingP ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : pending.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No pending assignments. 🎉</div>
        ) : (
          <div className="space-y-2">
            {pending.map((a) => (
              <Card key={a._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="font-semibold text-[13px] mb-1" style={{ color: t.textPrimary }}>{a.title}</div>
                    <div className="flex gap-4 text-[11px]" style={{ color: t.textMuted }}>
                      <span><Clock size={11} className="inline mr-1" />Due: {a.dueDate}</span>
                      <span>{a.batch}</span>
                    </div>
                  </div>
                  <ActionBtn gold={uploadingId === a._id} onClick={() => setUploadingId(uploadingId === a._id ? null : a._id)} small>
                    <Upload size={11} /> {uploadingId === a._id ? "Cancel" : "Upload"}
                  </ActionBtn>
                </div>
                {uploadingId === a._id && (
                  <div className="mt-3 border-2 border-dashed rounded-sm p-4 text-center" style={{ borderColor: GOLD }}>
                    <Upload size={20} style={{ color: GOLD, margin: "0 auto 4px" }} />
                    <div className="text-[12px] font-medium" style={{ color: t.textPrimary }}>Click to upload or drag PDF here</div>
                    <div className="text-[10px] mt-0.5" style={{ color: t.textMuted }}>PDF, JPG, PNG · Max 10 MB</div>
                    <input type="file" className="hidden" />
                    <ActionBtn gold small onClick={() => submit(a._id)}><Check size={11} /> {submitting ? "Submitting…" : "Submit"}</ActionBtn>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )
      ) : (
        loadingS ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : submitted.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No submissions yet.</div>
        ) : (
          <div className="space-y-2">
            {submitted.map((s) => (
              <Card key={s._id} className="p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.status === "Graded" ? "#15803D" : GOLD, background: s.status === "Graded" ? "#F0FDF4" : `${GOLD}18` }}>{s.status.toUpperCase()}</span>
                    <div className="font-semibold text-[13px] mt-1" style={{ color: t.textPrimary }}>{s.assignmentId?.title || "Assignment"}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: t.textMuted }}>Submitted: {new Date(s.createdAt).toLocaleDateString()}</div>
                  </div>
                  {s.status === "Graded" && (
                    <div className="text-right shrink-0">
                      <div className="font-black text-2xl" style={{ fontFamily: "'JetBrains Mono', monospace", color: GOLD }}>{s.marks}<span className="text-sm text-gray-400">/{s.total}</span></div>
                    </div>
                  )}
                </div>
                {s.feedback && <div className="rounded-sm px-3 py-2 text-[12px]" style={{ background: t.bgInput, color: t.textSecondary }}><span className="font-bold">Feedback: </span>{s.feedback}</div>}
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
}