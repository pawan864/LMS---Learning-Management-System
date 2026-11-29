import type { FormEvent, CSSProperties, KeyboardEvent, ClipboardEvent } from "react";
import { useState, useEffect, useRef } from "react";
import {
  AlertCircle, Eye, EyeOff, Mail, Lock, ArrowRight,
  CheckCircle2, ChevronLeft, Moon, Sun, Video, FileText,
  MessageCircle, TrendingUp, Quote, IdCard, GraduationCap, BookOpen, ShieldCheck, KeyRound, X,
} from "lucide-react";
import { Card } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useAuth, toAuthUser, saveToken, BackendUser } from "../../lib/auth";
import { api, getErrorMessage } from "../../lib/api";

type LoginRole = "student" | "faculty" | "admin";

const ROLES: { value: LoginRole; label: string; Icon: typeof GraduationCap; emailHint: string; idHint: string }[] = [
  { value: "student", label: "Student", Icon: GraduationCap, emailHint: "student@gcw.in", idHint: "e.g. STU48213" },
  { value: "faculty", label: "Faculty", Icon: BookOpen, emailHint: "faculty@gcw.in", idHint: "e.g. FAC12345" },
  { value: "admin", label: "Admin", Icon: ShieldCheck, emailHint: "admin@gcw.in", idHint: "e.g. ADM001" },
];

const FEATURES = [
  { Icon: Video, label: "Live Interactive Classes", desc: "Daily sessions with expert faculty" },
  { Icon: FileText, label: "Mock Test Series", desc: "Exam-pattern tests with instant analysis" },
  { Icon: MessageCircle, label: "Doubt Resolution", desc: "Get answers within minutes, not days" },
  { Icon: TrendingUp, label: "Performance Tracking", desc: "Rank, percentile & progress dashboards" },
];

