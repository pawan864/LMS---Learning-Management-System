import { useState } from "react";
import { Mail, Send, Check } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface MessageItem {
  _id: string;
  toEmail: string;
  from: string;
  subject: string;
  unread: boolean;
  createdAt: string;
}

export function SMessages() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: messages, loading, reload } = useLiveCollection<MessageItem>("/api/messages", "messages:changed");
  const [toEmail, setToEmail] = useState("faculty@gcw.in");
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!toEmail.trim() || !subject.trim()) { notify("Recipient email and message are required."); return; }
    setSending(true);
    try {
      await api.post("/api/messages", {
        toEmail: toEmail.trim(),
        from: user?.email ?? user?.name ?? "Student",
        subject: subject.trim(),
        unread: true,
      });
      setSubject("");
      notify("Message sent.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Could not send message."));
    } finally {
      setSending(false);
    }
  }

  async function markRead(id: string) {
    try {
      await api.put(`/api/messages/${id}/read`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update message."));
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Compose Message" />
        <form onSubmit={sendMessage} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
          <input
            type="email"
            value={toEmail}
            onChange={(e) => setToEmail(e.target.value)}
            placeholder="Recipient email (e.g. faculty@gcw.in)"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Write your message or subject..."
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={sending}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Send size={13} /> {sending ? "Sending..." : "Send Message"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Inbox & Sent (${messages.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No messages yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {messages.map((m) => (
              <div key={m._id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Mail size={15} color={m.unread ? GOLD : t.textMuted} className="mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{m.subject}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>
                      From: {m.from} → To: {m.toEmail} · {new Date(m.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                {m.unread && m.toEmail === user?.email ? (
                  <button
                    type="button"
                    onClick={() => void markRead(m._id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer"
                    style={{ background: `${GOLD}22`, color: GOLD }}
                  >
                    <Check size={11} /> Mark Read
                  </button>
                ) : (
                  <span className="text-[10px] font-semibold" style={{ color: t.textMuted }}>
                    {m.unread ? "Unread" : "Read"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
