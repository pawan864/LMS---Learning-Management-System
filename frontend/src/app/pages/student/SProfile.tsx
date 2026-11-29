import { Edit3 } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";

export function SProfile() {
  const { t } = useTheme();
  const { user } = useAuth();
  const initials = user?.name.split(" ").map(w => w[0]).slice(0, 2).join("") ?? "?";

  return (
    <div className="space-y-3">
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl text-white shrink-0" style={{ background: NAVY, fontFamily: "'Barlow Condensed', sans-serif" }}>{initials}</div>
          <div className="flex-1">
            <div className="font-black text-2xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>{user?.name}</div>
            <div className="text-sm font-medium" style={{ color: "#92400E" }}>{user?.batch || "Batch not assigned yet"}</div>
            <div className="text-xs mt-0.5" style={{ color: t.textMuted }}>UID: {user?.uid} · {user?.email}</div>
            <ActionBtn small gold><Edit3 size={11} /> Edit Profile</ActionBtn>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Personal Information</div>
          {[["Full Name", user?.name ?? ""], ["Email", user?.email ?? ""]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textMuted }}>{l}</span>
              <span className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{v}</span>
            </div>
          ))}
          <div className="text-[10.5px] mt-2" style={{ color: t.textMuted }}>Additional fields (WhatsApp, DOB, City) aren't collected at registration yet — happy to add them to the sign-up form and this profile if you want.</div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Academic Information</div>
          {[["Student UID", user?.uid ?? ""], ["Batch", user?.batch ?? "Not assigned"]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textMuted }}>{l}</span>
              <span className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{v}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}