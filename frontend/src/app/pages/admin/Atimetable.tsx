import { CalendarClock, Plus } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface ClassSlot { _id: string; batch: string; subject: string; faculty: string; day: string; time: string; room: string; }

export function ATimetable() {
  const { t } = useTheme();
  const { data: classes, loading, reload } = useLiveCollection<ClassSlot>("/api/timetable", "timetable:changed");

  async function addSlot() {
    const batch = window.prompt("Batch?");
    if (!batch) return;
    const subject = window.prompt("Subject?") || "";
    const faculty = window.prompt("Faculty?") || "";
    const day = window.prompt(`Day (${DAYS.join("/")})?`, "Mon") || "Mon";
    const time = window.prompt("Time (e.g. 9:00 – 10:30 AM)?") || "";
    const room = window.prompt("Room (e.g. Room 4 or Online)?") || "";
    try {
      await api.post("/api/timetable", { batch, subject, faculty, day, time, room });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to add class slot.")); }
  }

  async function cancelSlot(id: string) {
    if (!window.confirm("Cancel this class slot?")) return;
    try { await api.delete(`/api/timetable/${id}`); reload(); }
    catch (err) { alert(getErrorMessage(err, "Failed to cancel.")); }
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>CLASS TIMETABLE</h2>
        <ActionBtn gold small onClick={addSlot}><Plus size={11} /> Add Class Slot</ActionBtn>
      </div>

      <Card className="p-3">
        <div className="flex gap-2 flex-wrap">
          {DAYS.map(d => (
            <span key={d} className="text-[11px] font-bold px-3 py-1.5 rounded-sm" style={{ background: t.bgInput, border: `1px solid ${t.border}`, color: t.textSecondary }}>{d}</span>
          ))}
        </div>
      </Card>

      <Card>
        <SectionHead title="This Week's Schedule" action={<ActionBtn small><CalendarClock size={11} /> Sync to Calendar</ActionBtn>} />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : classes.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No class slots scheduled yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Day", "Time", "Batch", "Subject", "Faculty", "Room", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {classes.map((c) => (
                  <tr key={c._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{c.day}</span></td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{c.time}</td>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{c.batch}</td>
                    <td className="px-4 py-2.5" style={{ color: GOLD }}>{c.subject}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{c.faculty}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{c.room}</td>
                    <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>Edit</ActionBtn><ActionBtn small onClick={() => cancelSlot(c._id)}>Cancel</ActionBtn></div></td>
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