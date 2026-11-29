import { Award, CheckCircle2, Clock, Download } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Certificate {
  _id: string; student: string; course: string; type: string; status: "Pending" | "Issued"; createdAt: string;
}

export function ACertificateManagement() {
  const { t } = useTheme();
  const { data: certs, loading, reload } = useLiveCollection<Certificate>("/api/certificates", "certificates:changed");

  async function issue(id: string) {
    try {
      await api.put(`/api/certificates/${id}`, { status: "Issued" });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to issue certificate."));
    }
  }

  const issuedCount = certs.filter(c => c.status === "Issued").length;
  const pendingCount = certs.filter(c => c.status === "Pending").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Award} label="Total Issued" value={String(issuedCount)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Clock} label="Pending Requests" value={String(pendingCount)} color="#92400E" bg="#FFFBEB" />
        <StatCard icon={CheckCircle2} label="Total Requests" value={String(certs.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Award} label="Certificate Types" value={String(new Set(certs.map(c => c.type)).size)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>CERTIFICATE MANAGEMENT</h2>

      <Card>
        <SectionHead title="Certificate Requests" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : certs.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No certificate requests yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Student", "Course", "Type", "Requested", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {certs.map((c) => (
                  <tr key={c._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{c.student}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{c.course}</td>
                    <td className="px-4 py-2.5" style={{ color: GOLD }}>{c.type}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: c.status === "Issued" ? "#15803D" : "#92400E", background: c.status === "Issued" ? "#F0FDF4" : "#FFFBEB" }}>{c.status}</span></td>
                    <td className="px-4 py-2.5">
                      {c.status === "Pending" ? <ActionBtn small gold onClick={() => issue(c._id)}><Award size={11} /> Issue</ActionBtn> : <ActionBtn small><Download size={11} /> Download</ActionBtn>}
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