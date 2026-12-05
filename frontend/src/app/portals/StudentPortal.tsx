import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useTheme } from "../lib/theme";
import { useAuth } from "../lib/auth";
import { Header, Sidebar, STUDENT_NAV } from "../components/layout";
import {
  SDashboard, SCourses, SCourseCatalog, SEnrollments, SLiveClasses, SRecorded,
  SAssignments, STests, SResults, SAttendance, SDoubts, SResourcesLibrary,
  SFees, SCertificates, SEventsWebinars, SProfile,
  SLearningContent, SProgressTracking, SDiscussions, SMessages, SNotifications, SCareerServices,
} from "../pages/student";
import {
  PortalAuthPanel, PortalSettingsPanel, PortalSupportPanel, PortalAiAssistant,
} from "../components/shared/PortalExtras";

export function StudentPortal() {
  const { t } = useTheme();
  const { user } = useAuth();
  const [page, setPage] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return STUDENT_NAV.some((item) => item.id === hash) ? hash : "dashboard";
  });
  useEffect(() => { window.location.hash = page; }, [page]);
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (STUDENT_NAV.some((item) => item.id === hash)) setPage(hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      if (e instanceof CustomEvent && e.detail) setPage(e.detail);
    };
    window.addEventListener("navigate", handler);
    return () => window.removeEventListener("navigate", handler);
  }, []);

  const pages: Record<string, ReactNode> = {
    dashboard: <SDashboard />,
    profile: <SProfile />,
    courseCatalog: <SCourseCatalog />,
    enrollments: <SEnrollments />,
    courses: <SCourses />,
    live: <SLiveClasses />,
    recorded: <SRecorded />,
    assignments: <SAssignments />,
    tests: <STests />,
    results: <SResults />,
    attendance: <SAttendance />,
    doubts: <SDoubts />,
    resourcesLibrary: <SResourcesLibrary />,
    fees: <SFees />,
    certificates: <SCertificates />,
    eventsWebinars: <SEventsWebinars />,
    authentication: <PortalAuthPanel />,
    learningContent: <SLearningContent />,
    progressTracking: <SProgressTracking />,
    discussions: <SDiscussions />,
    messages: <SMessages />,
    notifications: <SNotifications />,
    careerServices: <SCareerServices />,
    aiAssistant: <PortalAiAssistant role="student" />,
    supportCenter: <PortalSupportPanel role="student" />,
    settingsSecurity: <PortalSettingsPanel />,
  };

  const comingSoon = (
    <div className="p-10 text-center text-[13px]" style={{ color: t.textMuted }}>
      This section isn't built yet — let us know if you'd like it added next.
    </div>
  );

  const isBlocked = user?.blockType === "Dashboard" && user?.blockUntil && new Date(user.blockUntil) > new Date();

  if (isBlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: t.bgPage }}>
        <div className="max-w-md w-full rounded-sm p-8 text-center shadow-lg" style={{ background: t.bgCard, border: `2px solid ${t.borderStrong}` }}>
          <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: "#FEF2F2" }}>
            <span style={{ fontSize: 28 }}>🛑</span>
          </div>
          <h1 className="font-black text-2xl mb-2" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>ACCESS BLOCKED</h1>
          <p className="text-sm mb-4" style={{ color: t.textSecondary }}>Your access to the student dashboard has been temporarily suspended.</p>
          <div className="text-[12px] p-3 rounded mb-4 text-left" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}` }}>
            <strong style={{ color: t.textPrimary }}>Reason:</strong> <span style={{ color: "#DC2626" }}>{user?.blockReason || "Administrative hold"}</span><br/>
            <strong style={{ color: t.textPrimary }}>Blocked Until:</strong> <span style={{ color: t.textMuted }}>{new Date(user!.blockUntil!).toLocaleDateString()}</span>
          </div>
          <p className="text-xs" style={{ color: t.textMuted }}>Please contact administration if you believe this is an error.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: t.bgPage }}>
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex" style={{ minHeight: "calc(100vh - 64px)" }}>
        <Sidebar nav={STUDENT_NAV} activePage={page} setPage={setPage} open={sidebarOpen} onClose={() => setSidebarOpen(false)} width={116} />
        <main className="flex-1 overflow-y-auto overflow-x-clip p-3 sm:p-4">
          <div className="mb-3 rounded-sm px-4 py-2 flex items-center justify-between" style={{ background: t.bgCard, border: `1px solid ${t.border}` }}>
            <div className="text-[12px]" style={{ color: t.textSecondary }}>
              Welcome back, <strong>{user?.name ?? "Student"}</strong>{user?.batch ? ` · ${user.batch}` : ""}
            </div>
          </div>
          {user?.blockType === "Attendance" && user?.blockUntil && new Date(user.blockUntil) > new Date() && (
             <div className="mb-3 rounded-sm p-3 text-[12px] font-medium" style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #F87171" }}>
               ⚠️ <strong>ATTENDANCE BLOCKED:</strong> {user.blockReason || "You have been blocked from submitting attendance."} (Until: {new Date(user.blockUntil).toLocaleDateString()})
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