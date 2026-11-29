import { Card } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";

export function FProfile() {
  const { t } = useTheme();
  const { user } = useAuth();
  return (
    <div className="space-y-3">
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded flex items-center justify-center font-black text-2xl text-white shrink-0" style={{ background: NAVY, fontFamily: "'Barlow Condensed', sans-serif" }}>{user?.name?.[0] || "?"}</div>
          <div>
            <div className="font-black text-2xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>{user?.name}</div>
            <div className="font-medium text-sm" style={{ color: GOLD }}>Senior Faculty</div>
            <div className="text-xs mt-0.5" style={{ color: t.textMuted }}>ID: {user?.uid} · {user?.email}</div>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Faculty Details</div>
          {[["Subject", "Physics"], ["Qualification", "Ph.D — IIT Delhi"], ["Experience", "14 years"], ["Students Taught", "8,200+"], ["Speciality", "Mechanics · Electrodynamics"]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textMuted }}>{l}</span>
              <span className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{v}</span>
            </div>
          ))}
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Teaching Stats</div>
          {[["Active Batches", "3 Batches"], ["Students This Year", "180"], ["Classes This Month", "24"], ["Avg Rating", "4.8 / 5.0"], ["Doubts Resolved", "1,240+"]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textMuted }}>{l}</span>
              <span className="text-[12px] font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{v}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
