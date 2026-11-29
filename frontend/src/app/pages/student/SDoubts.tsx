import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Doubt { _id: string; subject: string; question: string; reply: string | null; status: "pending" | "answered"; createdAt: string; }

export function SDoubts() {
  const { t } = useTheme();
  const { data: doubts, loading, reload } = useLiveCollection<Doubt>("/api/doubts", "doubts:changed");
  const [showForm, setShowForm] = useState(false);
  const [newDoubt, setNewDoubt] = useState({ subject: "", question: "" });
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!newDoubt.subject || !newDoubt.question.trim()) return;
    setSubmitting(true);
    try {
      await api.post("/api/doubts", newDoubt);
      setNewDoubt({ subject: "", question: "" });
      setShowForm(false);
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to submit doubt."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>DOUBT RESOLUTION</h2>
        <ActionBtn gold onClick={() => setShowForm(!showForm)}><Plus size={13} /> Ask New Doubt</ActionBtn>
      </div>
      {showForm && (
        <Card className="p-4">
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Subject</label>
              <select value={newDoubt.subject} onChange={e => setNewDoubt(p => ({ ...p, subject: e.target.value }))} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
                <option value="">Select subject</option>
                {["Physics", "Chemistry", "Mathematics"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Your Question</label>
              <textarea rows={3} value={newDoubt.question} onChange={e => setNewDoubt(p => ({ ...p, question: e.target.value }))} placeholder="Type your doubt clearly with context…" className="w-full rounded-sm px-3 py-2 text-sm outline-none resize-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
            </div>
            <div className="flex gap-2">
              <ActionBtn gold onClick={submit}><Check size={13} /> {submitting ? "Submitting…" : "Submit Doubt"}</ActionBtn>
              <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-[12px] rounded-sm" style={{ border: `1px solid ${t.border}`, color: t.textMuted }}>Cancel</button>
            </div>
          </div>
        </Card>
      )}
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : doubts.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No doubts asked yet.</div>
      ) : (
        <div className="space-y-2">
          {doubts.map((d) => (
            <Card key={d._id} className="p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: "#1D4ED8", background: "#EFF6FF" }}>{d.subject}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: d.status === "answered" ? "#15803D" : GOLD, background: d.status === "answered" ? "#F0FDF4" : `${GOLD}18` }}>{d.status.toUpperCase()}</span>
                </div>
                <span className="text-[10px] shrink-0" style={{ color: t.textMuted }}>{new Date(d.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="font-medium text-[13px] mb-2" style={{ color: t.textPrimary }}>{d.question}</div>
              {d.reply && <div className="rounded-sm px-3 py-2.5 text-[12px] leading-relaxed" style={{ background: "#F0FDF4", color: "#15803D", border: "1px solid #bbf7d0" }}><span className="font-bold">Faculty Reply: </span>{d.reply}</div>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}