import { Play, Wifi } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Session { _id: string; subject: string; batch: string; faculty: string; time: string; status: "Scheduled" | "Live" | "Ended"; attendees: number; }

export function SLiveClasses() {
  const { t } = useTheme();
  const { data: sessions, loading } = useLiveCollection<Session>("/api/live-sessions", "live-sessions:changed");

  const live = sessions.find(s => s.status === "Live");
  const rest = sessions.filter(s => s._id !== live?._id);

  return (
    <div className="space-y-3">
      {live && (
        <div className="rounded-sm p-4 flex items-center justify-between" style={{ background: `linear-gradient(90deg, ${NAVY} 0%, #1e3a6e 100%)` }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded" style={{ background: LIVE_RED, color: "white" }}><Wifi size={9} /> LIVE NOW</span>
            </div>
            <div className="font-black text-white text-xl" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{live.subject}</div>
            <div className="text-white/60 text-xs mt-0.5">{live.faculty} · {live.time} · {live.attendees} students joined</div>
          </div>
          <ActionBtn gold onClick={() => window.open("https://meet.google.com/new", "_blank")}><Play size={14} fill={NAVY} /> Join Now</ActionBtn>
        </div>
      )}
      <Card>
        <SectionHead title="Today's & Upcoming Classes" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : sessions.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No classes scheduled yet.</div>
        ) : (
          <div>
            {rest.map((cls) => (
              <div key={cls._id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cls.status === "Live" ? LIVE_RED : cls.status === "Scheduled" ? GOLD : t.border }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded" style={{ color: "#1D4ED8", background: "#EFF6FF" }}>{cls.subject}</span>
                    <span className="text-[10px]" style={{ color: t.textMuted }}>{cls.time}</span>
                  </div>
                  <div className="text-[12px] font-semibold leading-snug mt-0.5" style={{ color: t.textPrimary }}>{cls.batch}</div>
                  <div className="text-[10px]" style={{ color: t.textMuted }}>{cls.faculty}</div>
                </div>
                {cls.status === "Scheduled" && <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: `${GOLD}18`, color: "#92400E" }}>Soon</span>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}