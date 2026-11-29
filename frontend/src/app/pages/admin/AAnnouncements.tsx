import { useState } from "react";
import { Megaphone } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme } from "../../lib/theme";
import { api, getErrorMessage } from "../../lib/api";

export function AAnnouncements() {
  const { t } = useTheme();
  const [audience, setAudience] = useState("All Students");
  const [channel, setChannel] = useState("In-App + Email");
  const [priority, setPriority] = useState("Normal");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  async function send() {
    if (!title.trim() || !body.trim()) { setStatus("Please add a title and message."); return; }
    setSending(true);
    setStatus("");
    try {
      await api.post("/api/announcements", { title, body, audience, channel, priority });
      setTitle("");
      setBody("");
      setStatus("Announcement sent.");
    } catch (err) {
      setStatus(getErrorMessage(err, "Failed to send announcement."));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-3">
      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Broadcast Announcement</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          {([
            ["Audience", ["All Students", "All Faculty", "JEE Batches", "NEET Batches", "Specific Batch"], audience, setAudience],
            ["Channel", ["In-App + Email", "In-App Only", "Email Only", "WhatsApp"], channel, setChannel],
            ["Priority", ["Normal", "High", "Urgent"], priority, setPriority],
          ] as const).map(([l, opts, val, setter]) => (
            <div key={l}>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>{l}</label>
              <select value={val} onChange={e => setter(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
                {opts.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
        <input type="text" placeholder="Announcement title" value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none mb-2" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
        <textarea rows={3} placeholder="Full announcement text…" value={body} onChange={e => setBody(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none resize-none mb-3" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
        {status && <div className="text-[12px] mb-2" style={{ color: t.textSecondary }}>{status}</div>}
        <ActionBtn gold onClick={send}>
          <Megaphone size={13} /> {sending ? "Sending…" : "Send to All"}
        </ActionBtn>
      </Card>
    </div>
  );
}