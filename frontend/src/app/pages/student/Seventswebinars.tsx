import { useState } from "react";
import { CalendarDays, Video, MapPin } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface EventItem { _id: string; name: string; type: string; date: string; mode: "Online" | "On-Campus"; registered: number; }

export function SEventsWebinars() {
  const { t } = useTheme();
  const { data: events, loading } = useLiveCollection<EventItem>("/api/events", "events:changed");
  const [registered, setRegistered] = useState<Set<string>>(new Set());

  function handleRegister(id: string) {
    setRegistered(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>EVENTS & WEBINARS</h2>
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : events.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No upcoming events yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {events.map((e) => (
            <Card key={e._id} className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: GOLD, background: `${GOLD}18` }}>{e.type}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1" style={{ color: NAVY, background: "#EFF6FF" }}>
                  {e.mode === "Online" ? <Video size={10} /> : <MapPin size={10} />} {e.mode}
                </span>
              </div>
              <div className="font-semibold text-[14px] mb-1" style={{ color: t.textPrimary }}>{e.name}</div>
              <div className="flex items-center gap-1 text-[11px] mb-3" style={{ color: t.textMuted }}><CalendarDays size={11} /> {e.date}</div>
              <ActionBtn gold={!registered.has(e._id)} small onClick={() => handleRegister(e._id)}>
                {registered.has(e._id) ? "Registered" : "Register"}
              </ActionBtn>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}