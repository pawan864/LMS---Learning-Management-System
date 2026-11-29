import { CalendarDays, Plus, Users, Video, MapPin } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface EventItem { _id: string; name: string; type: string; date: string; mode: "Online" | "On-Campus"; registered: number; }

export function AEventManagement() {
  const { t } = useTheme();
  const { data: events, loading, reload } = useLiveCollection<EventItem>("/api/events", "events:changed");

  async function createEvent() {
    const name = window.prompt("Event name?");
    if (!name) return;
    const type = window.prompt("Type (Webinar / Workshop / Ceremony / Meet)?") || "";
    const date = window.prompt("Date (e.g. 16 Jul 2026)?") || "";
    const mode = (window.prompt("Mode (Online / On-Campus)?", "Online") || "Online") as EventItem["mode"];
    try {
      await api.post("/api/events", { name, type, date, mode, registered: 0 });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to create event.")); }
  }

  const onlineCount = events.filter(e => e.mode === "Online").length;
  const campusCount = events.filter(e => e.mode === "On-Campus").length;
  const totalReg = events.reduce((s, e) => s + e.registered, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={CalendarDays} label="Upcoming Events" value={String(events.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Users} label="Total Registrations" value={String(totalReg)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={Video} label="Online Events" value={String(onlineCount)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={MapPin} label="On-Campus Events" value={String(campusCount)} color="#15803D" bg="#F0FDF4" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>EVENT MANAGEMENT</h2>
        <ActionBtn gold small onClick={createEvent}><Plus size={11} /> Create Event</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Upcoming Events" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : events.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No events scheduled yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Event", "Type", "Date", "Mode", "Registered", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{e.name}</td>
                    <td className="px-4 py-2.5" style={{ color: GOLD }}>{e.type}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{e.date}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{e.mode}</span></td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{e.registered}</td>
                    <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>View</ActionBtn><ActionBtn small>Edit</ActionBtn></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}