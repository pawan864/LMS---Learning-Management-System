import { useCallback, useEffect, useState } from "react";
import { KeyRound, Eye, EyeOff, Edit3, Save, X, RefreshCw } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useSocket } from "../../lib/socket";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";

interface FacultyProfileData {
  _id: string;
  name: string;
  uid: string;
  email: string;
  contact: string;
  subject: string;
  assignedBatches: string[];
  batches: number;
  qualification: string;
  experience: string;
  status: string;
  mustChangePassword?: boolean;
}

interface TeachingStatsData {
  activeBatches: number;
  studentsReached: number;
  classesCount: number;
  liveNowCount: number;
  assignmentsCount: number;
  doubtsResolved: number;
  doubtsOpen: number;
  uploadsCount: number;
}

export function FProfile() {
  const { t } = useTheme();
  const { user, login } = useAuth();
  const { socket } = useSocket();
  const notify = useToast();

  const [profile, setProfile] = useState<FacultyProfileData | null>(null);
  const [stats, setStats] = useState<TeachingStatsData>({
    activeBatches: 0,
    studentsReached: 0,
    classesCount: 0,
    liveNowCount: 0,
    assignmentsCount: 0,
    doubtsResolved: 0,
    doubtsOpen: 0,
    uploadsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    subject: "",
    qualification: "",
    experience: "",
    contact: "",
    assignedBatchesText: "",
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwds, setShowPwds] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const loadLiveProfile = useCallback(async () => {
    try {
      const res = await api.get<{ profile: FacultyProfileData; stats: TeachingStatsData }>(
        "/api/faculty/me/profile"
      );
      setProfile(res.data.profile);
      setStats(res.data.stats);
      if (!editing) {
        setEditForm({
          name: res.data.profile.name || "",
          subject: res.data.profile.subject || "",
          qualification: res.data.profile.qualification || "",
          experience: res.data.profile.experience || "",
          contact: res.data.profile.contact || "",
          assignedBatchesText: (res.data.profile.assignedBatches || []).join(", "),
        });
      }
    } catch (err) {
      notify(getErrorMessage(err, "Failed to load live faculty profile."));
    } finally {
      setLoading(false);
    }
  }, [editing, notify]);

  useEffect(() => {
    loadLiveProfile();
  }, [loadLiveProfile]);

  useEffect(() => {
    if (!socket) return;
    const events = [
      "faculty:changed",
      "students:changed",
      "live-sessions:changed",
      "assignments:changed",
      "doubts:changed",
      "content:changed",
      "batches:changed",
    ];
    const onChange = () => loadLiveProfile();
    events.forEach((ev) => socket.on(ev, onChange));
    return () => {
      events.forEach((ev) => socket.off(ev, onChange));
    };
  }, [socket, loadLiveProfile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!editForm.name.trim()) {
      notify("Name is required.");
      return;
    }
    setSavingProfile(true);
    try {
      const assignedBatches = editForm.assignedBatchesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.put<{ profile: FacultyProfileData }>("/api/faculty/me/profile", {
        name: editForm.name.trim(),
        subject: editForm.subject.trim() || "Unassigned",
        qualification: editForm.qualification.trim(),
        experience: editForm.experience.trim(),
        contact: editForm.contact.trim(),
        assignedBatches,
      });
      const updated = res.data.profile;
      setProfile(updated);
      if (user) {
        login({
          ...user,
          name: updated.name,
          subject: updated.subject,
          qualification: updated.qualification,
          experience: updated.experience,
          assignedBatches: updated.assignedBatches,
        });
      }
      setEditing(false);
      notify("Profile details updated.");
      loadLiveProfile();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to save profile details."));
    } finally {
      setSavingProfile(false);
    }
  }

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
    setSavingPwd(true);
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
      setSavingPwd(false);
    }
  }

  const displayName = profile?.name || user?.name || "Faculty";
  const displaySubject = profile?.subject || user?.subject || "Unassigned";
  const displayUid = profile?.uid || user?.uid || "—";
  const displayEmail = profile?.email || user?.email || "—";
  const displayQualification = profile?.qualification || user?.qualification || "Not set";
  const displayExperience = profile?.experience || user?.experience || "Not set";
  const displayContact = profile?.contact || "Not set";
  const displayBatches =
    profile?.assignedBatches && profile.assignedBatches.length > 0
      ? profile.assignedBatches.join(", ")
      : user?.assignedBatches && user.assignedBatches.length > 0
      ? user.assignedBatches.join(", ")
      : "Unassigned";

  const inputStyle = {
    background: t.bgInput,
    border: `1px solid ${t.borderStrong}`,
    color: t.textPrimary,
    outline: "none",
    width: "100%",
    padding: "7px 10px",
    fontSize: 12,
    borderRadius: 4,
  };

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded flex items-center justify-center font-black text-2xl text-white shrink-0"
              style={{ background: NAVY, fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              {displayName[0] || "?"}
            </div>
            <div>
              <div
                className="font-black text-2xl"
                style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                {displayName}
              </div>
              <div className="font-medium text-sm" style={{ color: GOLD }}>
                {displaySubject !== "Unassigned" ? `${displaySubject} Faculty` : "Faculty Member"}
              </div>
              <div className="text-xs mt-0.5" style={{ color: t.textMuted }}>
                ID: {displayUid} · {displayEmail}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadLiveProfile}
              className="px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ background: t.bgInput, color: t.textSecondary, border: `1px solid ${t.border}` }}
              title="Refresh live data"
            >
              <RefreshCw size={12} /> Sync
            </button>
            <button
              type="button"
              onClick={() => {
                if (!editing && profile) {
                  setEditForm({
                    name: profile.name || "",
                    subject: profile.subject || "",
                    qualification: profile.qualification || "",
                    experience: profile.experience || "",
                    contact: profile.contact || "",
                    assignedBatchesText: (profile.assignedBatches || []).join(", "),
                  });
                }
                setEditing((v) => !v);
              }}
              className="px-3.5 py-1.5 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                background: editing ? t.bgInput : GOLD,
                color: editing ? t.textPrimary : NAVY,
                border: editing ? `1px solid ${t.borderStrong}` : "none",
              }}
            >
              {editing ? (
                <>
                  <X size={13} /> Cancel Edit
                </>
              ) : (
                <>
                  <Edit3 size={13} /> Edit Profile
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* LIVE FACULTY DETAILS CARD (VIEW OR EDIT) */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: t.textMuted }}>
              Faculty Details (Live)
            </div>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-[11px] font-bold flex items-center gap-1 cursor-pointer hover:underline"
                style={{ color: GOLD }}
              >
                <Edit3 size={11} /> Edit
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSaveProfile} className="space-y-2.5">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Full Name
                </label>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Subject
                  </label>
                  <input
                    value={editForm.subject}
                    onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                    placeholder="e.g. Physics"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Contact Phone
                  </label>
                  <input
                    value={editForm.contact}
                    onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
                    placeholder="+91..."
                    style={inputStyle}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Qualification
                  </label>
                  <input
                    value={editForm.qualification}
                    onChange={(e) => setEditForm({ ...editForm, qualification: e.target.value })}
                    placeholder="e.g. Ph.D — IIT Delhi"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Experience
                  </label>
                  <input
                    value={editForm.experience}
                    onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                    placeholder="e.g. 6 years"
                    style={inputStyle}
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Assigned Batches (comma-separated)
                </label>
                <input
                  value={editForm.assignedBatchesText}
                  onChange={(e) => setEditForm({ ...editForm, assignedBatchesText: e.target.value })}
                  placeholder="JEE 2026 Batch A, NEET 2026 Batch B"
                  style={inputStyle}
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                style={{ background: GOLD, color: NAVY }}
              >
                <Save size={13} />
                {savingProfile ? "Saving..." : "Save Profile Changes"}
              </button>
            </form>
          ) : (
            <div>
              {[
                ["Subject", displaySubject],
                ["Qualification", displayQualification],
                ["Experience", displayExperience],
                ["Contact", displayContact],
                ["Assigned Batches", displayBatches],
              ].map(([l, v]) => (
                <div
                  key={l}
                  className="flex justify-between gap-3 py-2 border-b last:border-0"
                  style={{ borderColor: t.divider }}
                >
                  <span className="text-[12px] shrink-0" style={{ color: t.textMuted }}>
                    {l}
                  </span>
                  <span className="text-[12px] font-medium text-right" style={{ color: t.textPrimary }}>
                    {v}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* REAL-TIME TEACHING STATS CARD */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: t.textMuted }}>
              Teaching Stats (Real-Time)
            </div>
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded"
              style={{ background: stats.liveNowCount > 0 ? LIVE_RED : "#F0FDF4", color: stats.liveNowCount > 0 ? "#fff" : "#15803D" }}
            >
              {stats.liveNowCount > 0 ? `${stats.liveNowCount} Live Now` : "Live Sync"}
            </span>
          </div>
          {loading ? (
            <p className="text-xs py-6 text-center" style={{ color: t.textMuted }}>
              Loading real-time stats…
            </p>
          ) : (
            [
              ["Active Batches", `${stats.activeBatches} ${stats.activeBatches === 1 ? "Batch" : "Batches"}`],
              ["Students Across Batches", String(stats.studentsReached)],
              ["Scheduled / Taken Classes", String(stats.classesCount)],
              ["Assignments Created", String(stats.assignmentsCount)],
              ["Doubts Resolved / Open", `${stats.doubtsResolved} resolved · ${stats.doubtsOpen} open`],
              ["Uploaded Materials", String(stats.uploadsCount)],
            ].map(([l, v]) => (
              <div
                key={l}
                className="flex justify-between py-2 border-b last:border-0"
                style={{ borderColor: t.divider }}
              >
                <span className="text-[12px]" style={{ color: t.textMuted }}>
                  {l}
                </span>
                <span
                  className="text-[12px] font-bold"
                  style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}
                >
                  {v}
                </span>
              </div>
            ))
          )}
        </Card>
      </div>

      {/* PASSWORD CHANGE CARD */}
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
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-3 items-end">
          <div>
            <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>
              Current Password
            </label>
            <input
              type={showPwds ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              style={inputStyle}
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
              placeholder="New password"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: t.textMuted }}>
              Confirm Password
            </label>
            <input
              type={showPwds ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              style={inputStyle}
            />
          </div>
          <button
            type="submit"
            disabled={savingPwd}
            className="px-4 py-2 rounded-sm text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <KeyRound size={13} />
            {savingPwd ? "Updating..." : "Update Password"}
          </button>
        </form>
      </Card>
    </div>
  );
}
