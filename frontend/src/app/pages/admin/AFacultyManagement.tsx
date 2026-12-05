import { useEffect, useState } from "react";
import {
  Search, Plus, Users, UserCheck, UserX, Ban, X, ArrowLeft, LayoutDashboard,
  Calendar, HelpCircle, BookOpen, FileText, UploadCloud, Send, CheckCircle2,
  Trash2, Save, Radio, KeyRound, Eye, EyeOff, Edit3, Copy, RefreshCw,
} from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";

interface FacultyMember {
  _id: string;
  name: string;
  uid: string;
  displayId: string;
  email: string;
  contact: string;
  subject: string;
  batch: string;
  assignedBatches: string[];
  batches: number;
  qualification: string;
  experience: string;
  notes: string;
  status: "Active" | "Inactive";
  blockType?: "None" | "Dashboard" | "Attendance";
  blockReason?: string;
  blockUntil?: string | null;
  createdAt?: string;
}

interface LiveSessionRow {
  _id: string;
  subject: string;
  batch: string;
  faculty: string;
  time: string;
  status: "Scheduled" | "Live" | "Ended";
  attendees: number;
}

interface AssignmentRow {
  _id: string;
  title: string;
  batch: string;
  faculty: string;
  dueDate: string;
  submitted: number;
  total: number;
}

interface DoubtRow {
  _id: string;
  studentEmail: string;
  studentName: string;
  subject: string;
  question: string;
  reply?: string | null;
  repliedBy?: string | null;
  status: "pending" | "answered";
}

interface BatchRow {
  _id: string;
  name: string;
  exam: string;
  students: number;
  capacity: number;
  faculty?: string;
  status: string;
}

interface TestRow {
  _id: string;
  title: string;
  pattern: string;
  questionsCount: number;
  minutes: number;
  marks: number;
  startDate?: string;
}

interface UploadRow {
  _id?: string;
  id?: string;
  title: string;
  type: string;
  chapter: string;
  date: string;
  size: string;
  faculty?: string;
  fileUrl?: string;
}

