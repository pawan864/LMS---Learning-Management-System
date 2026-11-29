import { Receipt, CreditCard, RefreshCw, TrendingUp } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Txn { _id: string; student: string; plan: string; amount: string; method: string; status: "Success" | "Failed" | "Refunded"; createdAt: string; }

export function APaymentSubscription() {
  const { t } = useTheme();
  const { data: transactions, loading } = useLiveCollection<Txn>("/api/transactions", "transactions:changed");

  const refunds = transactions.filter(t2 => t2.status === "Refunded").length;
  const success = transactions.filter(t2 => t2.status === "Success").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={CreditCard} label="Successful Transactions" value={String(success)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Receipt} label="Total Transactions" value={String(transactions.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={RefreshCw} label="Refunds Processed" value={String(refunds)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={TrendingUp} label="Tracked Records" value={String(transactions.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>PAYMENT & SUBSCRIPTION MANAGEMENT</h2>

      <Card>
        <SectionHead title="Recent Transactions" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : transactions.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No transactions recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Student", "Plan", "Amount", "Method", "Date", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {transactions.map((tr) => (
                  <tr key={tr._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{tr.student}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{tr.plan}</td>
                    <td className="px-4 py-2.5 font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{tr.amount}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{tr.method}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(tr.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{
                        color: tr.status === "Success" ? "#15803D" : tr.status === "Failed" ? LIVE_RED : "#92400E",
                        background: tr.status === "Success" ? "#F0FDF4" : tr.status === "Failed" ? "#FEF2F2" : "#FFFBEB",
                      }}>{tr.status}</span>
                    </td>
                    <td className="px-4 py-2.5"><ActionBtn small>Receipt</ActionBtn></td>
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