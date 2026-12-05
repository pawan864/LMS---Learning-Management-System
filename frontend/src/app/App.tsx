import { useState, useEffect } from "react";
import { ThemeCtx, makeTheme } from "./lib/theme";
import { AuthCtx } from "./lib/auth";
import type { AuthUser, BackendUser } from "./lib/auth";
import { toAuthUser, getToken, clearToken } from "./lib/auth";
import { api } from "./lib/api";
import { ToastProvider } from "./lib/toast";
import { HomePage } from "./pages/home";
import { LoginPage, RegisterPage } from "./pages/auth";
import { StudentPortal, FacultyPortal, AdminPortal } from "./portals";
import { SocketProvider } from "./lib/socket";

type PublicView = "home" | "login" | "register";

function viewFromPath(pathname: string): PublicView {
  if (pathname === "/login") return "login";
  if (pathname === "/register") return "register";
  return "home";
}

function pathForView(v: PublicView): string {
  if (v === "login") return "/login";
  if (v === "register") return "/register";
  return "/";
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [view, setView] = useState<PublicView>(() => viewFromPath(window.location.pathname));
  const [isDark, setIsDark] = useState<boolean>(() => localStorage.getItem("gcw_dark") === "true");
  const [loading, setLoading] = useState<boolean>(() => Boolean(getToken()));
  const t = makeTheme(isDark);

  function goToView(next: PublicView) {
    setView(next);
    const targetPath = pathForView(next);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
  }

  function toggleDark() {
    setIsDark((d) => {
      const next = !d;
      localStorage.setItem("gcw_dark", String(next));
      return next;
    });
  }

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.backgroundColor = t.bgPage;
    document.body.style.backgroundColor = t.bgPage;
  }, [isDark, t.bgPage]);

  useEffect(() => {
    const onPopState = () => setView(viewFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api.get<BackendUser>("/api/auth/me")
      .then(res => setUser(toAuthUser(res.data)))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: t.bgPage }}>
        <div
          className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: `${t.textMuted} transparent ${t.textMuted} ${t.textMuted}` }}
        />
      </div>
    );
  }

  return (
    <ThemeCtx.Provider value={{ isDark, t, toggleDark }}>
      <ToastProvider>
        <AuthCtx.Provider
          value={{
            user,
            login: (u) => {
              setUser(u);
              if (window.location.pathname !== "/") {
                window.history.replaceState(null, "", "/");
              }
            },
            logout: () => {
              clearToken();
              setUser(null);
              setView("home");
              window.history.replaceState(null, "", "/");
            },
          }}
        >
          <SocketProvider>
            <div
              key={user ? `portal-${user.role}` : `public-${view}`}
              className="page-stage route-enter min-h-screen"
            >
              {!user ? (
                view === "home" ? (
                  <HomePage onLogin={() => goToView("login")} onRegister={() => goToView("register")} />
                ) : view === "register" ? (
                  <RegisterPage onLogin={() => goToView("login")} onBack={() => goToView("home")} />
                ) : (
                  <LoginPage onRegister={() => goToView("register")} onBack={() => goToView("home")} />
                )
              ) : user.role === "student" ? <StudentPortal />
                : user.role === "faculty" ? <FacultyPortal />
                : <AdminPortal />}
            </div>
          </SocketProvider>
        </AuthCtx.Provider>
      </ToastProvider>
    </ThemeCtx.Provider>
  );
}
