import { useEffect, useState } from "react";
import { MonitorCog, Edit3, Globe, Palette } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api } from "../../lib/api";

interface Setting { key: string; value: unknown; category: string; }

const DOMAIN_KEYS = ["Primary Domain", "Student Portal URL", "Faculty Portal URL", "Brand Logo", "Theme Accent Color"];
const TOGGLE_KEYS = ["Student Portal — Public Registration", "Faculty Portal — Self Content Upload", "AI Learning Assistant (Beta)", "Maintenance Mode"];
const ROLE_KEYS = [["Admin", "Full access"], ["Faculty", "Course, content & grading access"], ["Student", "Learning & assessment access"]];

export function APortalManagement() {
  const { t } = useTheme();
  const notify = useToast();
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);

  function load() {
    api.get<Setting[]>("/api/portal-settings").then(res => {
      const map: Record<string, unknown> = {};
      res.data.forEach(s => { map[s.key] = s.value; });
      setSettings(map);
    }).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function updateDomain(key: string) {
    const current = (settings[key] as string) || "";
    const value = window.prompt(`New value for "${key}"?`, current);
    if (value === null) return;
    await api.put(`/api/portal-settings/${encodeURIComponent(key)}`, { value, category: "domain" });
    notify(`${key} updated.`);
    load();
  }

  async function flipToggle(key: string) {
    const current = Boolean(settings[key]);
    await api.put(`/api/portal-settings/${encodeURIComponent(key)}`, { value: !current, category: "toggle" });
    load();
  }

  if (loading) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Loading…</div>;

  return (
    <div className="space-y-3">
      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>PORTAL MANAGEMENT</h2>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}><Globe size={12} /> Domains & Branding</div>
        {DOMAIN_KEYS.map((l) => (
          <div key={l} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <span className="text-[12px]" style={{ color: t.textSecondary }}>{l}</span>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{(settings[l] as string) || "Not set"}</span>
              <ActionBtn small onClick={() => updateDomain(l)}><Edit3 size={10} /></ActionBtn>
            </div>
          </div>
        ))}
      </Card>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}><MonitorCog size={12} /> Portal Feature Toggles</div>
        {TOGGLE_KEYS.map((label) => {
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

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}><Palette size={12} /> Role & Access Templates</div>
        {ROLE_KEYS.map(([role, desc]) => (
          <div key={role} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <div>
              <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{role}</div>
              <div className="text-[10px]" style={{ color: t.textMuted }}>{desc}</div>
            </div>
            <ActionBtn small>Manage Permissions</ActionBtn>
          </div>
        ))}
      </Card>
    </div>
  );
}