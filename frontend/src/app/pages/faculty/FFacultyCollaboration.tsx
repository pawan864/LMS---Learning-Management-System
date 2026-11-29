import { useState } from "react";
import { Users, Mail, Send, Check } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface FacultyMember {
  _id: string;
  name: string;
  uid: string;
  subject: string;
  batches: string;
  status: string;
}

interface MessageRow {
  _id: string;
  toEmail: string;
  subject: string;
  from: string;
  unread: boolean;
}

export function FFacultyCollaboration() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: facultyList, loading: loadingFaculty } = useLiveCollection<FacultyMember>("/api/faculty", "faculty:changed");
  const { data: messages, loading: loadingMsgs, reload: reloadMsgs } = useLiveCollection<MessageRow>(
    "/api/messages",
    "messages:changed"
  );

  const [toEmail, setToEmail] = useState("admin@gcw.in");
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);

  async function sendPeerNote(e: React.FormEvent) {
    e.preventDefault();
    if (!toEmail.trim() || !subject.trim()) {
      notify("Recipient email and message subject are required.");
      return;
    }
    setSending(true);
    try {
      await api.post("/api/messages", {
        toEmail: toEmail.trim().toLowerCase(),
        subject: subject.trim(),
        from: user?.name ?? "Faculty",
        unread: true,
      });
      setSubject("");
      notify(`Note sent to ${toEmail.trim()}.`);
      reloadMsgs();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to send faculty note."));
    } finally {
      setSending(false);
    }
  }

  async function markRead(id: string) {
    try {
      await api.put(`/api/messages/${id}/read`, {});
      reloadMsgs();
    } catch (err) {
      notify(getErrorMessage(err, "Could not update message."));
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Users} label="Faculty Peers" value={String(facultyList.length)} delta="Active educators" />
        <StatCard icon={Mail} label="Shared Notes" value={String(messages.length)} delta="Inbox & dispatched" />
        <StatCard
          icon={Check}
          label="Unread Notes"
          value={String(messages.filter((m) => m.unread).length)}
          delta="Pending read"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <SectionHead title="Faculty Directory" sub="Select a colleague or academic coordinator to message" />
          {loadingFaculty ? (
            <p className="text-xs py-4" style={{ color: t.textMuted }}>
              Loading faculty directory...
            </p>
          ) : facultyList.length === 0 ? (
            <p className="text-xs py-4" style={{ color: t.textMuted }}>
              No faculty profiles found.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {facultyList.map((f) => (
                <div
                  key={f._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl"
                  style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: t.text }}>
                      {f.name} <span className="text-[11px] font-mono opacity-75">({f.uid})</span>
                    </div>
                    <div className="text-xs truncate" style={{ color: t.textMuted }}>
                      {f.subject} • {f.batches}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const guess = `${f.name.split(" ")[0].toLowerCase().replace(/[^a-z0-9]/g, "")}@gcw.in`;
                      setToEmail(guess);
                      setSubject((prev) => prev || `[Syllabus Sync - ${f.subject}] `);
                      notify(`Recipient set for ${f.name} (verify email before sending).`);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                    style={{ background: t.pillBg, color: t.pillText }}
                  >
                    Message
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <SectionHead title="Send Peer Note" sub="Coordinate paper moderation, batch handoffs, and syllabus sync" />
          <form onSubmit={sendPeerNote} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                Colleague / Coordinator Email
              </label>
              <input
                type="email"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                placeholder="faculty@gcw.in or admin@gcw.in"
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
                Message / Collaboration Note
              </label>
              <textarea
                rows={4}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Share test blueprint review notes, lab schedules, or substitute lecture request..."
                className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{ background: GOLD, color: NAVY }}
            >
              <Send className="w-3.5 h-3.5" />
              {sending ? "Sending..." : "Send Note"}
            </button>
          </form>
        </Card>
      </div>

      <Card className="p-5">
        <SectionHead title="Faculty Collaboration Thread" sub="Messages received and sent by your account" />
        {loadingMsgs ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            Loading messages...
          </p>
        ) : messages.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No collaboration messages yet.
          </p>
        ) : (
          <div className="space-y-2">
            {messages.map((m) => (
              <div
                key={m._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl"
                style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium" style={{ color: t.text }}>
                    {m.subject}
                  </div>
                  <div className="text-xs" style={{ color: t.textMuted }}>
                    From: {m.from} → To: {m.toEmail}
                  </div>
                </div>
                {m.unread ? (
                  <button
                    type="button"
                    onClick={() => markRead(m._id)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                    style={{ background: GOLD, color: NAVY }}
                  >
                    Mark Read
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-green-500 shrink-0">Read</span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