interface FacultyDashboardPayload {
  faculty: FacultyMember;
  stats: {
    totalStudents: number;
    classesCount: number;
    liveOrScheduledCount: number;
    pendingGrades: number;
    openDoubts: number;
    assignmentsCount: number;
    uploadsCount: number;
    assignedBatchesCount: number;
  };
  classesList: LiveSessionRow[];
  facultyClassesOnly: LiveSessionRow[];
  assignments: AssignmentRow[];
  facultyAssignmentsOnly: AssignmentRow[];
  doubts: DoubtRow[];
  allDoubts: DoubtRow[];
  tests: TestRow[];
  uploads: UploadRow[];
  batches: BatchRow[];
  facultyBatches: BatchRow[];
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const { t } = useTheme();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div
        className="w-full max-w-md rounded-md shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto page-enter"
        style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}` }}
      >
        <div className="px-4 py-3 border-b flex justify-between items-center" style={{ borderColor: t.divider }}>
          <h3 className="font-bold text-sm" style={{ color: t.textPrimary }}>
            {title}
          </h3>
          <button type="button" onClick={onClose} className="cursor-pointer" style={{ color: t.textMuted }}>
            <X size={16} />
          </button>
        </div>
        <div className="p-4 space-y-3">{children}</div>
      </div>
    </div>
  );
}

type DashTab = "overview" | "classes" | "assignments" | "doubts" | "access";

export function AFacultyManagement() {
  const { t } = useTheme();
  const { user: adminUser } = useAuth();
  const notify = useToast();

  const { data: facultyList, loading, reload } = useLiveCollection<FacultyMember>(
    "/api/faculty",
    "faculty:changed"
  );
  const { data: allBatches } = useLiveCollection<BatchRow>("/api/batches", "batches:changed");

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  // Add / Quick Edit / Block modals in directory view
  const [addOpen, setAddOpen] = useState(false);
  const [quickEdit, setQuickEdit] = useState<FacultyMember | null>(null);
  const [blockTarget, setBlockTarget] = useState<FacultyMember | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    subject: "Physics",
    contact: "",
    assignedBatches: "",
    qualification: "",
    experience: "",
    notes: "",
    status: "Active" as "Active" | "Inactive",
  });
  const [blockForm, setBlockForm] = useState({ type: "Dashboard", days: 7, reason: "" });
  const [showAddPwd, setShowAddPwd] = useState(true);
  const [createdCreds, setCreatedCreds] = useState<{
    name: string;
    uid: string;
    email: string;
    password: string;
  } | null>(null);

  // Specific Faculty Dashboard state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dash, setDash] = useState<FacultyDashboardPayload | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<DashTab>("overview");

  // Editable Profile inside Faculty Dashboard
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    subject: "",
    contact: "",
    qualification: "",
    experience: "",
    notes: "",
    status: "Active" as "Active" | "Inactive",
    assignedBatches: [] as string[],
    newPassword: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Interactive actions inside Faculty Dashboard
  const [newClass, setNewClass] = useState({
    subject: "",
    batch: "JEE 2026 Batch A",
    time: "Today, 06:00 PM",
    status: "Scheduled" as "Scheduled" | "Live" | "Ended",
  });
  const [editingSession, setEditingSession] = useState<LiveSessionRow | null>(null);

  const [newAssignment, setNewAssignment] = useState({
    title: "",
    batch: "JEE 2026 Batch A",
    total: "60",
  });
  const [assignmentDue, setAssignmentDue] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [editingAssignment, setEditingAssignment] = useState<AssignmentRow | null>(null);

  const [doubtReplies, setDoubtReplies] = useState<Record<string, string>>({});
  const [msgText, setMsgText] = useState("");
  const [customBatchName, setCustomBatchName] = useState("");

  async function loadFacultyDashboard(id: string) {
    setDashLoading(true);
    try {
      const res = await api.get<FacultyDashboardPayload>(`/api/faculty/${id}/dashboard`);
      setDash(res.data);
      const f = res.data.faculty;
      setProfileForm({
        name: f.name,
        email: f.email,
        subject: f.subject || "Unassigned",
        contact: f.contact || "",
        qualification: f.qualification || "",
        experience: f.experience || "",
        notes: f.notes || "",
        status: f.status || "Active",
        assignedBatches: f.assignedBatches || [],
        newPassword: "",
      });
      setNewClass((prev) => ({
        ...prev,
        subject: f.subject && f.subject !== "Unassigned" ? f.subject : "Physics",
        batch: f.assignedBatches?.[0] || "JEE 2026 Batch A",
      }));
      setNewAssignment((prev) => ({
        ...prev,
        batch: f.assignedBatches?.[0] || "JEE 2026 Batch A",
      }));
    } catch (err) {
      notify(getErrorMessage(err, "Failed to load faculty dashboard."));
    } finally {
      setDashLoading(false);
    }
  }

  useEffect(() => {
    if (selectedId) {
      loadFacultyDashboard(selectedId);
    }
  }, [selectedId]);

  const inputStyle = {
    background: t.bgInput,
    border: `1px solid ${t.border}`,
    color: t.textPrimary,
    outline: "none",
    width: "100%",
    padding: "7px 10px",
    fontSize: 12,
    borderRadius: 4,
  };

  async function handleAddFaculty(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      notify("Faculty name is required.");
      return;
    }
    const rawPwd = form.password.trim();
    if (rawPwd && rawPwd.length < 6) {
      notify("Initial password must be at least 6 characters.");
      return;
    }
    const finalPwd = rawPwd || "faculty@123";
    try {
      const created = await api.post<FacultyMember>("/api/faculty", {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        password: finalPwd,
        mustChangePassword: true,
        subject: form.subject.trim() || "Unassigned",
        contact: form.contact.trim(),
        assignedBatches: form.assignedBatches
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        qualification: form.qualification.trim(),
        experience: form.experience.trim(),
        notes: form.notes.trim(),
        status: form.status,
      });
      setCreatedCreds({
        name: created.data.name,
        uid: created.data.uid,
        email: created.data.email,
        password: finalPwd,
      });
      notify(`Faculty added: ${created.data.name} (${created.data.uid})`);
      setAddOpen(false);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to create faculty."));
    }
  }

  async function handleQuickEditSave(e: React.FormEvent) {
    e.preventDefault();
    if (!quickEdit || !form.name.trim()) return;
    try {
      await api.put(`/api/faculty/${quickEdit._id}`, {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || "Unassigned",
        contact: form.contact.trim(),
        assignedBatches: form.assignedBatches
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        qualification: form.qualification.trim(),
        experience: form.experience.trim(),
        notes: form.notes.trim(),
        status: form.status,
      });
      notify("Faculty updated.");
      setQuickEdit(null);
      reload();
      if (selectedId === quickEdit._id) loadFacultyDashboard(quickEdit._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update faculty."));
    }
  }

  async function handleSaveDashboardProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!dash) return;
    if (!profileForm.name.trim()) {
      notify("Name cannot be empty.");
      return;
    }
    setSavingProfile(true);
    try {
      const payload: Record<string, unknown> = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        subject: profileForm.subject.trim() || "Unassigned",
        contact: profileForm.contact.trim(),
        qualification: profileForm.qualification.trim(),
        experience: profileForm.experience.trim(),
        notes: profileForm.notes.trim(),
        status: profileForm.status,
        assignedBatches: profileForm.assignedBatches,
      };
      if (profileForm.newPassword.trim()) {
        if (profileForm.newPassword.trim().length < 6) {
          notify("New password must be at least 6 characters.");
          setSavingProfile(false);
          return;
        }
        payload.password = profileForm.newPassword.trim();
      }
      await api.put(`/api/faculty/${dash.faculty._id}`, payload);
      notify("Faculty dashboard profile & changes saved.");
      reload();
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to save faculty changes."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleToggleStatusQuick(f: FacultyMember) {
    const next = f.status === "Active" ? "Inactive" : "Active";
    try {
      await api.put(`/api/faculty/${f._id}`, { status: next });
      notify(`${f.name} marked ${next}.`);
      reload();
      if (selectedId === f._id) loadFacultyDashboard(f._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update status."));
    }
  }

  async function handleBlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!blockTarget) return;
    const until = new Date();
    until.setDate(until.getDate() + (blockForm.days || 1));
    try {
      await api.put(`/api/faculty/${blockTarget._id}`, {
        blockType: blockForm.type,
        blockReason: blockForm.reason,
        blockUntil: until.toISOString(),
      });
      notify(`${blockTarget.name} restricted (${blockForm.type}).`);
      setBlockTarget(null);
      reload();
      if (selectedId === blockTarget._id) loadFacultyDashboard(blockTarget._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to block faculty."));
    }
  }

  async function handleUnblock(f: FacultyMember) {
    try {
      await api.put(`/api/faculty/${f._id}`, {
        blockType: "None",
        blockReason: "",
        blockUntil: null,
      });
      notify(`${f.name} unblocked.`);
      reload();
      if (selectedId === f._id) loadFacultyDashboard(f._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to unblock faculty."));
    }
  }

  async function handleDeleteFaculty(f: FacultyMember) {
    if (!window.confirm(`Remove faculty member "${f.name}" (${f.uid})? This deletes their account.`)) return;
    try {
      await api.delete(`/api/faculty/${f._id}`);
      notify(`${f.name} removed.`);
      if (selectedId === f._id) {
        setSelectedId(null);
        setDash(null);
      }
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to delete faculty."));
    }
  }

  async function handleCreateClassForFaculty(e: React.FormEvent) {
    e.preventDefault();
    if (!dash || !newClass.subject.trim() || !newClass.time.trim()) {
      notify("Subject and time are required.");
      return;
    }
    try {
      await api.post("/api/live-sessions", {
        subject: newClass.subject.trim(),
        batch: newClass.batch,
        faculty: dash.faculty.email,
        time: newClass.time.trim(),
        status: newClass.status,
        attendees: 0,
      });
      notify(`Live class scheduled for ${dash.faculty.name}.`);
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to schedule live class."));
    }
  }

  async function handleUpdateSessionStatus(s: LiveSessionRow, status: "Scheduled" | "Live" | "Ended") {
    if (!dash) return;
    try {
      await api.put(`/api/live-sessions/${s._id}`, { status });
      notify(`Session marked ${status}.`);
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update session."));
    }
  }

  async function handleSaveSessionEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!dash || !editingSession) return;
    try {
      await api.put(`/api/live-sessions/${editingSession._id}`, {
        subject: editingSession.subject,
        batch: editingSession.batch,
        faculty: editingSession.faculty,
        time: editingSession.time,
        status: editingSession.status,
      });
      notify("Session updated.");
      setEditingSession(null);
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update session."));
    }
  }

  async function handleCreateAssignmentForFaculty(e: React.FormEvent) {
    e.preventDefault();
    if (!dash || !newAssignment.title.trim()) {
      notify("Assignment title is required.");
      return;
    }
    try {
      await api.post("/api/assignments", {
        title: newAssignment.title.trim(),
        batch: newAssignment.batch,
        faculty: dash.faculty.name,
        dueDate: assignmentDue,
        total: Number(newAssignment.total) || 60,
        submitted: 0,
      });
      setNewAssignment((prev) => ({ ...prev, title: "" }));
      notify(`Assignment assigned under ${dash.faculty.name}.`);
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to create assignment."));
    }
  }

  async function handleSaveAssignmentEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!dash || !editingAssignment) return;
    try {
      await api.put(`/api/assignments/${editingAssignment._id}`, {
        title: editingAssignment.title,
        batch: editingAssignment.batch,
        faculty: editingAssignment.faculty,
        dueDate: editingAssignment.dueDate,
        total: editingAssignment.total,
      });
      notify("Assignment updated.");
      setEditingAssignment(null);
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update assignment."));
    }
  }

  async function handleReplyDoubt(doubt: DoubtRow) {
    if (!dash) return;
    const reply = (doubtReplies[doubt._id] || "").trim();
    if (!reply) {
      notify("Write a reply first.");
      return;
    }
    try {
      await api.put(`/api/doubts/${doubt._id}`, { reply });
      notify("Doubt marked answered.");
      setDoubtReplies((prev) => ({ ...prev, [doubt._id]: "" }));
      await loadFacultyDashboard(dash.faculty._id);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to send reply."));
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!dash || !msgText.trim()) return;
    try {
      await api.post("/api/messages", {
        toEmail: dash.faculty.email,
        from: `${adminUser?.name || "Admin"} (Admin)`,
        subject: msgText.trim(),
        unread: true,
      });
      setMsgText("");
      notify(`Direct message sent to ${dash.faculty.email}.`);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to send message."));
    }
  }

  function toggleBatchAssignment(batchName: string) {
    setProfileForm((prev) => {
      const exists = prev.assignedBatches.includes(batchName);
      return {
        ...prev,
        assignedBatches: exists
          ? prev.assignedBatches.filter((b) => b !== batchName)
          : [...prev.assignedBatches, batchName],
      };
    });
  }

  function addCustomBatchToFaculty() {
    const trimmed = customBatchName.trim();
    if (!trimmed) return;
    if (!profileForm.assignedBatches.includes(trimmed)) {
      setProfileForm((prev) => ({ ...prev, assignedBatches: [...prev.assignedBatches, trimmed] }));
    }
    setCustomBatchName("");
  }

  const filtered = facultyList.filter((f) => {
    const matchesStatus = statusFilter === "All" || f.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.uid.toLowerCase().includes(q) ||
      f.email.toLowerCase().includes(q) ||
      f.subject.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeCount = facultyList.filter((f) => f.status !== "Inactive").length;
  const inactiveCount = facultyList.filter((f) => f.status === "Inactive").length;
  const totalBatchesAssigned = facultyList.reduce((sum, f) => sum + (f.batches || 0), 0);

  // =====================================================================
  // VIEW B: SPECIFIC FACULTY COMPLETE DASHBOARD & LIVE EDITOR
  // =====================================================================
  if (selectedId) {
    const f = dash?.faculty;
    const isBlocked =
      f?.blockType && f.blockType !== "None" && f.blockUntil && new Date(f.blockUntil) > new Date();
    const availableBatchNames = Array.from(
      new Set([
        "JEE 2026 Batch A",
        "NEET 2026 Batch B",
        "Foundation Class 10",
        ...(dash?.batches || allBatches).map((b) => b.name),
        ...profileForm.assignedBatches,
      ])
    );

    return (
      <div key={`faculty-dash-${selectedId}`} className="space-y-4 page-stage page-enter">
        {/* Top Back & Identity Header */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setDash(null);
                  setActiveTab("overview");
                }}
                className="px-3 py-1.5 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                style={{ background: t.bgInput, color: t.textPrimary, border: `1px solid ${t.border}` }}
              >
                <ArrowLeft size={14} /> All Faculty
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    className="font-black text-xl leading-tight"
                    style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}
                  >
                    {f ? `${f.name} — Faculty Dashboard` : "Loading Faculty Dashboard…"}
                  </h2>
                  {f && (
                    <>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded font-mono"
                        style={{ background: `${GOLD}22`, color: GOLD }}
                      >
                        {f.uid}
                      </span>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded"
                        style={{
                          background: f.status === "Active" ? "#F0FDF4" : "#FEF2F2",
                          color: f.status === "Active" ? "#15803D" : LIVE_RED,
                        }}
                      >
                        {f.status}
                      </span>
                      {isBlocked && (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded text-white"
                          style={{ background: LIVE_RED }}
                        >
                          Blocked: {f.blockType}
                        </span>
                      )}
                    </>
                  )}
                </div>
                {f && (
                  <p className="text-[12px] mt-1" style={{ color: t.textMuted }}>
                    {f.email} · Subject: <strong style={{ color: t.textPrimary }}>{f.subject}</strong> ·{" "}
                    {f.contact || "No Phone"}
                  </p>
                )}
              </div>
            </div>

            {f && (
              <div className="flex flex-wrap gap-2">
                <ActionBtn small onClick={() => handleToggleStatusQuick(f)}>
                  {f.status === "Active" ? "Mark Inactive" : "Activate Faculty"}
                </ActionBtn>
                {isBlocked ? (
                  <ActionBtn small onClick={() => handleUnblock(f)}>
                    Unblock Access
                  </ActionBtn>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setBlockForm({ type: "Dashboard", days: 7, reason: "" });
                      setBlockTarget(f);
                    }}
                    className="px-3 py-1.5 rounded-sm text-[11px] font-bold text-white cursor-pointer"
                    style={{ background: LIVE_RED }}
                  >
                    Restrict / Block
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteFaculty(f)}
                  className="px-3 py-1.5 rounded-sm text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  style={{ background: "#FEF2F2", color: LIVE_RED, border: `1px solid ${LIVE_RED}40` }}
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            )}
          </div>
        </Card>

        {dashLoading || !dash ? (
          <Card className="p-8 text-center text-xs" style={{ color: t.textMuted }}>
            Loading complete faculty dashboard metrics and classes…
          </Card>
        ) : (
          <div key={`dash-loaded-${dash.faculty._id}`} className="space-y-4 dashboard-stagger page-stage">
            {/* Faculty Metrics Summary (mirrors FDashboard) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                icon={Users}
                label="Total Students"
                value={String(dash.stats.totalStudents)}
                color="#1D4ED8"
                bg="#EFF6FF"
              />
              <StatCard
                icon={Calendar}
                label="Classes (Live/Sched)"
                value={`${dash.stats.liveOrScheduledCount} / ${dash.stats.classesCount}`}
                color={GOLD}
                bg={`${GOLD}18`}
              />
              <StatCard
                icon={FileText}
                label="Assignments & Grades"
                value={`${dash.stats.assignmentsCount} · ${dash.stats.pendingGrades} pending`}
                color="#10B981"
                bg="#ECFDF5"
              />
              <StatCard
                icon={HelpCircle}
                label="Open Doubts & Batches"
                value={`${dash.stats.openDoubts} doubts · ${dash.stats.assignedBatchesCount} batches`}
                color="#7C3AED"
                bg="#FAF5FF"
              />
            </div>

            {/* Sub-Navigation Tabs for Managing Everything on this Faculty */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "overview", label: "Overview & Profile" },
                  { id: "classes", label: `Live Classes (${dash.classesList.length})` },
                  { id: "assignments", label: `Assignments & Tests (${dash.assignments.length})` },
                  { id: "doubts", label: `Doubts & Content (${dash.doubts.length})` },
                  { id: "access", label: "Message & Password / Block" },
                ] as { id: DashTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="px-3.5 py-2 rounded-sm text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    background: activeTab === tab.id ? GOLD : t.bgCard,
                    color: activeTab === tab.id ? NAVY : t.textSecondary,
                    border: `1px solid ${activeTab === tab.id ? GOLD : t.border}`,
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: OVERVIEW, PROFILE EDITOR & QUICK FACULTY DASHBOARD SNAPSHOT */}
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="p-4">
                  <SectionHead title="Edit Faculty Profile & Assigned Batches" />
                  <form onSubmit={handleSaveDashboardProfile} className="space-y-3 mt-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                          Full Name
                        </label>
                        <input
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                          Email
                        </label>
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                          Primary Subject
                        </label>
                        <input
                          value={profileForm.subject}
                          onChange={(e) => setProfileForm({ ...profileForm, subject: e.target.value })}
                          placeholder="Physics / Chemistry / Maths / Biology"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                          Contact Number
                        </label>
                        <input
                          value={profileForm.contact}
                          onChange={(e) => setProfileForm({ ...profileForm, contact: e.target.value })}
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                          Qualification
                        </label>
                        <input
                          value={profileForm.qualification}
                          onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                          placeholder="e.g. M.Sc Physics, IIT Delhi"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                          Experience / Status
                        </label>
                        <div className="flex gap-2">
                          <input
                            value={profileForm.experience}
                            onChange={(e) => setProfileForm({ ...profileForm, experience: e.target.value })}
                            placeholder="e.g. 6 yrs"
                            style={inputStyle}
                          />
                          <select
                            value={profileForm.status}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                status: e.target.value as "Active" | "Inactive",
                              })
                            }
                            style={inputStyle}
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold block mb-1.5" style={{ color: t.textSecondary }}>
                        Assigned Batches ({profileForm.assignedBatches.length})
                      </label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {availableBatchNames.map((bName) => {
                          const selected = profileForm.assignedBatches.includes(bName);
                          return (
                            <button
                              key={bName}
                              type="button"
                              onClick={() => toggleBatchAssignment(bName)}
                              className="px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer"
                              style={{
                                background: selected ? GOLD : t.bgInput,
                                color: selected ? NAVY : t.textSecondary,
                                border: `1px solid ${selected ? GOLD : t.border}`,
                              }}
                            >
                              {selected ? "✓ " : "+ "}
                              {bName}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={customBatchName}
                          onChange={(e) => setCustomBatchName(e.target.value)}
                          placeholder="Add custom batch name..."
                          style={inputStyle}
                        />
                        <button
                          type="button"
                          onClick={addCustomBatchToFaculty}
                          className="px-3 py-1.5 rounded text-xs font-bold shrink-0 cursor-pointer"
                          style={{ background: t.bgInput, color: t.textPrimary, border: `1px solid ${t.border}` }}
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Admin Notes / Remarks
                      </label>
                      <textarea
                        rows={2}
                        value={profileForm.notes}
                        onChange={(e) => setProfileForm({ ...profileForm, notes: e.target.value })}
                        placeholder="Schedule preferences, leave notes, performance remarks..."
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
                      {savingProfile ? "Saving Changes..." : "Save All Profile Changes"}
                    </button>
                  </form>
                </Card>

                {/* Live Snapshot of Faculty's Classes & Doubts */}
                <div className="space-y-4">
                  <Card className="p-4">
                    <SectionHead
                      title="Faculty Classes Snapshot"
                      action={
                        <button
                          type="button"
                          onClick={() => setActiveTab("classes")}
                          className="text-[11px] hover:underline cursor-pointer"
                          style={{ color: GOLD }}
                        >
                          Manage Classes
                        </button>
                      }
                    />
                    <div className="mt-2 space-y-2">
                      {dash.classesList.length === 0 ? (
                        <p className="text-xs py-3" style={{ color: t.textMuted }}>
                          No sessions assigned yet.
                        </p>
                      ) : (
                        dash.classesList.slice(0, 4).map((c) => (
                          <div
                            key={c._id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded"
                            style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate" style={{ color: t.textPrimary }}>
                                {c.subject} · {c.batch}
                              </div>
                              <div className="text-[11px]" style={{ color: t.textMuted }}>
                                {c.time} · Host: {c.faculty}
                              </div>
                            </div>
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded shrink-0"
                              style={{
                                background:
                                  c.status === "Live"
                                    ? LIVE_RED
                                    : c.status === "Scheduled"
                                    ? "#EFF6FF"
                                    : t.bgCard,
                                color: c.status === "Live" ? "#fff" : c.status === "Scheduled" ? "#1D4ED8" : t.textMuted,
                              }}
                            >
                              {c.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </Card>

                  <Card className="p-4">
                    <SectionHead
                      title="Recent Doubts Queue"
                      action={
                        <button
                          type="button"
                          onClick={() => setActiveTab("doubts")}
                          className="text-[11px] hover:underline cursor-pointer"
                          style={{ color: GOLD }}
                        >
                          Open All
                        </button>
                      }
                    />
                    <div className="mt-2 space-y-2">
                      {dash.doubts.slice(0, 4).map((d) => (
                        <div
                          key={d._id}
                          className="p-2.5 rounded"
                          style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold truncate" style={{ color: t.textPrimary }}>
                              {d.question}
                            </span>
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded shrink-0"
                              style={{
                                background: d.status === "pending" ? "#FEF2F2" : "#F0FDF4",
                                color: d.status === "pending" ? LIVE_RED : "#15803D",
                              }}
                            >
                              {d.status}
                            </span>
                          </div>
                          <div className="text-[11px] mt-0.5" style={{ color: t.textMuted }}>
                            {d.studentName} · {d.subject}
                          </div>
                        </div>
                      ))}
                      {dash.doubts.length === 0 && (
                        <p className="text-xs py-3" style={{ color: t.textMuted }}>
                          No student doubts in queue.
                        </p>
                      )}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* TAB 2: LIVE CLASSES & SCHEDULE MANAGEMENT */}
            {activeTab === "classes" && (
              <div className="space-y-4">
                <Card className="p-4">
                  <SectionHead title={`Schedule / Assign Live Class for ${dash.faculty.name}`} />
                  <form onSubmit={handleCreateClassForFaculty} className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-3 items-end">
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Subject / Topic
                      </label>
                      <input
                        value={newClass.subject}
                        onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
                        placeholder="e.g. Rotational Mechanics"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Batch
                      </label>
                      <select
                        value={newClass.batch}
                        onChange={(e) => setNewClass({ ...newClass, batch: e.target.value })}
                        style={inputStyle}
                      >
                        {availableBatchNames.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Schedule Time
                      </label>
                      <input
                        value={newClass.time}
                        onChange={(e) => setNewClass({ ...newClass, time: e.target.value })}
                        style={inputStyle}
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-sm text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      <Radio size={13} /> Assign Live Class
                    </button>
                  </form>
                </Card>

                <Card className="p-4">
                  <SectionHead title="Sessions Visible on This Faculty Dashboard" />
                  <div className="mt-3 space-y-2.5">
                    {dash.classesList.length === 0 ? (
                      <p className="text-xs py-4" style={{ color: t.textMuted }}>
                        No sessions found.
                      </p>
                    ) : (
                      dash.classesList.map((s) => (
                        <div
                          key={s._id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded"
                          style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                        >
                          <div>
                            <div className="text-sm font-bold" style={{ color: t.textPrimary }}>
                              {s.subject} <span className="text-xs font-normal">({s.batch})</span>
                            </div>
                            <div className="text-xs" style={{ color: t.textMuted }}>
                              {s.time} · Assigned Faculty: {s.faculty} · Attendees: {s.attendees}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleUpdateSessionStatus(s, "Live")}
                              className="px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
                              style={{
                                background: s.status === "Live" ? LIVE_RED : t.bgCard,
                                color: s.status === "Live" ? "#fff" : t.textPrimary,
                                border: `1px solid ${t.border}`,
                              }}
                            >
                              Go Live
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateSessionStatus(s, "Scheduled")}
                              className="px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
                              style={{ background: t.bgCard, color: t.textPrimary, border: `1px solid ${t.border}` }}
                            >
                              Schedule
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateSessionStatus(s, "Ended")}
                              className="px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
                              style={{ background: t.bgCard, color: t.textMuted, border: `1px solid ${t.border}` }}
                            >
                              End
                            </button>
                            <ActionBtn small onClick={() => setEditingSession(s)}>
                              <Edit3 size={11} /> Edit
                            </ActionBtn>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* TAB 3: ASSIGNMENTS & TESTS */}
            {activeTab === "assignments" && (
              <div className="space-y-4">
                <Card className="p-4">
                  <SectionHead title={`Create Assignment under ${dash.faculty.name}`} />
                  <form onSubmit={handleCreateAssignmentForFaculty} className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-3 items-end">
                    <div className="md:col-span-2">
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Assignment Title
                      </label>
                      <input
                        value={newAssignment.title}
                        onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                        placeholder="e.g. Organic Chemistry Mechanisms DPP-4"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Batch
                      </label>
                      <select
                        value={newAssignment.batch}
                        onChange={(e) => setNewAssignment({ ...newAssignment, batch: e.target.value })}
                        style={inputStyle}
                      >
                        {availableBatchNames.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Due Date
                      </label>
                      <input
                        type="date"
                        value={assignmentDue}
                        onChange={(e) => setAssignmentDue(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-sm text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      <Plus size={13} /> Add Assignment
                    </button>
                  </form>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <SectionHead title="Assignments" />
                    <div className="mt-3 space-y-2.5">
                      {dash.assignments.map((a) => (
                        <div
                          key={a._id}
                          className="flex items-center justify-between gap-2 p-3 rounded"
                          style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate" style={{ color: t.textPrimary }}>
                              {a.title}
                            </div>
                            <div className="text-[11px]" style={{ color: t.textMuted }}>
                              {a.batch} · Due {a.dueDate} · By {a.faculty} · {a.submitted}/{a.total} submitted
                            </div>
                          </div>
                          <ActionBtn small onClick={() => setEditingAssignment(a)}>
                            Edit
                          </ActionBtn>
                        </div>
                      ))}
                      {dash.assignments.length === 0 && (
                        <p className="text-xs py-3" style={{ color: t.textMuted }}>
                          No assignments found.
                        </p>
                      )}
                    </div>
                  </Card>

                  <Card className="p-4">
                    <SectionHead title="Mock Tests Overview" />
                    <div className="mt-3 space-y-2.5">
                      {dash.tests.map((test) => (
                        <div
                          key={test._id}
                          className="p-3 rounded"
                          style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                        >
                          <div className="text-xs font-bold" style={{ color: t.textPrimary }}>
                            {test.title}
                          </div>
                          <div className="text-[11px]" style={{ color: t.textMuted }}>
                            {test.pattern} · {test.questionsCount} Qs · {test.minutes} mins · {test.marks} marks
                          </div>
                        </div>
                      ))}
                      {dash.tests.length === 0 && (
                        <p className="text-xs py-3" style={{ color: t.textMuted }}>
                          No mock tests created yet.
                        </p>
                      )}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* TAB 4: DOUBTS & UPLOADED CONTENT */}
            {activeTab === "doubts" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="p-4">
                  <SectionHead title="Resolve Student Doubts" />
                  <div className="mt-3 space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {dash.doubts.map((d) => (
                      <div
                        key={d._id}
                        className="p-3 rounded space-y-2"
                        style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold" style={{ color: t.textPrimary }}>
                              {d.question}
                            </div>
                            <div className="text-[11px]" style={{ color: t.textMuted }}>
                              {d.studentName} · {d.subject}
                            </div>
                          </div>
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded shrink-0"
                            style={{
                              background: d.status === "pending" ? "#FEF2F2" : "#F0FDF4",
                              color: d.status === "pending" ? LIVE_RED : "#15803D",
                            }}
                          >
                            {d.status}
                          </span>
                        </div>
                        {d.reply && (
                          <div className="text-xs p-2 rounded" style={{ background: t.bgCard, color: t.textSecondary }}>
                            <strong>Reply ({d.repliedBy || "Faculty"}):</strong> {d.reply}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <input
                            value={doubtReplies[d._id] || ""}
                            onChange={(e) => setDoubtReplies({ ...doubtReplies, [d._id]: e.target.value })}
                            placeholder={d.reply ? "Update answer…" : "Write answer to student doubt…"}
                            style={inputStyle}
                          />
                          <button
                            type="button"
                            onClick={() => handleReplyDoubt(d)}
                            className="px-3 py-1.5 rounded text-xs font-bold shrink-0 cursor-pointer"
                            style={{ background: GOLD, color: NAVY }}
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    ))}
                    {dash.doubts.length === 0 && (
                      <p className="text-xs py-4" style={{ color: t.textMuted }}>
                        No doubts to display.
                      </p>
                    )}
                  </div>
                </Card>

                <Card className="p-4">
                  <SectionHead title="Faculty Study Materials & Uploads" />
                  <div className="mt-3 space-y-2.5">
                    {dash.uploads.map((u, idx) => (
                      <div
                        key={u.id || u._id || idx}
                        className="flex items-center justify-between gap-2 p-3 rounded"
                        style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate" style={{ color: t.textPrimary }}>
                            {u.title}
                          </div>
                          <div className="text-[11px]" style={{ color: t.textMuted }}>
                            {u.chapter} · {u.type} · {u.size} · {u.date}
                          </div>
                        </div>
                        {u.fileUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              const base = import.meta.env.VITE_API_URL || "http://localhost:5000";
                              window.open(`${base}${u.fileUrl}`, "_blank");
                            }}
                            className="px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                            style={{ background: "#EFF6FF", color: "#1D4ED8" }}
                          >
                            <Eye size={12} /> Open
                          </button>
                        )}
                      </div>
                    ))}
                    {dash.uploads.length === 0 && (
                      <div className="text-center py-6 text-xs" style={{ color: t.textMuted }}>
                        <UploadCloud size={26} className="mx-auto mb-2 opacity-60" />
                        No materials uploaded by this faculty yet.
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* TAB 5: DIRECT MESSAGE, PASSWORD RESET & ACCESS BLOCK */}
            {activeTab === "access" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="p-4">
                  <SectionHead title={`Send Direct Message to ${dash.faculty.name}`} />
                  <form onSubmit={handleSendMessage} className="space-y-3 mt-3">
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Recipient Email
                      </label>
                      <input value={dash.faculty.email} readOnly style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Message / Admin Instruction
                      </label>
                      <textarea
                        rows={3}
                        value={msgText}
                        onChange={(e) => setMsgText(e.target.value)}
                        placeholder="Schedule adjustment, syllabus deadline, batch update..."
                        style={inputStyle}
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      <Send size={13} /> Send Message
                    </button>
                  </form>
                </Card>

                <Card className="p-4">
                  <SectionHead title="Security & Portal Access Control" />
                  <form onSubmit={handleSaveDashboardProfile} className="space-y-3 mt-3">
                    <div>
                      <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                        Reset Faculty Login Password (optional, min 6 chars)
                      </label>
                      <input
                        type="password"
                        value={profileForm.newPassword}
                        onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                        placeholder="Leave blank to keep existing password"
                        style={inputStyle}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      style={{ background: NAVY, color: "#fff" }}
                    >
                      <KeyRound size={13} /> Save Password / Profile
                    </button>
                  </form>

                  <div className="mt-4 pt-4 border-t" style={{ borderColor: t.divider }}>
                    <div className="text-xs font-bold mb-2" style={{ color: t.textPrimary }}>
                      Portal Restriction Status:{" "}
                      <span style={{ color: isBlocked ? LIVE_RED : "#15803D" }}>
                        {isBlocked ? `Blocked (${f?.blockType})` : "Unrestricted"}
                      </span>
                    </div>
                    {isBlocked && f?.blockReason && (
                      <p className="text-xs mb-2" style={{ color: t.textMuted }}>
                        Reason: {f.blockReason} (Until {new Date(f.blockUntil!).toLocaleDateString()})
                      </p>
                    )}
                    {f &&
                      (isBlocked ? (
                        <ActionBtn small onClick={() => handleUnblock(f)}>
                          Remove Restriction
                        </ActionBtn>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setBlockForm({ type: "Dashboard", days: 7, reason: "" });
                            setBlockTarget(f);
                          }}
                          className="px-3 py-1.5 rounded-sm text-xs font-bold text-white cursor-pointer"
                          style={{ background: LIVE_RED }}
                        >
                          Restrict Faculty Access
                        </button>
                      ))}
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}

        {/* EDIT LIVE SESSION MODAL */}
        {editingSession && (
          <Modal title="Edit Live Session" onClose={() => setEditingSession(null)}>
            <form onSubmit={handleSaveSessionEdit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Subject
                </label>
                <input
                  value={editingSession.subject}
                  onChange={(e) => setEditingSession({ ...editingSession, subject: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Batch
                </label>
                <input
                  value={editingSession.batch}
                  onChange={(e) => setEditingSession({ ...editingSession, batch: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Assigned Faculty (Email or Name)
                </label>
                <input
                  value={editingSession.faculty}
                  onChange={(e) => setEditingSession({ ...editingSession, faculty: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Time
                </label>
                <input
                  value={editingSession.time}
                  onChange={(e) => setEditingSession({ ...editingSession, time: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded text-xs font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                Save Session Changes
              </button>
            </form>
          </Modal>
        )}

        {/* EDIT ASSIGNMENT MODAL */}
        {editingAssignment && (
          <Modal title="Edit Assignment" onClose={() => setEditingAssignment(null)}>
            <form onSubmit={handleSaveAssignmentEdit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Title
                </label>
                <input
                  value={editingAssignment.title}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, title: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Batch
                </label>
                <input
                  value={editingAssignment.batch}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, batch: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Due Date
                </label>
                <input
                  type="date"
                  value={editingAssignment.dueDate}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, dueDate: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded text-xs font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                Save Assignment
              </button>
            </form>
          </Modal>
        )}

        {/* BLOCK MODAL */}
        {blockTarget && (
          <Modal title={`Restrict: ${blockTarget.name}`} onClose={() => setBlockTarget(null)}>
            <form onSubmit={handleBlockSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Restriction Type
                </label>
                <select
                  value={blockForm.type}
                  onChange={(e) => setBlockForm({ ...blockForm, type: e.target.value })}
                  style={inputStyle}
                >
                  <option value="Dashboard">Entire Faculty Portal</option>
                  <option value="Attendance">Attendance Marking Only</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  value={blockForm.days}
                  onChange={(e) => setBlockForm({ ...blockForm, days: parseInt(e.target.value, 10) || 1 })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Reason
                </label>
                <input
                  value={blockForm.reason}
                  onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                  placeholder="e.g. Pending verification / sabbatical"
                  style={inputStyle}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded text-xs font-bold text-white cursor-pointer"
                style={{ background: LIVE_RED }}
              >
                Confirm Restriction
              </button>
            </form>
          </Modal>
        )}
      </div>
    );
  }

  // =====================================================================
  // VIEW A: FACULTY DIRECTORY & MANAGEMENT TABLE
  // =====================================================================
  return (
    <div key="faculty-roster" className="space-y-3 page-stage page-enter">
      {/* ADD FACULTY MODAL */}
      {addOpen && (
        <Modal title="Add New Faculty Member" onClose={() => setAddOpen(false)}>
          <form onSubmit={handleAddFaculty} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Full Name *
              </label>
              <input
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Dr. Rajesh Verma"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Email (optional, auto-generated if empty)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="faculty@gcw.in"
                style={inputStyle}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold" style={{ color: t.textSecondary }}>
                  Set Initial Password (Faculty can change later)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const rnd = `GCW@${Math.floor(1000 + Math.random() * 9000)}`;
                      setForm({ ...form, password: rnd });
                      setShowAddPwd(true);
                    }}
                    className="text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:underline"
                    style={{ color: GOLD }}
                  >
                    <RefreshCw size={10} /> Generate
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddPwd((s) => !s)}
                    className="text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    style={{ color: t.textMuted }}
                  >
                    {showAddPwd ? <EyeOff size={10} /> : <Eye size={10} />}
                    {showAddPwd ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <input
                type={showAddPwd ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 chars (defaults to faculty@123 if blank)"
                style={inputStyle}
              />
              <p className="text-[10px] mt-1" style={{ color: t.textMuted }}>
                Share this password with the faculty member — they can update it anytime from their Profile or Settings & Security page.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Subject
                </label>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Physics"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Contact Phone
                </label>
                <input
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  placeholder="+91 98..."
                  style={inputStyle}
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Assigned Batches (comma-separated)
              </label>
              <input
                value={form.assignedBatches}
                onChange={(e) => setForm({ ...form, assignedBatches: e.target.value })}
                placeholder="JEE 2026 Batch A, NEET 2026 Batch B"
                style={inputStyle}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Qualification
                </label>
                <input
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  placeholder="M.Tech / Ph.D"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Experience
                </label>
                <input
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  placeholder="8 Years"
                  style={inputStyle}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded text-xs font-bold cursor-pointer"
              style={{ background: GOLD, color: NAVY }}
            >
              Create Faculty Member
            </button>
          </form>
        </Modal>
      )}

      {/* QUICK EDIT MODAL */}
      {quickEdit && (
        <Modal title={`Quick Edit: ${quickEdit.name}`} onClose={() => setQuickEdit(null)}>
          <form onSubmit={handleQuickEditSave} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Full Name
              </label>
              <input
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Subject
                </label>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Contact
                </label>
                <input
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Assigned Batches (comma-separated)
              </label>
              <input
                value={form.assignedBatches}
                onChange={(e) => setForm({ ...form, assignedBatches: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as "Active" | "Inactive" })}
                style={inputStyle}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded text-xs font-bold cursor-pointer"
              style={{ background: GOLD, color: NAVY }}
            >
              Save Changes
            </button>
          </form>
        </Modal>
      )}

      {/* BLOCK MODAL */}
      {blockTarget && (
        <Modal title={`Restrict: ${blockTarget.name}`} onClose={() => setBlockTarget(null)}>
          <form onSubmit={handleBlockSubmit} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Restriction Type
              </label>
              <select
                value={blockForm.type}
                onChange={(e) => setBlockForm({ ...blockForm, type: e.target.value })}
                style={inputStyle}
              >
                <option value="Dashboard">Entire Faculty Portal</option>
                <option value="Attendance">Attendance Marking Only</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Duration (Days)
              </label>
              <input
                type="number"
                min={1}
                value={blockForm.days}
                onChange={(e) => setBlockForm({ ...blockForm, days: parseInt(e.target.value, 10) || 1 })}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                Reason
              </label>
              <input
                value={blockForm.reason}
                onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                style={inputStyle}
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded text-xs font-bold text-white cursor-pointer"
              style={{ background: LIVE_RED }}
            >
              Confirm Restriction
            </button>
          </form>
        </Modal>
      )}

      {/* CREATED CREDENTIALS BANNER */}
      {createdCreds && (
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold mb-1" style={{ color: "#15803D" }}>
                <CheckCircle2 size={14} /> Faculty Account Created — Share Login Details
              </div>
              <div className="text-xs flex flex-wrap gap-x-4 gap-y-1" style={{ color: t.textPrimary }}>
                <span><strong>Name:</strong> {createdCreds.name}</span>
                <span><strong>ID:</strong> <span className="font-mono">{createdCreds.uid}</span></span>
                <span><strong>Email:</strong> {createdCreds.email}</span>
                <span><strong>Initial Password:</strong> <span className="font-mono">{createdCreds.password}</span></span>
              </div>
              <div className="text-[11px] mt-1" style={{ color: t.textMuted }}>
                The faculty member can change this password after logging in via their portal Profile or Settings & Security tab.
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const text = `Faculty Portal Credentials\nName: ${createdCreds.name}\nFaculty ID: ${createdCreds.uid}\nEmail: ${createdCreds.email}\nInitial Password: ${createdCreds.password}\n(You can change your password after logging in under Profile or Settings & Security.)`;
                  navigator.clipboard?.writeText(text);
                  notify("Faculty credentials copied to clipboard.");
                }}
                className="px-3 py-1.5 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                <Copy size={12} /> Copy Credentials
              </button>
              <button
                type="button"
                onClick={() => setCreatedCreds(null)}
                className="p-1.5 rounded-sm cursor-pointer"
                style={{ color: t.textMuted }}
                title="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Users} label="Total Faculty" value={String(facultyList.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={UserCheck} label="Active Faculty" value={String(activeCount)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={UserX} label="Inactive" value={String(inactiveCount)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard
          icon={BookOpen}
          label="Assigned Batches"
          value={String(totalBatchesAssigned)}
          color={GOLD}
          bg={`${GOLD}18`}
        />
      </div>

      {/* HEADER BAR */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2
            className="font-black text-xl"
            style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            FACULTY MANAGEMENT
          </h2>
          <p className="text-[11px]" style={{ color: t.textMuted }}>
            Click any faculty member to open their complete Faculty Dashboard & manage classes, doubts, or profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-sm px-2.5 py-1.5"
            style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
          >
            <Search size={12} style={{ color: t.textMuted }} />
            <input
              placeholder="Search name, UID, subject…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-transparent outline-none text-[12px] w-44"
              style={{ color: t.textPrimary }}
            />
          </div>
          {(["All", "Active", "Inactive"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className="px-2.5 py-1.5 rounded-sm text-[11px] font-bold cursor-pointer"
              style={{
                background: statusFilter === tab ? GOLD : t.bgInput,
                color: statusFilter === tab ? NAVY : t.textMuted,
              }}
            >
              {tab}
            </button>
          ))}
          <ActionBtn
            gold
            small
            onClick={() => {
              setForm({
                name: "",
                email: "",
                password: "",
                subject: "Physics",
                contact: "",
                assignedBatches: "",
                qualification: "",
                experience: "",
                notes: "",
                status: "Active",
              });
              setAddOpen(true);
            }}
          >
            <Plus size={11} /> Add Faculty
          </ActionBtn>
        </div>
      </div>

      {/* FACULTY DIRECTORY TABLE */}
      <Card>
        <SectionHead title="All Faculty Members (Click a row to open full Faculty Dashboard)" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>
            Loading faculty roster…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>
            {facultyList.length === 0 ? "No faculty accounts found." : "No faculty match your filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Faculty / UID", "Subject", "Assigned Batches", "Contact", "Status", "Actions"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider"
                      style={{ color: t.textMuted }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((f) => {
                  const isBlocked =
                    f.blockType &&
                    f.blockType !== "None" &&
                    f.blockUntil &&
                    new Date(f.blockUntil) > new Date();
                  return (
                    <tr
                      key={f._id}
                      onClick={() => {
                        setActiveTab("overview");
                        setSelectedId(f._id);
                      }}
                      className="border-b cursor-pointer transition-colors hover:opacity-90"
                      style={{ borderColor: t.divider }}
                    >
                      <td className="px-4 py-2.5">
                        <div className="font-semibold flex items-center gap-1.5" style={{ color: t.textPrimary }}>
                          {f.name}
                          {isBlocked && <Ban size={11} color={LIVE_RED} />}
                        </div>
                        <div className="text-[10px] font-mono" style={{ color: t.textMuted }}>
                          {f.uid}
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded"
                          style={{ background: "#EFF6FF", color: NAVY }}
                        >
                          {f.subject || "Unassigned"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        {f.assignedBatches && f.assignedBatches.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {f.assignedBatches.slice(0, 2).map((b) => (
                              <span
                                key={b}
                                className="text-[10px] font-semibold px-2 py-0.5 rounded"
                                style={{ background: `${GOLD}18`, color: t.textPrimary }}
                              >
                                {b}
                              </span>
                            ))}
                            {f.assignedBatches.length > 2 && (
                              <span className="text-[10px]" style={{ color: t.textMuted }}>
                                +{f.assignedBatches.length - 2} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px]" style={{ color: t.textMuted }}>
                            {f.batches > 0 ? `${f.batches} batches` : "Unassigned"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="text-[11px]" style={{ color: t.textPrimary }}>
                          {f.email}
                        </div>
                        <div className="text-[10px] font-mono" style={{ color: t.textMuted }}>
                          {f.contact || "No Phone"}
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded"
                          style={{
                            color: f.status !== "Inactive" ? "#15803D" : LIVE_RED,
                            background: f.status !== "Inactive" ? "#F0FDF4" : "#FEF2F2",
                          }}
                        >
                          {f.status || "Active"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-1.5 flex-wrap">
                          <ActionBtn
                            gold
                            small
                            onClick={() => {
                              setActiveTab("overview");
                              setSelectedId(f._id);
                            }}
                          >
                            <LayoutDashboard size={11} /> Dashboard
                          </ActionBtn>
                          <ActionBtn
                            small
                            onClick={() => {
                              setForm({
                                name: f.name,
                                email: f.email,
                                password: "",
                                subject: f.subject || "",
                                contact: f.contact || "",
                                assignedBatches: (f.assignedBatches || []).join(", "),
                                qualification: f.qualification || "",
                                experience: f.experience || "",
                                notes: f.notes || "",
                                status: f.status || "Active",
                              });
                              setQuickEdit(f);
                            }}
                          >
                            Edit
                          </ActionBtn>
                          {isBlocked ? (
                            <button
                              type="button"
                              onClick={() => handleUnblock(f)}
                              className="px-2 py-1 rounded-sm text-[10px] font-bold cursor-pointer"
                              style={{ background: t.bgInput, color: t.textPrimary, border: `1px solid ${t.border}` }}
                            >
                              Unblock
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setBlockForm({ type: "Dashboard", days: 7, reason: "" });
                                setBlockTarget(f);
                              }}
                              className="px-2 py-1 rounded-sm text-[10px] font-bold text-white cursor-pointer"
                              style={{ background: LIVE_RED }}
                            >
                              Block
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
