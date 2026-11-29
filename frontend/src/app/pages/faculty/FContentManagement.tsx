import { useState } from "react";
import { FileStack, Trash2, Send } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface UploadRow {
  id: string;
  title: string;
  type?: string;
  chapter?: string;
  size?: string;
  faculty?: string;
}

interface ReviewRow {
  _id: string;
  title: string;
  subject?: string;
  type?: string;
  status: string;
}

export function FContentManagement() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: uploads, loading, reload } = useLiveCollection<UploadRow>("/api/uploads", "content:changed");
  const { data: reviews, reload: reloadReviews } = useLiveCollection<ReviewRow>("/api/content-review", "content-review:changed");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Physics");
  const [submitting, setSubmitting] = useState(false);

  async function submitForReview(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { notify("Enter content title."); return; }
    setSubmitting(true);
    try {
      await api.post("/api/content-review", {
        title: title.trim(),
        subject,
        faculty: user?.name ?? "Faculty",
        type: "Notes",
        status: "Pending",
      });
      setTitle("");
      notify("Content submitted for review.");
      reloadReviews();
    } catch (err) {
      notify(getErrorMessage(err, "Submission failed."));
    } finally {
      setSubmitting(false);
    }
  }

  async function removeUpload(id: string) {
    try {
      await api.delete(`/api/uploads/${id}`);
      notify("Upload deleted.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Could not delete upload."));
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Submit Content for Approval" />
        <form onSubmit={submitForReview} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Module or notes title..."
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>Physics</option>
            <option>Chemistry</option>
            <option>Mathematics</option>
            <option>Biology</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Send size={13} /> {submitting ? "Submitting..." : "Submit Content"}
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <SectionHead title={`Uploaded Files (${uploads.length})`} />
          {loading ? (
            <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading files...</div>
          ) : uploads.length === 0 ? (
            <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No uploaded files yet.</div>
          ) : (
            <div className="divide-y" style={{ borderColor: t.divider }}>
              {uploads.map((u) => (
                <div key={u.id} className="px-4 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <FileStack size={15} color={GOLD} />
                    <div>
                      <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{u.title}</div>
                      <div className="text-[11px]" style={{ color: t.textMuted }}>{u.type} · {u.chapter} · {u.size || "—"}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeUpload(u.id)}
                    className="p-1.5 rounded hover:bg-red-50 cursor-pointer"
                    aria-label="Delete upload"
                  >
                    <Trash2 size={14} color={LIVE_RED} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <SectionHead title={`Content Review Queue (${reviews.length})`} />
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {reviews.length === 0 ? (
              <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No review submissions yet.</div>
            ) : reviews.map((r) => (
              <div key={r._id} className="px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{r.title}</div>
                  <div className="text-[11px]" style={{ color: t.textMuted }}>{r.subject} · {r.type}</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ background: `${GOLD}22`, color: GOLD }}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
