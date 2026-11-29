import { useState } from "react";
import { Calendar, Globe, MapPin, Plus, Users } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface EventRow {
  _id: string;
  name: string;
  type: string;
  date: string;
  mode: "Online" | "On-Campus";
  registered: number;
}

export function FEventsWebinars() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: events, loading, reload } = useLiveCollection<EventRow>("/api/events", "events:changed");

  const [name, setName] = useState("");
  const [type, setType] = useState("Strategy Webinar");
  const [date, setDate] = useState(() => new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10));
  const [mode, setMode] = useState<"Online" | "On-Campus">("Online");
  const [saving, setSaving] = useState(false);

  const totalRegistered = events.reduce((s, e) => s + (e.registered || 0), 0);

  async function scheduleEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      notify("Event title is required.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/events", {
        name: name.trim(),
        type,
        date,
        mode,
        registered: 0,
      });
      setName("");
      notify("Webinar / event scheduled.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to schedule event."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Calendar} label="Scheduled Events" value={String(events.length)} delta="Workshops & webinars" />
        <StatCard icon={Users} label="Total Registrations" value={String(totalRegistered)} delta="Across all sessions" />
        <StatCard
          icon={Globe}
          label="Online Webinars"
          value={String(events.filter((e) => e.mode === "Online").length)}
          delta="Live stream enabled"
        />
      </div>

      <Card className="p-5">
        <SectionHead title="Schedule Faculty Webinar or Seminar" sub="Create academic workshops visible in student portals" />
        <form onSubmit={scheduleEvent} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Event Title
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. JEE Main Final 30-Day Strategy"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Category
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            >
              <option value="Strategy Webinar">Strategy Webinar</option>
              <option value="Doubt Marathon">Doubt Marathon</option>
              <option value="Parent Orientation">Parent Orientation</option>
              <option value="Guest Lecture">Guest Lecture</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Date & Mode
            </label>
            <div className="flex gap-1.5">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2 py-2 rounded-lg text-xs outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              />
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as "Online" | "On-Campus")}
                className="px-2 py-2 rounded-lg text-xs outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              >
                <option value="Online">Online</option>
                <option value="On-Campus">On-Campus</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Create Event"}
          </button>
        </form>
      </Card>

      <Card className="p-5">
        <SectionHead title="Upcoming Events & Webinars" sub="Track registration numbers for scheduled sessions" />
        {loading ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            Loading events...
          </p>
        ) : events.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No events scheduled yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {events.map((ev) => (
              <div
                key={ev._id}
                className="p-4 rounded-xl flex items-start justify-between gap-3"
                style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
              >
                <div>
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold mb-1.5"
                    style={{ background: t.pillBg, color: t.pillText }}
                  >
                    {ev.type}
                  </span>
                  <h4 className="text-sm font-semibold" style={{ color: t.text }}>
                    {ev.name}
                  </h4>
                  <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: t.textMuted }}>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {ev.date}
                    </span>
                    <span className="flex items-center gap-1">
                      {ev.mode === "Online" ? <Globe className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                      {ev.mode}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold" style={{ color: GOLD }}>
                    {ev.registered}
                  </div>
                  <div className="text-[10px]" style={{ color: t.textMuted }}>
                    Registered
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
