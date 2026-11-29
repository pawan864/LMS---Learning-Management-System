import { FileStack, Clock, CheckCircle2, XCircle, Tag } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

const STATUS_STYLE: Record<string, { color: string; bg: string }> = {
  "Pending Review": { color: "#92400E", bg: "#FFFBEB" },
  Approved: { color: "#15803D", bg: "#F0FDF4" },
  Flagged: { color: LIVE_RED, bg: "#FEF2F2" },
};

interface Submission {
  _id: string; title: string; faculty: string; category: string; status: string; createdAt: string;
}

export function AContentManagement() {
  const { t } = useTheme();
  const { data: items, loading, reload } = useLiveCollection<Submission>("/api/content-review", "content-review:changed");

  async function setStatus(id: string, status: string) {
    try {
      await api.put(`/api/content-review/${id}`, { status });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to update submission."));
    }
  }

  const pendingCount = items.filter(i => i.status === "Pending Review").length;
  const approvedCount = items.filter(i => i.status === "Approved").length;
  const flaggedCount = items.filter(i => i.status === "Flagged").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Clock} label="Pending Review" value={String(pendingCount)} color="#92400E" bg="#FFFBEB" />
        <StatCard icon={CheckCircle2} label="Approved" value={String(approvedCount)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={XCircle} label="Flagged" value={String(flaggedCount)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={FileStack} label="Total Submissions" value={String(items.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>CONTENT MANAGEMENT</h2>

      <Card>
        <SectionHead title="Submissions Queue" action={<Tag size={14} style={{ color: t.textMuted }} />} />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No submissions in the queue.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Title", "Faculty", "Category", "Submitted", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const s = STATUS_STYLE[it.status];
                  return (
                    <tr key={it._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{it.title}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{it.faculty}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{it.category}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(it.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{it.status}</span></td>
                      <td className="px-4 py-2.5">
                        {it.status === "Pending Review" ? (
                          <div className="flex gap-1.5">
                            <ActionBtn small gold onClick={() => setStatus(it._id, "Approved")}>Approve</ActionBtn>
                            <ActionBtn small onClick={() => setStatus(it._id, "Flagged")}>Reject</ActionBtn>
                          </div>
                        ) : <ActionBtn small>View</ActionBtn>}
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