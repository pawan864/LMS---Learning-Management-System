import { useState } from "react";
import { MessageSquare, Lock, Unlock, Send } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface ThreadRow {
  _id: string;
  channel: "In-App" | "Email" | "WhatsApp";
  from: string;
  subject: string;
  status: "Open" | "Closed";
}

export function FDiscussionModeration() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: threads, loading, reload } = useLiveCollection<ThreadRow>("/api/communication", "communication:changed");

  const [filter, setFilter] = useState<"All" | "Open" | "Closed">("All");
  const [channel, setChannel] = useState<"In-App" | "Email" | "WhatsApp">("In-App");
  const [subject, setSubject] = useState("");
  const [posting, setPosting] = useState(false);

  const openCount = threads.filter((x) => x.status === "Open").length;
  const closedCount = threads.filter((x) => x.status === "Closed").length;
  const visible = filter === "All" ? threads : threads.filter((x) => x.status === filter);

  async function createThread(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) {
      notify("Thread topic is required.");
      return;
    }
    setPosting(true);
    try {
      await api.post("/api/communication", {
        channel,
        from: `${user?.name ?? "Faculty"} (Moderator)`,
        subject: subject.trim(),
        status: "Open",
      });
      setSubject("");
      notify("Discussion thread posted.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to post thread."));
    } finally {
      setPosting(false);
    }
  }

  async function toggleStatus(row: ThreadRow) {
    const next = row.status === "Open" ? "Closed" : "Open";
    try {
      await api.put(`/api/communication/${row._id}`, { status: next });
      notify(`Thread marked as ${next}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update thread status."));
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={MessageSquare} label="Total Threads" value={String(threads.length)} delta="All channels" />
        <StatCard icon={Unlock} label="Open Discussions" value={String(openCount)} delta="Needs monitoring" />
        <StatCard icon={Lock} label="Resolved / Closed" value={String(closedCount)} delta="Archived" />
      </div>

      <Card className="p-5">
        <SectionHead title="Start Moderated Thread" sub="Open a batch Q&A or pinned discussion topic" />
        <form onSubmit={createThread} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Channel
            </label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as "In-App" | "Email" | "WhatsApp")}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            >
              <option value="In-App">In-App</option>
              <option value="Email">Email</option>
              <option value="WhatsApp">WhatsApp</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Topic / Prompt
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Weekly Electrostatics Doubt Forum"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            />
          </div>
          <button
            type="submit"
            disabled={posting}
            className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Send className="w-3.5 h-3.5" />
            {posting ? "Posting..." : "Post Thread"}
          </button>
        </form>
      </Card>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <SectionHead title="Moderation Queue" sub="Approve, lock, or reopen student discussions" />
          <div className="flex gap-2">
            {(["All", "Open", "Closed"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className="px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  background: filter === tab ? GOLD : t.surfaceAlt,
                  color: filter === tab ? NAVY : t.textMuted,
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            Loading discussion threads...
          </p>
        ) : visible.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No threads matching this filter.
          </p>
        ) : (
          <div className="space-y-2.5">
            {visible.map((row) => (
              <div
                key={row._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl"
                style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-semibold"
                      style={{ background: t.pillBg, color: t.pillText }}
                    >
                      {row.channel}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-semibold"
                      style={{
                        background: row.status === "Open" ? "rgba(34,197,94,0.15)" : "rgba(148,163,184,0.2)",
                        color: row.status === "Open" ? "#22C55E" : t.textMuted,
                      }}
                    >
                      {row.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold truncate" style={{ color: t.text }}>
                    {row.subject}
                  </p>
                  <p className="text-xs" style={{ color: t.textMuted }}>
                    Started by {row.from}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStatus(row)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                  style={{
                    background: row.status === "Open" ? "rgba(239,68,68,0.14)" : "rgba(34,197,94,0.14)",
                    color: row.status === "Open" ? "#EF4444" : "#22C55E",
                  }}
                >
                  {row.status === "Open" ? "Close Thread" : "Reopen Thread"}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
