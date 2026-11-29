import { useState } from "react";
import { Plus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

const STATUS_STYLE: Record<string, { color: string; bg: string }> = {
  Pending: { color: "#92400E", bg: "#FFFBEB" },
  Approved: { color: "#15803D", bg: "#F0FDF4" },
  Rejected: { color: LIVE_RED, bg: "#FEF2F2" },
};

interface EnrollReq { _id: string; name: string; exam: string; batch: string; status: string; createdAt: string; }

export function SEnrollments() {
  const { t } = useTheme();
  const { data: requests, loading, reload } = useLiveCollection<EnrollReq>("/api/enrollment/requests", "enrollment-requests:changed");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ exam: "", batch: "" });
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!form.exam || !form.batch) return;
    setSubmitting(true);
    try {
      await api.post("/api/enrollment/requests", form);
      setForm({ exam: "", batch: "" });
      setShowForm(false);
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to submit enrollment request."));
    } finally {
      setSubmitting(false);
    }
  }

  const pending = requests.filter(r => r.status === "Pending").length;
  const approved = requests.filter(r => r.status === "Approved").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <StatCard icon={Clock} label="Pending" value={String(pending)} color="#92400E" bg="#FFFBEB" />
        <StatCard icon={CheckCircle2} label="Approved" value={String(approved)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={XCircle} label="Total Requests" value={String(requests.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>
      <div className="flex items-center justify-between">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>MY ENROLLMENTS</h2>
        <ActionBtn gold onClick={() => setShowForm(!showForm)}><Plus size={13} /> Request Enrollment</ActionBtn>
      </div>
      {showForm && (
        <Card className="p-4 space-y-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Exam</label>
            <input value={form.exam} onChange={e => setForm(p => ({ ...p, exam: e.target.value }))} placeholder="e.g. JEE Advanced" className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Requested Batch</label>
            <input value={form.batch} onChange={e => setForm(p => ({ ...p, batch: e.target.value }))} placeholder="e.g. JEE 2025–27 Batch B" className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
          </div>
          <div className="flex gap-2">
            <ActionBtn gold onClick={submit}>{submitting ? "Submitting…" : "Submit Request"}</ActionBtn>
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-[12px] rounded-sm" style={{ border: `1px solid ${t.border}`, color: t.textMuted }}>Cancel</button>
          </div>
        </Card>
      )}
      <Card>
        <SectionHead title="My Requests" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : requests.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No enrollment requests yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Exam", "Requested Batch", "Date", "Status"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {requests.map((r) => {
                  const s = STATUS_STYLE[r.status];
                  return (
                    <tr key={r._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5" style={{ color: GOLD }}>{r.exam}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{r.batch}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{r.status}</span></td>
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