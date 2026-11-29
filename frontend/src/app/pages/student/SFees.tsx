import { useState } from "react";
import { CreditCard, Check } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Payment { _id: string; description: string; amount: number; mode: string; status: "PAID" | "DUE"; createdAt: string; }

export function SFees() {
  const { t } = useTheme();
  const [paying, setPaying] = useState(false);
  const { data: payments, loading } = useLiveCollection<Payment>("/api/student-fees", "student-fees:changed");

  const paid = payments.filter(p => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
  const due = payments.filter(p => p.status === "DUE").reduce((s, p) => s + p.amount, 0);
  const total = paid + due;
  const nextDue = payments.find(p => p.status === "DUE");

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-4" style={{ borderLeft: `4px solid ${LIVE_RED}` }}>
          <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textMuted }}>Outstanding Balance</div>
          <div className="font-black text-3xl" style={{ fontFamily: "'JetBrains Mono', monospace", color: LIVE_RED }}>₹{due.toLocaleString("en-IN")}</div>
        </Card>
        <Card className="p-4" style={{ borderLeft: `4px solid ${GOLD}` }}>
          <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textMuted }}>Total Paid</div>
          <div className="font-black text-3xl" style={{ fontFamily: "'JetBrains Mono', monospace", color: GOLD }}>₹{paid.toLocaleString("en-IN")}</div>
          <div className="h-1.5 rounded-full mt-2" style={{ background: t.border }}>
            <div className="h-full rounded-full" style={{ width: `${total ? (paid / total) * 100 : 0}%`, background: GOLD }} />
          </div>
          <div className="text-xs mt-1" style={{ color: t.textMuted }}>{total ? Math.round((paid / total) * 100) : 0}% of ₹{total.toLocaleString("en-IN")} paid</div>
        </Card>
        <Card className="p-4 flex flex-col justify-between" style={{ borderLeft: `4px solid #15803D` }}>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textMuted }}>Next Instalment</div>
            <div className="font-black text-3xl" style={{ fontFamily: "'JetBrains Mono', monospace", color: "#15803D" }}>{nextDue ? `₹${nextDue.amount.toLocaleString("en-IN")}` : "—"}</div>
          </div>
          <ActionBtn gold onClick={() => setPaying(true)} disabled={!nextDue}><CreditCard size={13} /> Pay Now via Razorpay</ActionBtn>
        </Card>
      </div>
      <Card>
        <SectionHead title="Payment History" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : payments.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No payment records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Date", "Description", "Amount", "Mode", "Status"].map(h => <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textPrimary }}>{p.description}</td>
                    <td className="px-4 py-2.5 font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>₹{p.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{p.mode}</td>
                    <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ background: p.status === "PAID" ? "#F0FDF4" : "#FEF2F2", color: p.status === "PAID" ? "#15803D" : LIVE_RED }}>{p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {paying && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setPaying(false)}>
          <div onClick={e => e.stopPropagation()}>
            <Card className="p-6 w-full max-w-sm">
              <div className="font-black text-lg mb-4" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>PAY {nextDue ? `₹${nextDue.amount.toLocaleString("en-IN")}` : ""}</div>
              {["UPI (Google Pay, PhonePe)", "Net Banking", "Debit / Credit Card", "EMI"].map(m => (
                <label key={m} className="flex items-center gap-3 py-2.5 border-b cursor-pointer" style={{ borderColor: t.divider }}>
                  <input type="radio" name="method" className="w-4 h-4" style={{ accentColor: GOLD }} />
                  <span className="text-[13px]" style={{ color: t.textPrimary }}>{m}</span>
                </label>
              ))}
              <div className="text-[10.5px] mt-2" style={{ color: t.textMuted }}>Payment gateway isn't connected yet — this records intent only. Let me know if you want real Razorpay integration wired up.</div>
              <div className="flex gap-2 mt-4">
                <ActionBtn gold><Check size={13} /> Proceed to Pay</ActionBtn>
                <button onClick={() => setPaying(false)} className="flex-1 text-[12px] font-medium py-2 rounded-sm" style={{ border: `1px solid ${t.border}`, color: t.textMuted }}>Cancel</button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}