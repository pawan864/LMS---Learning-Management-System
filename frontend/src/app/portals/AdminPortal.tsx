import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useTheme, LIVE_RED } from "../lib/theme";
import { Header, Sidebar, ADMIN_NAV } from "../components/layout";
import {
  ADashboard, AUsers, AStudentManagement, AFacultyManagement, AEnrollmentManagement, ABatches,
  ACourseManagement, AContent, AContentManagement, ARecruitment, AAttendance,
  ATimetable, ALiveClassManagement, AAssignmentManagement, AAssessmentManagement,
  AExamsResults, ACertificateManagement, AAnnouncements, ACommunicationManagement,
  AGrievance, AFeedbackSurvey, AFees, APaymentSubscription, AEventManagement,
  ALibraryManagement, AAnalytics, AReports, AAuditLog, APortalManagement,
  AHomepageEditor, ASystemAdministration, ASettings,
} from "../pages/admin";

export function AdminPortal() {
  const { t } = useTheme();
  const [page, setPage] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return ADMIN_NAV.some((item) => item.id === hash) ? hash : "dashboard";
  });
  useEffect(() => { window.location.hash = page; }, [page]);
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (ADMIN_NAV.some((item) => item.id === hash)) setPage(hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pages: Record<string, ReactNode> = {
    dashboard: <ADashboard />,
    users: <AUsers />,
    studentManagement: <AStudentManagement />,
    facultyManagement: <AFacultyManagement />,
    enrollmentManagement: <AEnrollmentManagement />,
    batches: <ABatches />,
    courseManagement: <ACourseManagement />,
    content: <AContent />,
    contentManagement: <AContentManagement />,
    recruitment: <ARecruitment />,
    attendance: <AAttendance />,
    timetable: <ATimetable />,
    liveClassManagement: <ALiveClassManagement />,
    assignmentManagement: <AAssignmentManagement />,
    assessmentManagement: <AAssessmentManagement />,
    examsResults: <AExamsResults />,
    certificateManagement: <ACertificateManagement />,
    announcements: <AAnnouncements />,
    communicationManagement: <ACommunicationManagement />,
    grievance: <AGrievance />,
    feedbackSurvey: <AFeedbackSurvey />,
    fees: <AFees />,
    paymentSubscription: <APaymentSubscription />,
    eventManagement: <AEventManagement />,
    libraryManagement: <ALibraryManagement />,
    analytics: <AAnalytics />,
    reports: <AReports />,
    auditLog: <AAuditLog />,
    portalManagement: <APortalManagement onOpenHomepageCms={() => setPage("homepageEditor")} />,
    homepageEditor: <AHomepageEditor />,
    systemAdministration: <ASystemAdministration />,
    settings: <ASettings />,
  };

  return (
    <div className="min-h-screen" style={{ background: t.bgPage }}>
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex" style={{ minHeight: "calc(100vh - 64px)" }}>
        <Sidebar
          nav={ADMIN_NAV}
          activePage={page}
          setPage={setPage}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          width={116}
        />
        <main className="flex-1 overflow-y-auto overflow-x-clip p-3 sm:p-4">
          <div
            className="mb-3 rounded-sm px-4 py-2 flex items-center justify-between"
            style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
          >
            <div className="text-[12px]" style={{ color: t.textSecondary }}>
              Admin Console — <strong>Priya Kapoor</strong> · Platform Administrator
            </div>
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded"
              style={{ background: "#FEF2F2", color: LIVE_RED }}
            >
              3 Alerts Pending
            </span>
          </div>
          <div key={page} className="page-stage page-enter">
            {pages[page] ?? pages.dashboard}
          </div>
        </main>
      </div>
    </div>
  );
}