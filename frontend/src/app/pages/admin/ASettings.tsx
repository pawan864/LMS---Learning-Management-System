import { useEffect, useState } from "react";
import { Edit3 } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api } from "../../lib/api";

interface Setting { key: string; value: unknown; category: string; }

const PLATFORM_KEYS = ["Platform Name", "Academic Year", "Default Timezone", "Razorpay Key", "SMTP Email"];
const NOTIF_KEYS = ["Email alerts for fee due", "WhatsApp reminders for tests", "SMS for exam dates", "Push notifications (mobile app)"];

export function ASettings() {
  const { t } = useTheme();
  const notify = useToast();
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);

  function load() {
    api.get<Setting[]>("/api/app-settings").then(res => {
      const map: Record<string, unknown> = {};
      res.data.forEach(s => { map[s.key] = s.value; });
      setSettings(map);
    }).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function updatePlatform(key: string) {
    const current = (settings[key] as string) || "";
    const value = window.prompt(`New value for "${key}"?`, current);
    if (value === null) return;
    await api.put(`/api/app-settings/${encodeURIComponent(key)}`, { value, category: "platform" });
    notify(`${key} updated.`);
    load();
  }

  async function flipToggle(key: string) {
    const current = Boolean(settings[key]);
    await api.put(`/api/app-settings/${encodeURIComponent(key)}`, { value: !current, category: "notification" });
    load();
  }

  if (loading) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Loading…</div>;

  return (
    <div className="space-y-3">
      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Platform Settings</div>
        {PLATFORM_KEYS.map((l) => (
          <div key={l} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <span className="text-[12px]" style={{ color: t.textSecondary }}>{l}</span>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{(settings[l] as string) || "Not set"}</span>
              <ActionBtn small onClick={() => updatePlatform(l)}><Edit3 size={10} /></ActionBtn>
            </div>
          </div>
        ))}
      </Card>
      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Notification Settings</div>
        {NOTIF_KEYS.map((label) => {
          const on = Boolean(settings[label]);
          return (
            <div key={label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textSecondary }}>{label}</span>
              <button type="button" role="switch" aria-checked={on} onClick={() => flipToggle(label)}
                className="w-10 h-5 rounded-full flex items-center px-0.5 cursor-pointer transition-colors"
                style={{ background: on ? GOLD : t.border }}>
                <div className="w-4 h-4 rounded-full bg-white transition-all" style={{ marginLeft: on ? "auto" : 0 }} />
              </button>
            </div>
          );
        })}
      </Card>
    </div>
  );
}