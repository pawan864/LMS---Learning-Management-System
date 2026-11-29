import { useState } from "react";
import { Megaphone } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Announcement {
  _id: string;
  title: string;
  body: string;
  priority: "Normal" | "Urgent" | "High";
  batch: string;
  createdAt: string;
}

export function FAnnouncements() {
  const { t } = useTheme();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState<"Normal" | "Urgent" | "High">("Normal");
  const [batch, setBatch] = useState("All My Batches");
  
  const { data: announcements, loading, reload } = useLiveCollection<Announcement>("/api/announcements", "announcements:changed");

  async function handleSend() {
    if (!title || !body) return;
    setSubmitting(true);
    try {
      await api.post("/api/announcements", { title, body, priority, batch });
      setSent(true);
      setTitle("");
      setBody("");
      reload();
      setTimeout(() => setSent(false), 2000);
    } catch (err) {
      alert(getErrorMessage(err, "Failed to send announcement"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Compose Announcement</div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Audience</label>
              <select value={batch} onChange={e => setBatch(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
                {["All My Batches", "JEE Batch A", "JEE Batch B", "NEET Batch A"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value as any)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
                {["Normal", "Urgent", "High"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} type="text" placeholder="e.g. Test postponed — new date announced" className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Message</label>
            <textarea value={body} onChange={e => setBody(e.target.value)} rows={3} placeholder="Write your announcement…" className="w-full rounded-sm px-3 py-2 text-sm outline-none resize-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
          </div>
          <ActionBtn gold onClick={handleSend} disabled={submitting || !title || !body}>
            <Megaphone size={13} /> {submitting ? "Sending..." : sent ? "Sent!" : "Send Announcement"}
          </ActionBtn>
        </div>
      </Card>
      <Card>
        <SectionHead title="Sent Announcements" />
        {loading ? (
          <div className="p-4 text-center text-[12px]" style={{ color: t.textMuted }}>Loading...</div>
        ) : announcements.length === 0 ? (
           <div className="p-4 text-center text-[12px]" style={{ color: t.textMuted }}>No announcements sent yet.</div>
        ) : announcements.map((a) => (
          <div key={a._id} className="flex items-start gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <Megaphone size={15} style={{ color: GOLD, marginTop: 2, flexShrink: 0 }} />
            <div className="flex-1">
              <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{a.title}</div>
              <div className="text-[10px]" style={{ color: t.textMuted }}>{a.batch || "All"} · {new Date(a.createdAt).toLocaleDateString()}</div>
              <div className="text-[11px] mt-1" style={{ color: t.textSecondary }}>{a.body}</div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: a.priority === "High" || a.priority === "Urgent" ? LIVE_RED : "#15803D", background: a.priority === "High" || a.priority === "Urgent" ? "#FEF2F2" : "#F0FDF4" }}>{a.priority || "Normal"}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}
