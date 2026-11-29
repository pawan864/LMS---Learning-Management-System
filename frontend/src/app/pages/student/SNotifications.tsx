import { useState } from "react";
import { Bell, Megaphone, Check } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface AnnouncementItem {
  _id: string;
  title: string;
  body?: string;
  target?: string;
  createdAt: string;
}

interface MessageItem {
  _id: string;
  toEmail: string;
  from: string;
  subject: string;
  unread: boolean;
  createdAt: string;
}

export function SNotifications() {
  const { t } = useTheme();
  const { user } = useAuth();
  const { data: announcements } = useLiveCollection<AnnouncementItem>("/api/announcements", "announcements:changed");
  const { data: messages, reload } = useLiveCollection<MessageItem>("/api/messages", "messages:changed");
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const directAlerts = messages.filter((m) => m.toEmail === user?.email);
  const shownAlerts = filter === "unread" ? directAlerts.filter((m) => m.unread) : directAlerts;

  async function markRead(id: string) {
    await api.put(`/api/messages/${id}/read`).catch(() => {});
    reload();
  }

  return (
    <div className="space-y-4">
      <Card>
        <SectionHead
          title="Portal Alerts & Direct Notifications"
          action={
            <div className="flex gap-1.5">
              {(["all", "unread"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className="px-2.5 py-1 rounded text-[10.5px] font-bold uppercase cursor-pointer"
                  style={{
                    background: filter === f ? GOLD : t.bgInput,
                    color: filter === f ? NAVY : t.textMuted,
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          }
        />
        <div className="divide-y" style={{ borderColor: t.divider }}>
          {shownAlerts.length === 0 ? (
            <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No {filter === "unread" ? "unread " : ""}notifications.</div>
          ) : shownAlerts.map((n) => (
            <div key={n._id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Bell size={15} color={n.unread ? GOLD : t.textMuted} className="mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{n.subject}</div>
                  <div className="text-[11px]" style={{ color: t.textMuted }}>From {n.from} · {new Date(n.createdAt).toLocaleString()}</div>
                </div>
              </div>
              {n.unread && (
                <button
                  type="button"
                  onClick={() => void markRead(n._id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer"
                  style={{ background: `${GOLD}22`, color: GOLD }}
                >
                  <Check size={11} /> Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionHead title="Institute Announcements" />
        <div className="divide-y" style={{ borderColor: t.divider }}>
          {announcements.length === 0 ? (
            <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No announcements posted yet.</div>
          ) : announcements.map((a) => (
            <div key={a._id} className="px-4 py-3 flex items-start gap-2.5">
              <Megaphone size={15} color={GOLD} className="mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{a.title}</div>
                {a.body && <div className="text-[11.5px] mt-0.5" style={{ color: t.textSecondary }}>{a.body}</div>}
                <div className="text-[10.5px] mt-0.5" style={{ color: t.textMuted }}>
                  {a.target || "All Batches"} · {new Date(a.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
