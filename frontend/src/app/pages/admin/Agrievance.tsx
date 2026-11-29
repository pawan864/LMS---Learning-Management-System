import { MessageSquareWarning, Clock, CheckCircle2, AlertOctagon } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

const STATUS_STYLE: Record<string, { color: string; bg: string }> = {
  Open: { color: "#1D4ED8", bg: "#EFF6FF" },
  "In Progress": { color: "#92400E", bg: "#FFFBEB" },
  Escalated: { color: LIVE_RED, bg: "#FEF2F2" },
  Resolved: { color: "#15803D", bg: "#F0FDF4" },
};

interface Ticket { _id: string; raisedBy: string; category: string; subject: string; status: string; createdAt: string; }

export function AGrievance() {
  const { t } = useTheme();
  const { data: tickets, loading, reload } = useLiveCollection<Ticket>("/api/grievances", "grievances:changed");

  async function resolve(id: string) {
    try { await api.put(`/api/grievances/${id}`, { status: "Resolved" }); reload(); }
    catch (err) { alert(getErrorMessage(err, "Failed to resolve ticket.")); }
  }

  const open = tickets.filter(t2 => t2.status === "Open").length;
  const escalated = tickets.filter(t2 => t2.status === "Escalated").length;
  const resolved = tickets.filter(t2 => t2.status === "Resolved").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={MessageSquareWarning} label="Open Tickets" value={String(open)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={AlertOctagon} label="Escalated" value={String(escalated)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={Clock} label="Total Tickets" value={String(tickets.length)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={CheckCircle2} label="Resolved" value={String(resolved)} color="#15803D" bg="#F0FDF4" />
      </div>

      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>GRIEVANCE REDRESSAL (IGRS)</h2>

      <Card>
        <SectionHead title="All Tickets" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : tickets.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No grievance tickets yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Raised By", "Category", "Subject", "Status", "Date", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {tickets.map((tk) => {
                  const s = STATUS_STYLE[tk.status];
                  return (
                    <tr key={tk._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{tk.raisedBy}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{tk.category}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textPrimary }}>{tk.subject}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{tk.status}</span></td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(tk.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>View</ActionBtn>{tk.status !== "Resolved" && <ActionBtn small gold onClick={() => resolve(tk._id)}>Resolve</ActionBtn>}</div></td>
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