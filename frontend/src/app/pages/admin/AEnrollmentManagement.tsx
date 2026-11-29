import { UserCheck, Clock, CheckCircle2, XCircle } from "lucide-react";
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
interface Transfer { _id: string; name: string; from: string; to: string; reason: string; status: string; createdAt: string; }

export function AEnrollmentManagement() {
  const { t } = useTheme();
  const { data: requests, loading: loadingReq, reload: reloadReq } = useLiveCollection<EnrollReq>("/api/enrollment/requests", "enrollment-requests:changed");
  const { data: transfers, loading: loadingTr, reload: reloadTr } = useLiveCollection<Transfer>("/api/enrollment/transfers", "batch-transfers:changed");

  async function setReqStatus(id: string, status: string) {
    try { await api.put(`/api/enrollment/requests/${id}`, { status }); reloadReq(); }
    catch (err) { alert(getErrorMessage(err, "Failed to update request.")); }
  }
  async function setTransferStatus(id: string, status: string) {
    try { await api.put(`/api/enrollment/transfers/${id}`, { status }); reloadTr(); }
    catch (err) { alert(getErrorMessage(err, "Failed to update transfer.")); }
  }

  const pending = requests.filter(r => r.status === "Pending").length;
  const approved = requests.filter(r => r.status === "Approved").length;
  const rejected = requests.filter(r => r.status === "Rejected").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Clock} label="Pending Requests" value={String(pending)} color="#92400E" bg="#FFFBEB" />
        <StatCard icon={CheckCircle2} label="Approved" value={String(approved)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={XCircle} label="Rejected" value={String(rejected)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={UserCheck} label="Batch Transfers" value={String(transfers.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>ENROLLMENT MANAGEMENT</h2>

      <Card>
        <SectionHead title="Enrollment Requests" />
        {loadingReq ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : requests.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No enrollment requests yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Student", "Exam", "Requested Batch", "Date", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {requests.map((r) => {
                  const s = STATUS_STYLE[r.status];
                  return (
                    <tr key={r._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{r.name}</td>
                      <td className="px-4 py-2.5" style={{ color: GOLD }}>{r.exam}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{r.batch}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{r.status}</span></td>
                      <td className="px-4 py-2.5">
                        {r.status === "Pending" ? (
                          <div className="flex gap-1.5">
                            <ActionBtn small gold onClick={() => setReqStatus(r._id, "Approved")}>Approve</ActionBtn>
                            <ActionBtn small onClick={() => setReqStatus(r._id, "Rejected")}>Reject</ActionBtn>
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

      <Card>
        <SectionHead title="Batch Transfer Requests" />
        {loadingTr ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : transfers.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No transfer requests yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Student", "From Batch", "To Batch", "Reason", "Date", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {transfers.map((r) => (
                  <tr key={r._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{r.name}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{r.from}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{r.to}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{r.reason}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5">
                      {r.status === "Pending" ? (
                        <div className="flex gap-1.5">
                          <ActionBtn small gold onClick={() => setTransferStatus(r._id, "Approved")}>Approve</ActionBtn>
                          <ActionBtn small onClick={() => setTransferStatus(r._id, "Denied")}>Deny</ActionBtn>
                        </div>
                      ) : <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: t.textMuted, background: t.bgInput }}>{r.status}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}