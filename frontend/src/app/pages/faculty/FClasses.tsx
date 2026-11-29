import { useState, useEffect } from "react";
import { Card } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { api } from "../../lib/api";

export function FClasses() {
  const { t } = useTheme();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const [schedule, setSchedule] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/live-sessions")
      .then(res => {
        // Group by day of week
        const grouped: Record<string, any[]> = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [] };
        res.data.forEach((session: any) => {
          if (!session.date) return;
          const dayIndex = new Date(session.date).getDay(); // 0 is Sun, 1 is Mon
          const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          const dayStr = dayNames[dayIndex];
          if (grouped[dayStr]) {
            grouped[dayStr].push({
              topic: session.subject,
              time: session.time || new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              batch: session.batch || "All Batches"
            });
          }
        });
        setSchedule(grouped);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-3">
      {loading ? (
        <div className="p-8 text-center text-sm" style={{ color: t.textMuted }}>Loading schedule...</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {days.map(d => (
            <Card key={d}>
              <div className="text-center py-2 border-b font-bold text-[12px]" style={{ borderColor: t.divider, color: t.textPrimary }}>{d}</div>
              <div className="p-2 space-y-1.5 min-h-[80px]">
                {(schedule[d] || []).length === 0 ? (
                  <div className="text-center text-[10px] py-4" style={{ color: t.textMuted }}>No Classes</div>
                ) : (
                  (schedule[d] || []).map((cls, i) => (
                    <div key={i} className="rounded px-2 py-1.5" style={{ background: `${NAVY}12`, border: `1px solid ${NAVY}20` }}>
                      <div className="text-[10px] font-bold" style={{ color: NAVY }}>{cls.time}</div>
                      <div className="text-[10px] leading-tight" style={{ color: t.textSecondary }}>{cls.topic}</div>
                      <div className="text-[9px] mt-0.5" style={{ color: GOLD }}>{cls.batch}</div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