export function LoginPage({ onRegister, onBack }: { onRegister: () => void; onBack?: () => void }) {
  const { t, isDark, toggleDark } = useTheme();
  const { login } = useAuth();
  const [role, setRole] = useState<LoginRole>("student");
  const [loginMethod, setLoginMethod] = useState<"email" | "portalId">("email");
  const [identifier, setIdentifier] = useState("");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(false);
  const [remember, setRemember] = useState(true);
  const [focusField, setFocusField] = useState<"identifier" | "pass" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", ""]);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [otpSeconds, setOtpSeconds] = useState(0);
  const [popupSeconds, setPopupSeconds] = useState(0);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [otpExpired, setOtpExpired] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const mountedRef = useRef(true);

  const activeRole = ROLES.find((r) => r.value === role) ?? ROLES[0];

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // 30-second OTP filler countdown
  useEffect(() => {
    if (!otpStep || otpExpired || otpSeconds <= 0 || submitting) return;
    const id = window.setTimeout(() => {
      setOtpSeconds((s) => {
        if (s <= 1) {
          setOtpExpired(true);
          setShowOtpPopup(false);
          setPopupSeconds(0);
          setDemoOtp("");
          setOtpDigits(["", "", "", "", ""]);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [otpStep, otpExpired, otpSeconds, submitting]);

  // 10-second pop-up visibility countdown
  useEffect(() => {
    if (!showOtpPopup || popupSeconds <= 0) return;
    const id = window.setTimeout(() => {
      setPopupSeconds((s) => {
        if (s <= 1) {
          setShowOtpPopup(false);
          setDemoOtp("");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [showOtpPopup, popupSeconds]);

  function triggerError(message: string) {
    setErr(message);
    setShake(true);
    setTimeout(() => setShake(false), 500);
  }

  async function requestOtp() {
    const label = loginMethod === "email" ? "email" : "Portal ID";
    if (!identifier || !pass) { triggerError(`Please enter your ${label} and password.`); return; }
    setSubmitting(true);
    setErr("");
    try {
      const res = await api.post<{ ok: boolean; maskedEmail: string; demoOtp?: string }>("/api/auth/login-send-otp", {
        identifier,
        password: pass,
        role,
      });
      setOtpStep(true);
      setOtpExpired(false);
      setMaskedEmail(res.data.maskedEmail);
      setDemoOtp(res.data.demoOtp || "");
      setOtpSeconds(30);
      setPopupSeconds(res.data.demoOtp ? 10 : 0);
      setShowOtpPopup(Boolean(res.data.demoOtp));
      setOtpDigits(["", "", "", "", ""]);
      window.setTimeout(() => otpRefs.current[0]?.focus(), 60);
    } catch (err) {
      triggerError(getErrorMessage(err, "Invalid credentials."));
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyOtpAndLogin() {
    const otp = otpDigits.join("");
    if (otp.length < 5) {
      triggerError("Please enter the complete 5-digit OTP.");
      return;
    }
    setSubmitting(true);
    setErr("");
    const startedAt = Date.now();
    try {
      const res = await api.post<{ token: string; user: BackendUser }>("/api/auth/login-verify-otp", {
        identifier,
        otp,
        role,
      });
      const remainingMs = Math.max(0, 5000 - (Date.now() - startedAt));
      if (remainingMs > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, remainingMs));
      }
      if (!mountedRef.current) return;
      saveToken(res.data.token, remember);
      login(toAuthUser(res.data.user));
    } catch (err) {
      if (!mountedRef.current) return;
      triggerError(getErrorMessage(err, "Invalid or expired OTP."));
      setSubmitting(false);
    }
  }

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!otpStep || otpExpired) {
      void requestOtp();
    } else {
      void verifyOtpAndLogin();
    }
  }

  function resetOtpStep() {
    setOtpStep(false);
    setOtpExpired(false);
    setOtpDigits(["", "", "", "", ""]);
    setMaskedEmail("");
    setDemoOtp("");
    setOtpSeconds(0);
    setPopupSeconds(0);
    setShowOtpPopup(false);
    setErr("");
  }

  function handleOtpChange(idx: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      setOtpDigits((prev) => prev.map((d, i) => (i === idx ? "" : d)));
      return;
    }
    if (digits.length > 1) {
      const next = [...otpDigits];
      for (let i = 0; i < 5 - idx && i < digits.length; i++) {
        next[idx + i] = digits[i];
      }
      setOtpDigits(next);
      const focusIdx = Math.min(4, idx + digits.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    setOtpDigits((prev) => prev.map((d, i) => (i === idx ? digits : d)));
    if (idx < 4) otpRefs.current[idx + 1]?.focus();
  }

  function handleOtpKeyDown(idx: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (otpDigits[idx]) {
        setOtpDigits((prev) => prev.map((d, i) => (i === idx ? "" : d)));
      } else if (idx > 0) {
        setOtpDigits((prev) => prev.map((d, i) => (i === idx - 1 ? "" : d)));
        otpRefs.current[idx - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < 4) {
      otpRefs.current[idx + 1]?.focus();
    }
  }

  function handleOtpPaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 5);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtpDigits(next);
    otpRefs.current[Math.min(4, pasted.length - 1)]?.focus();
  }

  function switchMethod(method: "email" | "portalId") {
    if (otpStep) return;
    setLoginMethod(method);
    setIdentifier("");
    setErr("");
  }

  function fieldStyle(field: "identifier" | "pass"): CSSProperties {
    const isFocused = focusField === field;
    return {
      background: t.bgInput,
      border: `1.5px solid ${isFocused ? GOLD : t.borderStrong}`,
      color: t.textPrimary,
      borderRadius: 4,
      outline: "none",
      width: "100%",
      padding: "13px 14px",
      fontSize: 15,
      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
      boxShadow: isFocused ? `0 0 0 3px ${GOLD}22` : "0 0 0 3px rgba(0,0,0,0)",
    };
  }

  return (
    <div className="h-dvh overflow-hidden overscroll-none flex relative" style={{ background: t.bgPage }}>
      {/* 10-second compact OTP toast */}
      {showOtpPopup && popupSeconds > 0 && demoOtp && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)]"
        >
          <div
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-md shadow-md whitespace-nowrap"
            style={{
              background: t.bgCard,
              border: `1.5px solid ${GOLD}`,
              animation: "loginGlideLeft 220ms cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
          >
            <span className="text-[12px]" style={{ color: t.textMuted }}>
              OTP:
            </span>
            <span
              className="font-mono text-[14px] font-bold tracking-[0.18em]"
              style={{ color: GOLD }}
            >
              {demoOtp}
            </span>
            <span className="text-[11px] font-mono" style={{ color: t.textMuted }}>
              ({popupSeconds}s)
            </span>
            <button
              type="button"
              onClick={() => { setShowOtpPopup(false); setPopupSeconds(0); setDemoOtp(""); }}
              aria-label="Close OTP popup"
              className="ml-0.5 opacity-60 hover:opacity-100 cursor-pointer"
              style={{ color: t.textSecondary }}
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Dark mode toggle */}
      <button
        onClick={toggleDark}
        className="fixed top-5 right-5 z-50 p-2.5 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer shadow-sm"
        style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
        aria-label="Toggle dark mode"
      >
        <span className="inline-block transition-transform duration-500" style={{ transform: isDark ? "rotate(180deg)" : "rotate(0deg)" }}>
          {isDark ? <Sun size={17} color={GOLD} /> : <Moon size={17} style={{ color: t.textPrimary }} />}
        </span>
      </button>

      {/* Left brand panel */}
      <div className="hidden lg:flex h-full min-h-0 flex-col justify-between w-[600px] shrink-0 p-10 relative overflow-hidden" style={{ background: NAVY }}>
        {/* Rotating geometric rings + diagonal light beam sweep */}
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full pointer-events-none login-ring-spin"
          style={{ border: `1.5px dashed ${GOLD}33` }}
        />
        <div
          className="absolute -bottom-28 -left-24 w-96 h-96 rounded-full pointer-events-none login-ring-spin-reverse"
          style={{ border: `1.5px dashed ${GOLD}24` }}
        />
        <div
          className="absolute inset-y-0 w-40 pointer-events-none login-beam-sweep"
          style={{ background: `linear-gradient(90deg, transparent, ${GOLD}16, transparent)` }}
        />

        <div className="relative">
          <div className="flex items-center gap-3 mb-8 group cursor-default login-glide-right" style={{ animationDelay: "40ms" }}>
            <div
              className="w-11 h-11 rounded flex items-center justify-center font-black text-white text-base transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105"
              style={{ background: GOLD, fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              GCW
            </div>
            <div>
              <div className="font-black text-white text-xl leading-tight" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>GenZ Career Wing</div>
              <div className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: GOLD }}>EdTech Portal</div>
            </div>
          </div>

          <h2 className="text-white font-black leading-tight mb-4 login-glide-right" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 38, animationDelay: "100ms" }}>
            India's Most Focused<br />Exam Prep Platform
          </h2>
          <p className="text-white/60 text-[15.5px] leading-relaxed mb-6 max-w-md login-glide-right" style={{ animationDelay: "160ms" }}>
            Access live classes, mock tests, assignments, results, and doubt resolution — all in one place.
          </p>

          <div className="grid grid-cols-4 gap-4 mb-6">
            {[["10,000+", "Student Selections"], ["95%", "Success Rate"], ["150+", "Expert Faculty"], ["18", "Active Batches"]].map(([n, l], idx) => (
              <div key={l} className="group cursor-default transition-transform duration-300 hover:-translate-y-1 login-glide-right" style={{ animationDelay: `${210 + idx * 55}ms` }}>
                <div className="font-black" style={{ fontFamily: "'JetBrains Mono', monospace", color: GOLD, fontSize: 24 }}>{n}</div>
                <div className="text-white/50 text-[13px] mt-1">{l}</div>
              </div>
            ))}
          </div>

          {/* Feature checklist */}
          <div className="mb-6 login-glide-right" style={{ animationDelay: "360ms" }}>
            <div className="text-[11px] uppercase tracking-widest font-bold mb-3" style={{ color: GOLD }}>Why students choose us</div>
            <div className="space-y-2.5">
              {FEATURES.map(({ Icon, label, desc }, idx) => (
                <div key={label} className="flex items-start gap-3 group cursor-default login-glide-right" style={{ animationDelay: `${410 + idx * 55}ms` }}>
                  <div
                    className="w-8 h-8 rounded flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                    style={{ background: "rgba(255,255,255,0.08)", border: `1px solid ${GOLD}40` }}
                  >
                    <Icon size={15} color={GOLD} />
                  </div>
                  <div>
                    <div className="text-white text-[13.5px] font-semibold leading-tight">{label}</div>
                    <div className="text-white/45 text-[12px] leading-snug mt-0.5">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial */}
          <div
            className="rounded-md p-3.5 relative login-glide-right transition-transform duration-300 hover:-translate-y-0.5"
            style={{ background: "rgba(255,255,255,0.05)", border: `1px solid rgba(255,255,255,0.1)`, animationDelay: "580ms" }}
          >
            <Quote size={18} color={GOLD} className="opacity-70 mb-2" />
            <p className="text-white/75 text-[13px] leading-relaxed italic mb-3">
              "The mock tests and instant doubt resolution changed how I prepared. Cleared my exam in the first attempt."
            </p>
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                style={{ background: GOLD, color: NAVY }}
              >
                RS
              </div>
              <div>
                <div className="text-white text-[12.5px] font-semibold leading-tight">Riya Sharma</div>
                <div className="text-white/45 text-[11px]">Selected Candidate, Batch 2025</div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative text-white/25 text-[12px] pt-4 login-glide-right" style={{ animationDelay: "640ms" }}>© 2026 GenZ Career Wing. All rights reserved.</div>
      </div>

      {/* Right form */}
      <div className="flex-1 h-full min-h-0 overflow-hidden flex flex-col items-center justify-center p-6 lg:p-10 relative">
        {/* Subtle rotating ring + beam accent on form side */}
        <div
          className="absolute -top-28 -right-28 w-80 h-80 rounded-full pointer-events-none opacity-40 login-ring-spin"
          style={{ border: `1px dashed ${GOLD}40` }}
        />
        <div
          className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full pointer-events-none opacity-30 login-ring-spin-reverse"
          style={{ border: `1px dashed ${NAVY}26` }}
        />

        <div className="w-full max-w-md max-h-full flex flex-col relative z-10">
          {onBack && (
            <button
              onClick={onBack}
              className="group/back relative overflow-hidden text-[13.5px] font-semibold mb-5 flex items-center gap-1 pl-2.5 pr-4 py-2 rounded-full transition-all duration-300 cursor-pointer shrink-0 self-start login-glide-left"
              style={{ color: t.textSecondary, border: `1px solid transparent`, animationDelay: "60ms" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = `${LIVE_RED}40`; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "transparent"; }}
            >
              <span
                className="absolute inset-0 scale-x-0 group-hover/back:scale-x-100 origin-right transition-transform duration-400 ease-out"
                style={{ background: isDark ? `${LIVE_RED}26` : `${LIVE_RED}14` }}
              />
              <span className="relative z-10 flex items-center -space-x-2">
                <ChevronLeft size={14} className="back-flow-1 opacity-70" style={{ color: LIVE_RED }} />
                <ChevronLeft size={14} className="back-flow-2 opacity-40" style={{ color: LIVE_RED }} />
              </span>
              <span
                className="relative z-10 transition-colors duration-300"
                style={{ color: t.textPrimary }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLSpanElement).style.color = LIVE_RED; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLSpanElement).style.color = t.textPrimary; }}
              >
                Back to Homepage
              </span>
            </button>
          )}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center shrink-0 login-glide-left" style={{ animationDelay: "80ms" }}>
            <div className="w-11 h-11 rounded flex items-center justify-center font-black text-white text-base" style={{ background: GOLD, fontFamily: "'Barlow Condensed', sans-serif" }}>GCW</div>
            <span className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>GenZ Career Wing</span>
          </div>

          <div className="min-h-0 flex flex-col login-card-tilt" style={{ animationDelay: "120ms" }}>
            <Card
              className="p-7 transition-all duration-300 min-h-0 overflow-y-auto overscroll-contain no-scrollbar relative"
              style={{
                transform: shake ? "translateX(0)" : undefined,
                animation: shake ? "shakeX 0.45s ease" : undefined,
              }}
            >
            <div
              className="h-1 w-full rounded-full mb-5 auth-accent-bar"
              style={{ backgroundImage: `linear-gradient(90deg, ${NAVY}, ${GOLD}, #F5D77A, ${GOLD}, ${NAVY})` }}
            />
            <h3 className="font-black text-2xl mb-1.5 login-glide-left" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif", animationDelay: "180ms" }}>SIGN IN TO YOUR PORTAL</h3>
            <p className="text-[14.5px] mb-6 login-glide-left" style={{ color: t.textMuted, animationDelay: "220ms" }}>Enter your credentials to continue.</p>

            {err && (
              <div
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-sm mb-5 text-[13px] font-medium login-glide-left"
                style={{ background: "#FEF2F2", color: LIVE_RED, border: `1px solid ${LIVE_RED}30` }}
              >
                <AlertCircle size={15} className="shrink-0" /> {err}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="login-glide-left" style={{ animationDelay: "235ms" }}>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[12px] font-bold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                    Login As
                  </label>
                  {otpStep && (
                    <button
                      type="button"
                      onClick={resetOtpStep}
                      className="text-[11.5px] font-semibold underline cursor-pointer"
                      style={{ color: GOLD }}
                    >
                      Change credentials
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map(({ value, label, Icon }) => {
                    const selected = role === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        disabled={otpStep}
                        onClick={() => { setRole(value); setErr(""); }}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-sm text-[12.5px] font-bold transition-all duration-200 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
                        style={{
                          background: selected ? GOLD : t.bgInput,
                          color: selected ? NAVY : t.textSecondary,
                          border: `1.5px solid ${selected ? GOLD : t.borderStrong}`,
                          boxShadow: selected ? `0 2px 10px ${GOLD}35` : "none",
                        }}
                      >
                        <Icon size={14} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="login-glide-left" style={{ animationDelay: "260ms" }}>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[12px] font-bold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                    {loginMethod === "email" ? "Email Address" : "Portal ID"}
                  </label>
                  <div className="flex rounded-sm overflow-hidden" style={{ border: `1px solid ${t.borderStrong}` }}>
                    <button
                      type="button"
                      disabled={otpStep}
                      onClick={() => switchMethod("email")}
                      className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-65"
                      style={{
                        background: loginMethod === "email" ? GOLD : "transparent",
                        color: loginMethod === "email" ? NAVY : t.textMuted,
                      }}
                    >
                      Email
                    </button>
                    <button
                      type="button"
                      disabled={otpStep}
                      onClick={() => switchMethod("portalId")}
                      className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-65"
                      style={{
                        background: loginMethod === "portalId" ? GOLD : "transparent",
                        color: loginMethod === "portalId" ? NAVY : t.textMuted,
                      }}
                    >
                      Portal ID
                    </button>
                  </div>
                </div>
                <div className="relative">
                  {loginMethod === "email" ? (
                    <Mail
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200"
                      style={{ color: focusField === "identifier" ? GOLD : t.textMuted }}
                    />
                  ) : (
                    <IdCard
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200"
                      style={{ color: focusField === "identifier" ? GOLD : t.textMuted }}
                    />
                  )}
                  <input
                    type={loginMethod === "email" ? "email" : "text"}
                    placeholder={loginMethod === "email" ? activeRole.emailHint : activeRole.idHint}
                    value={identifier}
                    disabled={otpStep}
                    onChange={e => setIdentifier(e.target.value)}
                    onFocus={() => setFocusField("identifier")}
                    onBlur={() => setFocusField(null)}
                    style={{ ...fieldStyle("identifier"), paddingLeft: 38, opacity: otpStep ? 0.7 : 1 }}
                  />
                </div>
              </div>

              <div className="login-glide-left" style={{ animationDelay: "320ms" }}>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[12px] font-bold uppercase tracking-wider" style={{ color: t.textSecondary }}>Password</label>
                  <button type="button" className="text-[12px] font-semibold hover:underline cursor-pointer" style={{ color: GOLD }}>
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200"
                    style={{ color: focusField === "pass" ? GOLD : t.textMuted }}
                  />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={pass}
                    disabled={otpStep}
                    onChange={e => setPass(e.target.value)}
                    onFocus={() => setFocusField("pass")}
                    onBlur={() => setFocusField(null)}
                    style={{ ...fieldStyle("pass"), paddingLeft: 38, paddingRight: 42, opacity: otpStep ? 0.7 : 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-all duration-200 hover:scale-110 cursor-pointer"
                    style={{ color: t.textMuted }}
                  >
                    {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {otpStep && !otpExpired && (
                <div
                  className="rounded-sm p-3.5 space-y-3 login-glide-left"
                  style={{ background: t.bgInput, border: `1.5px solid ${GOLD}66` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider" style={{ color: t.textPrimary }}>
                      <KeyRound size={14} color={GOLD} />
                      <span>Enter 5-Digit OTP</span>
                    </div>
                    <span
                      className="text-[11.5px] font-mono font-bold"
                      style={{ color: otpSeconds <= 3 ? LIVE_RED : GOLD }}
                    >
                      {otpSeconds}s left
                    </span>
                  </div>

                  <div className="text-[12px]" style={{ color: t.textMuted }}>
                    OTP sent to <span className="font-semibold" style={{ color: t.textPrimary }}>{maskedEmail}</span>
                  </div>

                  <div className="grid grid-cols-5 gap-2.5">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => { otpRefs.current[idx] = el; }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        onPaste={handleOtpPaste}
                        aria-label={`OTP digit ${idx + 1}`}
                        className="h-12 w-full text-center font-mono text-lg font-bold rounded-sm outline-none transition-all duration-150"
                        style={{
                          background: t.bgCard,
                          color: t.textPrimary,
                          border: `1.5px solid ${digit ? GOLD : t.borderStrong}`,
                          boxShadow: digit ? `0 0 0 2px ${GOLD}22` : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {otpStep && otpExpired && (
                <div
                  className="rounded-sm px-3.5 py-2.5 text-[12.5px] font-medium flex items-center gap-2 login-glide-left"
                  style={{ background: "#FEF2F2", color: LIVE_RED, border: `1px solid ${LIVE_RED}30` }}
                >
                  <AlertCircle size={15} className="shrink-0" />
                  <span>OTP timer expired. Click Resend OTP below to get a new code.</span>
                </div>
              )}

              <label className="flex items-center gap-2.5 cursor-pointer select-none w-fit login-glide-left" style={{ animationDelay: "360ms" }}>
                <span
                  onClick={() => setRemember(r => !r)}
                  className="w-[18px] h-[18px] rounded-[3px] flex items-center justify-center shrink-0 transition-all duration-200"
                  style={{ background: remember ? GOLD : "transparent", border: `1.5px solid ${remember ? GOLD : t.borderStrong}` }}
                >
                  {remember && <CheckCircle2 size={13} color={NAVY} />}
                </span>
                <span className="text-[13.5px]" style={{ color: t.textSecondary }} onClick={() => setRemember(r => !r)}>
                  Keep me signed in
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="group/submit relative w-full overflow-hidden font-bold py-3.5 rounded-sm text-[15px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 cursor-pointer flex items-center justify-center gap-2 login-glide-left"
                style={{
                  background: otpStep && !otpExpired ? GOLD : NAVY,
                  color: otpStep && !otpExpired ? NAVY : "#fff",
                  opacity: submitting ? 0.75 : 1,
                  animationDelay: "400ms",
                }}
              >
                <span
                  className="absolute inset-0 scale-x-0 group-hover/submit:scale-x-100 origin-left transition-transform duration-500 ease-out"
                  style={{ background: otpStep && !otpExpired ? "#eab308" : "#1e3a5f" }}
                />
                <span className="relative z-10 flex items-center gap-2">
                  {submitting && (
                    <span
                      className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {submitting
                    ? (otpStep && !otpExpired ? "Verifying..." : "Sending OTP...")
                    : (!otpStep ? "Send OTP" : otpExpired ? "Resend OTP" : "Verify & Login")}
                  {!submitting && <ArrowRight size={16} className="transition-transform duration-300 group-hover/submit:translate-x-1" />}
                </span>
              </button>
            </form>

            <p className="text-center text-[13.5px] mt-5 login-glide-left" style={{ color: t.textMuted, animationDelay: "440ms" }}>
              New student?{" "}
              <button onClick={onRegister} className="font-bold underline hover:opacity-80 transition-opacity cursor-pointer" style={{ color: GOLD }}>Register here</button>
            </p>
            </Card>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shakeX {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        @keyframes flowBack {
          0% { transform: translateX(5px); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: translateX(-4px); opacity: 0; }
        }
        .group\/back:hover .back-flow-1 {
          animation: flowBack 0.9s ease-in-out infinite;
        }
        .group\/back:hover .back-flow-2 {
          animation: flowBack 0.9s ease-in-out infinite;
          animation-delay: 0.2s;
        }
      `}</style>
    </div>
  );
}