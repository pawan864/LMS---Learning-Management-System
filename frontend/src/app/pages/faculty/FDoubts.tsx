import { useState } from "react";
import { Check } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface DoubtItem {
  _id: string;
  studentName: string;
  subject: string;
  question: string;
  status: string;
  createdAt: string;
}

export function FDoubts() {
  const { t } = useTheme();
  const { data: doubts, loading } = useLiveCollection<DoubtItem>("/api/doubts", "doubts:changed");
  const [answ, setAnsw] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  
  async function handleSend(id: string) {
    if (!replyText) return;
    setSending(true);
    try {
      await api.put(`/api/doubts/${id}`, { reply: replyText });
      setAnsw(null);
      setReplyText("");
    } catch (err) {
      alert(getErrorMessage(err, "Failed to send reply."));
    } finally {
      setSending(false);
    }
  }

  return (
    <Card>
      <SectionHead badge="Doubts Queue" badgeColor="#1D4ED8" action={<span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{ color: LIVE_RED, background: "#FEF2F2" }}>{doubts.filter(d => d.status === "pending").length} Unanswered</span>} />
      <div>
        {loading ? <div className="p-4 text-center text-xs" style={{ color: t.textMuted }}>Loading doubts...</div> : 
        doubts.length === 0 ? <div className="p-4 text-center text-xs" style={{ color: t.textMuted }}>No doubts available.</div> :
        doubts.map((d) => (
          <div key={d._id} className="px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: NAVY }}>{d.studentName[0]}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[12px] font-bold" style={{ color: t.textPrimary }}>{d.studentName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ color: "#1D4ED8", background: "#EFF6FF" }}>{d.subject}</span>
                  <span className="text-[10px]" style={{ color: t.textMuted }}>{new Date(d.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-[12px]" style={{ color: t.textSecondary }}>{d.question}</div>
              </div>
              {d.status === "pending" ? (
                <ActionBtn gold small onClick={() => { setAnsw(answ === d._id ? null : d._id); setReplyText(""); }}>Reply</ActionBtn>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: "#15803D", background: "#F0FDF4" }}>Answered</span>
              )}
            </div>
            {answ === d._id && (
              <div className="mt-3 flex gap-2">
                <textarea rows={2} value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Type your explanation…" className="flex-1 rounded-sm px-3 py-2 text-sm outline-none resize-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
                <ActionBtn gold small onClick={() => handleSend(d._id)} disabled={sending}><Check size={11} /> {sending ? "..." : "Send"}</ActionBtn>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
