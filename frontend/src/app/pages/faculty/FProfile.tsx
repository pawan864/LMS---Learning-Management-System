import { useState } from "react";
import { KeyRound, Eye, EyeOff } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";

export function FProfile() {
  const { t } = useTheme();
  const { user, login } = useAuth();
  const notify = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwds, setShowPwds] = useState(false);
  const [saving, setSaving] = useState(false);

  const batchesText =
    user?.assignedBatches && user.assignedBatches.length > 0
      ? user.assignedBatches.join(", ")
      : "Assigned by Admin";

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      notify("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      notify("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      notify("New password and confirmation do not match.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/auth/change-password", { currentPassword, newPassword });
      if (user) {
        login({ ...user, mustChangePassword: false });
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("Your password has been changed successfully.");
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update password."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="w-16 h-16 rounded flex items-center justify-center font-black text-2xl text-white shrink-0"
            style={{ background: NAVY, fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            {user?.name?.[0] || "?"}
          </div>
          <div>
            <div
              className="font-black text-2xl"
              style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              {user?.name}
            </div>
            <div className="font-medium text-sm" style={{ color: GOLD }}>
              {user?.subject && user.subject !== "Unassigned" ? `${user.subject} Faculty` : "Faculty Member"}
            </div>
            <div className="text-xs mt-0.5" style={{ color: t.textMuted }}>
              ID: {user?.uid} · {user?.email}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>
            Faculty Details
          </div>
          {[
            ["Subject", user?.subject || "Unassigned"],
            ["Qualification", user?.qualification || "—"],
            ["Experience", user?.experience || "—"],
            ["Assigned Batches", batchesText],
            ["Portal Role", "Faculty"],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between gap-3 py-2 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px] shrink-0" style={{ color: t.textMuted }}>
                {l}
              </span>
              <span className="text-[12px] font-medium text-right" style={{ color: t.textPrimary }}>
                {v}
              </span>
            </div>
          ))}
        </Card>

        <Card className="p-4">
          <SectionHead
            title="Change Login Password"
            action={
              <button
                type="button"
                onClick={() => setShowPwds((s) => !s)}
                className="text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                style={{ color: t.textMuted }}
              >
                {showPwds ? <EyeOff size={13} /> : <Eye size={13} />}
                {showPwds ? "Hide" : "Show"}
              </button>
            }
          />
          {user?.mustChangePassword && (
            <div
              className="mt-2 px-3 py-2 rounded text-[11px] font-medium"
              style={{ background: `${GOLD}18`, color: t.textPrimary, border: `1px solid ${GOLD}` }}
            >
              Your initial password was set by Admin. Set a personal password below for security.
            </div>
          )}
          <form onSubmit={handleChangePassword} className="space-y-3 mt-3">
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>
                Current Password
              </label>
              <input
                type={showPwds ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter password set by Admin / current password"
                className="w-full px-3 py-2 rounded-sm text-xs outline-none"
                style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>
                New Password (min 6 chars)
              </label>
              <input
                type={showPwds ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Choose your own password"
                className="w-full px-3 py-2 rounded-sm text-xs outline-none"
                style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>
                Confirm New Password
              </label>
              <input
                type={showPwds ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3 py-2 rounded-sm text-xs outline-none"
                style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{ background: GOLD, color: NAVY }}
            >
              {saving ? (
                "Updating Password..."
              ) : (
                <>
                  <KeyRound size={13} /> Update My Password
                </>
              )}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
