import { CreditCard, Users, AlertCircle, Mail } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface FeeRecord { _id: string; student: string; uid: string; batch: string; amountDue: number; dueSince: string; }

export function AFees() {
  const { t } = useTheme();
  const { data: defaulters, loading, reload } = useLiveCollection<FeeRecord>("/api/fees", "fees:changed");

  async function waive(id: string) {
    if (!window.confirm("Waive this fee?")) return;
    try { await api.put(`/api/fees/${id}`, { status: "Waived" }); reload(); }
    catch (err) { alert(getErrorMessage(err, "Failed to waive fee.")); }
  }

  const totalPending = defaulters.reduce((s, d) => s + d.amountDue, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard icon={CreditCard} label="Fee Records Tracked" value={String(defaulters.length)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={AlertCircle} label="Pending Collection" value={`₹${totalPending.toLocaleString("en-IN")}`} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={Users} label="Fee Defaulters" value={`${defaulters.length} Students`} color="#C2410C" bg="#FFF7ED" />
      </div>
      <Card>
        <SectionHead title="Fee Defaulters — Overdue" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : defaulters.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No overdue fee records. 🎉</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Student", "UID", "Batch", "Amount Due", "Due Since", "Action"].map(h => <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {defaulters.map((d) => (
                  <tr key={d._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{d.student}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>{d.uid}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{d.batch}</td>
                    <td className="px-4 py-2.5 font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: LIVE_RED }}>₹{d.amountDue.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{d.dueSince}</td>
                    <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>Contact</ActionBtn><ActionBtn small onClick={() => waive(d._id)}>Waive</ActionBtn></div></td>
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