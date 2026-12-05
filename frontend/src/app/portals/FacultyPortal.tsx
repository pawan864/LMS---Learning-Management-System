import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../lib/theme";
import { useAuth } from "../lib/auth";
import { Header, Sidebar, FACULTY_NAV } from "../components/layout";
import {
  FDashboard, FClasses, FUpload, FCreateTest, FGrade, FPerformance,
  FAnnouncements, FDoubts, FProfile,
  FCourseManagement, FContentManagement, FLiveSessionManagement, FRecordedLectures,
  FAssignmentManagement, FAssessmentManagement, FQuestionBank,
  FStudentFeedback, FSurveyFeedback, FAttendanceManagement, FDiscussionModeration,
  FEnrollmentManagement, FCertificateApproval, FEventsWebinars, FReports, FFacultyCollaboration,
} from "../pages/faculty";
import {
  PortalAuthPanel, PortalSettingsPanel, PortalSupportPanel, PortalAiAssistant,
} from "../components/shared/PortalExtras";

export function FacultyPortal() {
  const { t } = useTheme();
  const { user } = useAuth();
  const [page, setPage] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return FACULTY_NAV.some((item) => item.id === hash) ? hash : "dashboard";
  });
  useEffect(() => { window.location.hash = page; }, [page]);
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (FACULTY_NAV.some((item) => item.id === hash)) setPage(hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pages: Record<string, ReactNode> = {
    dashboard: <FDashboard setPage={setPage} />,
    classes: <FClasses />,
    upload: <FUpload />,
    createTest: <FCreateTest />,
    grade: <FGrade />,
    performance: <FPerformance />,
    announcements: <FAnnouncements />,
    doubts: <FDoubts />,
    profile: <FProfile />,
    authentication: <PortalAuthPanel />,
    courseManagement: <FCourseManagement />,
    contentManagement: <FContentManagement />,
    liveSessionManagement: <FLiveSessionManagement />,
    recordedLectures: <FRecordedLectures />,
    assignmentManagement: <FAssignmentManagement />,
    assessmentManagement: <FAssessmentManagement />,
    questionBank: <FQuestionBank />,
    studentFeedback: <FStudentFeedback />,
    attendanceManagement: <FAttendanceManagement />,
    discussionModeration: <FDiscussionModeration />,
    enrollmentManagement: <FEnrollmentManagement />,
    certificateApproval: <FCertificateApproval />,
    surveyFeedback: <FSurveyFeedback />,
    eventsWebinars: <FEventsWebinars />,
    aiContentAssistant: <PortalAiAssistant role="faculty" />,
    reports: <FReports />,
    facultyCollaboration: <FFacultyCollaboration />,
    supportQueries: <PortalSupportPanel role="faculty" />,
    settingsSecurity: <PortalSettingsPanel />,
  };

  const activeLabel = FACULTY_NAV.find((item) => item.id === page)?.label ?? page;
  const comingSoon = (
    <div
      className="p-10 text-center rounded-sm"
      style={{ background: t.bgCard, border: `1px solid ${t.border}`, color: t.textMuted }}
    >
      <div className="text-sm font-bold mb-1" style={{ color: t.textPrimary }}>{activeLabel}</div>
      <div className="text-[13px]">This section isn't built yet — let us know if you'd like it added next.</div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: t.bgPage }}>
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex" style={{ minHeight: "calc(100vh - 64px)" }}>
        <Sidebar
          nav={FACULTY_NAV}
          activePage={page}
          setPage={setPage}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          iconSize={22}
          width={116}
        />
        <main className="flex-1 overflow-y-auto overflow-x-clip p-3 sm:p-4">
          <div className="mb-3 rounded-sm px-4 py-2 flex items-center justify-between" style={{ background: t.bgCard, border: `1px solid ${t.border}` }}>
            <div className="text-[12px]" style={{ color: t.textSecondary }}>
              Faculty Portal — <strong>{user?.name ?? "Faculty"}</strong>
              {user?.subject && user.subject !== "Unassigned" ? ` · ${user.subject}` : ""}
              {user?.assignedBatches && user.assignedBatches.length > 0 ? ` · ${user.assignedBatches.join(", ")}` : ""}
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded" style={{ background: "#FEF2F2", color: LIVE_RED }}>Live Workspace</span>
          </div>
          {user?.mustChangePassword && page !== "profile" && page !== "authentication" && (
            <div
              className="mb-3 rounded-sm px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
              style={{ background: `${GOLD}18`, border: `1px solid ${GOLD}` }}
            >
              <div className="text-[12px]" style={{ color: t.textPrimary }}>
                <strong>Action recommended:</strong> Your initial password was set by Admin. You can update it to your own password anytime.
              </div>
              <button
                type="button"
                onClick={() => setPage("profile")}
                className="px-3 py-1 rounded-sm text-[11px] font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                Change Password
              </button>
            </div>
          )}
          <div key={page} className="page-stage page-enter">
            {pages[page] ?? comingSoon}
          </div>
        </main>
      </div>
    </div>
  );
}