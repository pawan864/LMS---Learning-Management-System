import { MessagesSquare, Mail, Phone, MessageCircle, Plus } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Thread {
  _id: string; channel: "In-App" | "Email" | "WhatsApp"; from: string; subject: string; status: "Open" | "Closed"; createdAt: string;
}

export function ACommunicationManagement() {
  const { t } = useTheme();
  const { data: threads, loading, reload } = useLiveCollection<Thread>("/api/communication", "communication:changed");

  const channelIcon = (c: string) => c === "Email" ? Mail : c === "WhatsApp" ? Phone : MessageCircle;

  async function newBroadcast() {
    const subject = window.prompt("Broadcast subject?");
    if (!subject) return;
    const channel = (window.prompt("Channel (In-App / Email / WhatsApp)?", "In-App") || "In-App") as Thread["channel"];
    try {
      await api.post("/api/communication", { channel, from: "Admin", subject, status: "Open" });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to create broadcast."));
    }
  }

  async function toggleStatus(t2: Thread) {
    try {
      await api.put(`/api/communication/${t2._id}`, { status: t2.status === "Open" ? "Closed" : "Open" });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to update thread."));
    }
  }

  const openCount = threads.filter(t2 => t2.status === "Open").length;
  const emailCount = threads.filter(t2 => t2.channel === "Email").length;
  const whatsappCount = threads.filter(t2 => t2.channel === "WhatsApp").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={MessagesSquare} label="Active Threads" value={String(openCount)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Mail} label="Email Threads" value={String(emailCount)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={Phone} label="WhatsApp Threads" value={String(whatsappCount)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={MessageCircle} label="Total Threads" value={String(threads.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>COMMUNICATION MANAGEMENT</h2>
        <ActionBtn gold small onClick={newBroadcast}><Plus size={11} /> New Broadcast</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Message Threads" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : threads.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No message threads yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Channel", "From", "Subject", "Status", "Date", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {threads.map((th) => {
                  const Icon = channelIcon(th.channel);
                  return (
                    <tr key={th._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>
                          <Icon size={10} /> {th.channel}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{th.from}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{th.subject}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: th.status === "Open" ? "#1D4ED8" : t.textMuted, background: th.status === "Open" ? "#EFF6FF" : t.bgInput }}>{th.status}</span></td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(th.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5"><ActionBtn small onClick={() => toggleStatus(th)}>{th.status === "Open" ? "Close" : "Reopen"}</ActionBtn></td>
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