import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface ThreadItem {
  _id: string;
  channel: "In-App" | "Email" | "WhatsApp";
  from: string;
  subject: string;
  status: "Open" | "Closed";
  createdAt: string;
}

export function SDiscussions() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: threads, loading, reload } = useLiveCollection<ThreadItem>("/api/communication", "communication:changed");
  const [topic, setTopic] = useState("");
  const [channel, setChannel] = useState<ThreadItem["channel"]>("In-App");
  const [posting, setPosting] = useState(false);

  async function postThread(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim()) { notify("Enter a discussion topic."); return; }
    setPosting(true);
    try {
      await api.post("/api/communication", {
        channel,
        from: user?.name ?? "Student",
        subject: topic.trim(),
        status: "Open",
      });
      setTopic("");
      notify("Discussion thread posted.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Could not post thread."));
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Start a Discussion Thread" badge="Peer Forum" badgeColor={NAVY} />
        <form onSubmit={postThread} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as ThreadItem["channel"])}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option value="In-App">In-App Forum</option>
            <option value="WhatsApp">Batch Group</option>
            <option value="Email">Mentor Thread</option>
          </select>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ask a question or share a strategy tip..."
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={posting}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Send size={13} /> {posting ? "Posting..." : "Post Topic"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Active Discussions (${threads.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading discussions...</div>
        ) : threads.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No discussions yet. Start one above!</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {threads.map((th) => (
              <div key={th._id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <MessageCircle size={15} color={GOLD} className="mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{th.subject}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>
                      By {th.from} · {th.channel} · {new Date(th.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold"
                  style={{
                    background: th.status === "Open" ? "#F0FDF4" : t.bgInput,
                    color: th.status === "Open" ? "#15803D" : t.textMuted,
                  }}
                >
                  {th.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
