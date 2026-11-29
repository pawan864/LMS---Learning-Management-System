import type { FormEvent, CSSProperties } from "react";
import { useState } from "react";
import { Check, ArrowLeft, Gift, Eye, EyeOff, AlertCircle, Star, Users, BookOpen, TrendingUp, ShieldCheck } from "lucide-react";
import { Card } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth, toAuthUser, saveToken, BackendUser } from "../../lib/auth";
import { api, getErrorMessage } from "../../lib/api";

type FormState = { name: string; email: string; phone: string; password: string; exam: string };
type FormErrors = Partial<Record<keyof FormState, string>>;

function validateField(key: keyof FormState, value: string): string | undefined {
  switch (key) {
    case "name":
      if (!value.trim()) return "Full name is required";
      if (value.trim().length < 3) return "Name must be at least 3 characters";
      return undefined;
    case "email":
      if (!value.trim()) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
      return undefined;
    case "phone":
      if (!value.trim()) return "WhatsApp number is required";
      if (!/^\+?\d{10,13}$/.test(value.replace(/[\s-]/g, ""))) return "Enter a valid phone number";
      return undefined;
    case "password":
      if (!value) return "Password is required";
      if (value.length < 8) return "Password must be at least 8 characters";
      if (!/[A-Z]/.test(value) || !/[0-9]/.test(value)) return "Include an uppercase letter and a number";
      return undefined;
    case "exam":
      if (!value) return "Please select your target exam";
      return undefined;
    default:
      return undefined;
  }
}

const STATS = [
  { icon: Users, label: "Students Enrolled", value: "25,000+" },
  { icon: TrendingUp, label: "Selection Rate", value: "94%" },
  { icon: BookOpen, label: "Expert Faculty", value: "120+" },
];

const FEATURES = [
  "Live + recorded classes from top faculty",
  "Weekly mock tests with AI-based analysis",
  "Personal mentor for doubt resolution",
  "Study material updated every session",
];

export function RegisterPage({ onLogin, onBack }: { onLogin: () => void; onBack?: () => void }) {
  const { t } = useTheme();
  const { login } = useAuth();
  const [form, setForm] = useState<FormState>({ name: "", email: "", phone: "", password: "", exam: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [backHover, setBackHover] = useState(false);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const f = (k: keyof FormState) => (v: string) => {
    setForm(p => ({ ...p, [k]: v }));
    if (touched[k]) {
      setErrors(prev => ({ ...prev, [k]: validateField(k, v) }));
    }
  };

  const handleBlur = (k: keyof FormState) => () => {
    setTouched(prev => ({ ...prev, [k]: true }));
    setErrors(prev => ({ ...prev, [k]: validateField(k, form[k]) }));
  };

  const inputStyle = (hasError: boolean): CSSProperties => ({
    background: t.bgInput,
    border: `1px solid ${hasError ? "#DC2626" : t.borderStrong}`,
    color: t.textPrimary,
    borderRadius: 2,
    outline: "none",
    width: "100%",
    padding: "9px 11px",
    fontSize: 13,
    transition: "border-color 180ms ease, box-shadow 180ms ease",
    boxShadow: hasError ? "0 0 0 3px rgba(220,38,38,0.08)" : "none",
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const keys: (keyof FormState)[] = ["name", "email", "phone", "password", "exam"];
    const newErrors: FormErrors = {};
    keys.forEach(k => {
      const err = validateField(k, form[k]);
      if (err) newErrors[k] = err;
    });
    setTouched({ name: true, email: true, phone: true, password: true, exam: true });
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      // 1. Create the account
      await api.post("/api/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        role: "student",
        contact: form.phone,
        batch: form.exam,
      });

      // 2. Register doesn't return a token, so log in immediately after
      //    to get one and put the user straight into their dashboard.
      const res = await api.post<{ token: string; user: BackendUser }>("/api/auth/login", {
        identifier: form.email,
        password: form.password,
      });
      saveToken(res.data.token);

      setSubmitting(false);
      setDone(true);
      setTimeout(() => login(toAuthUser(res.data.user, { batch: form.exam })), 1500);
    } catch (err) {
      setSubmitting(false);
      const message = getErrorMessage(err, "Registration failed. Please try again.");
      // Surface "Email already registered" (409) on the email field specifically
      if (message.toLowerCase().includes("email")) {
        setErrors(prev => ({ ...prev, email: message }));
        setTouched(prev => ({ ...prev, email: true }));
      } else {
        setErrors(prev => ({ ...prev, name: message }));
      }
    }
  }

  return (
    <div className="h-dvh overflow-hidden overscroll-none" style={{ background: t.bgPage }}>
      <style>{`
        @keyframes gradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes promoPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,175,55,0.35); }
          50% { box-shadow: 0 0 0 6px rgba(212,175,55,0); }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeSlideInLeft {
          from { opacity: 0; transform: translateX(-16px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      <div className="h-full grid grid-rows-[minmax(0,1fr)] lg:grid-cols-2">
        {/* LEFT: marketing / content panel */}
        <div
          className="hidden lg:flex h-full min-h-0 flex-col justify-center px-14 py-10 relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${NAVY}, #0B1730)` }}
        >
          {/* morphing organic glow blobs + rising golden sparks */}
          <div className="register-blob-morph pointer-events-none" style={{ position: "absolute", top: -70, right: -70, width: 270, height: 270, background: `radial-gradient(circle, ${GOLD}28, transparent 70%)` }} />
          <div className="register-blob-morph pointer-events-none" style={{ position: "absolute", bottom: -90, left: -50, width: 310, height: 310, background: `radial-gradient(circle, ${GOLD}1E, transparent 70%)`, animationDelay: "-4s" }} />
          <div className="register-blob-morph pointer-events-none" style={{ position: "absolute", top: "42%", left: "58%", width: 210, height: 210, background: "radial-gradient(circle, rgba(96,165,250,0.14), transparent 70%)", animationDelay: "-7s" }} />
          {[
            { left: "16%", bottom: "18%", delay: "0s", size: 6 },
            { left: "34%", bottom: "10%", delay: "1.3s", size: 4 },
            { left: "62%", bottom: "22%", delay: "2.4s", size: 5 },
            { left: "80%", bottom: "14%", delay: "0.7s", size: 4 },
            { left: "48%", bottom: "26%", delay: "3.1s", size: 6 },
          ].map((s, i) => (
            <span
              key={i}
              className="register-spark pointer-events-none rounded-full"
              style={{
                position: "absolute",
                left: s.left,
                bottom: s.bottom,
                width: s.size,
                height: s.size,
                background: GOLD,
                boxShadow: `0 0 10px ${GOLD}`,
                animationDelay: s.delay,
              }}
            />
          ))}

          <div style={{ position: "relative" }}>
            <div className="flex items-center gap-2 mb-8 group cursor-default register-blur-rise" style={{ animationDelay: "30ms" }}>
              <div
                className="w-9 h-9 rounded flex items-center justify-center font-black text-xs transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105"
                style={{ background: GOLD, color: NAVY, fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                GCW
              </div>
              <div className="text-white font-bold text-sm tracking-wide">GCW ACADEMY</div>
            </div>

            <div
              className="font-black text-3xl leading-tight mb-3 register-blur-rise"
              style={{ color: "#fff", fontFamily: "'Barlow Condensed', sans-serif", animationDelay: "90ms" }}
            >
              Start your journey to<br />
              <span style={{ color: GOLD }}>exam success</span> today
            </div>
            <p className="text-sm mb-8 register-blur-rise" style={{ color: "#94A3B8", maxWidth: 380, animationDelay: "150ms" }}>
              Join thousands of students preparing with India's top mentors, structured courses,
              and real exam-pattern mock tests.
            </p>

            {/* stats row */}
            <div className="grid grid-cols-3 gap-3 mb-9">
              {STATS.map(({ icon: Icon, label, value }, idx) => (
                <div
                  key={label}
                  className="rounded-md p-3 transition-transform duration-300 hover:-translate-y-1 cursor-default register-spring-pop"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", animationDelay: `${210 + idx * 70}ms` }}
                >
                  <Icon size={16} color={GOLD} />
                  <div className="font-black text-lg mt-1.5" style={{ color: "#fff", fontFamily: "'Barlow Condensed', sans-serif" }}>{value}</div>
                  <div className="text-[10px]" style={{ color: "#94A3B8" }}>{label}</div>
                </div>
              ))}
            </div>

            {/* features list */}
            <div className="space-y-2.5 mb-9">
              {FEATURES.map((feat, idx) => (
                <div
                  key={feat}
                  className="flex items-center gap-2.5 group cursor-default transition-transform duration-200 hover:translate-x-1 register-spring-pop"
                  style={{ animationDelay: `${400 + idx * 60}ms` }}
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110" style={{ background: `${GOLD}22` }}>
                    <Check size={11} color={GOLD} />
                  </div>
                  <span className="text-[13px]" style={{ color: "#CBD5E1" }}>{feat}</span>
                </div>
              ))}
            </div>

            {/* testimonial */}
            <div
              className="rounded-md p-4 transition-transform duration-300 hover:-translate-y-0.5 register-blur-rise"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", animationDelay: "580ms" }}
            >
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={12} fill={GOLD} color={GOLD} />)}
              </div>
              <p className="text-[12.5px] italic mb-2" style={{ color: "#CBD5E1" }}>
                "The mock tests felt exactly like the real exam. GCW's mentors helped me stay on track every week."
              </p>
              <div className="text-[11px] font-bold" style={{ color: "#fff" }}>Priya Verma</div>
              <div className="text-[10px]" style={{ color: "#94A3B8" }}>NEET UG, AIR 342</div>
            </div>

            <div className="flex items-center gap-1.5 mt-6 register-blur-rise" style={{ animationDelay: "640ms" }}>
              <ShieldCheck size={13} color={GOLD} />
              <span className="text-[11px]" style={{ color: "#94A3B8" }}>Your data is safe and never shared with third parties</span>
            </div>
          </div>
        </div>

        {/* RIGHT: form panel */}
        <div className="h-full min-h-0 overflow-y-auto overscroll-contain no-scrollbar flex flex-col items-center p-6 lg:p-10 relative">
          {/* Subtle morphing glows on form side */}
          <div
            className="fixed lg:absolute -top-20 right-8 w-72 h-72 pointer-events-none opacity-25 blur-3xl register-blob-morph"
            style={{ background: `radial-gradient(circle, ${GOLD}35, transparent 70%)` }}
          />
          <div
            className="fixed lg:absolute -bottom-24 left-8 w-80 h-80 pointer-events-none opacity-20 blur-3xl register-blob-morph"
            style={{ background: `radial-gradient(circle, ${NAVY}22, transparent 70%)`, animationDelay: "-5s" }}
          />

          <div className="w-full max-w-md my-auto relative z-10">
            {onBack && (
              <div className="register-spring-pop" style={{ animationDelay: "50ms" }}>
                <button
                  onClick={onBack}
                  onMouseEnter={() => setBackHover(true)}
                  onMouseLeave={() => setBackHover(false)}
                  className="text-[12px] font-bold mb-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer"
                  style={{
                    color: backHover ? NAVY : t.textMuted,
                    backgroundColor: "transparent",
                    backgroundImage: backHover
                      ? `linear-gradient(90deg, ${GOLD}, #F5D77A, ${GOLD})`
                      : "none",
                    backgroundSize: "200% 100%",
                    animation: backHover ? "gradientFlow 1.6s ease infinite" : "none",
                    transition: "color 200ms ease, background-color 300ms ease",
                    border: `1px solid ${backHover ? "transparent" : t.borderStrong}`,
                  }}
                >
                  <ArrowLeft size={13} style={{ transform: backHover ? "translateX(-2px)" : "none", transition: "transform 200ms ease" }} />
                  Back to Homepage
                </button>
              </div>
            )}

            {/* Promo card */}
            <div
              className="mb-4 rounded-md p-3 flex items-center gap-3 relative overflow-hidden register-sheen"
              style={{
                background: `linear-gradient(135deg, ${NAVY}, #14213D)`,
                border: `1px solid ${GOLD}`,
                animation: "registerSpringPop 560ms cubic-bezier(0.34, 1.56, 0.64, 1) 100ms both, promoPulse 2.4s ease-in-out 660ms infinite",
              }}
            >
              <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: GOLD }}>
                <Gift size={18} color={NAVY} />
              </div>
              <div>
                <div className="text-[12.5px] font-bold" style={{ color: GOLD }}>
                  Register today: Get 20% off + a free mock test
                </div>
                <div className="text-[11px]" style={{ color: "#CBD5E1" }}>
                  Limited time offer for new students
                </div>
              </div>
            </div>

            <Card className="p-6 register-card-slide" style={{ animationDelay: "140ms" }}>
              <div
                className="h-1 w-full rounded-full mb-5 auth-accent-bar"
                style={{ backgroundImage: `linear-gradient(90deg, ${NAVY}, ${GOLD}, #F5D77A, ${GOLD}, ${NAVY})` }}
              />
              {done ? (
                <div className="text-center py-8" style={{ animation: "fadeSlideIn 400ms ease-out" }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#F0FDF4" }}>
                    <Check size={22} color="#15803D" />
                  </div>
                  <div className="font-black text-xl mb-1" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>
                    ACCOUNT CREATED!
                  </div>
                  <div className="text-sm" style={{ color: t.textMuted }}>Redirecting to your dashboard…</div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-5 register-spring-pop" style={{ animationDelay: "190ms" }}>
                    <div
                      className="w-8 h-8 rounded flex items-center justify-center font-black text-white text-xs"
                      style={{ background: GOLD, fontFamily: "'Barlow Condensed', sans-serif" }}
                    >
                      GCW
                    </div>
                    <div>
                      <div className="font-black text-base" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>
                        CREATE STUDENT ACCOUNT
                      </div>
                      <div className="text-[10px] uppercase tracking-widest" style={{ color: GOLD }}>Free Registration</div>
                    </div>
                  </div>

                  <form onSubmit={submit} className="space-y-3" noValidate>
                    {([
                      ["name", "Full Name", "text", "Arjun Sharma"],
                      ["email", "Email Address", "email", "arjun@example.com"],
                      ["phone", "WhatsApp Number", "tel", "+91 98765 43210"],
                    ] as [keyof FormState, string, string, string][]).map(([k, l, tp, ph], idx) => (
                      <div key={k} className="register-spring-pop" style={{ animationDelay: `${230 + idx * 50}ms` }}>
                        <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
                          {l}
                        </label>
                        <input
                          type={tp}
                          placeholder={ph}
                          value={form[k]}
                          onChange={e => f(k)(e.target.value)}
                          onBlur={handleBlur(k)}
                          style={inputStyle(!!errors[k] && !!touched[k])}
                        />
                        {touched[k] && errors[k] && (
                          <div className="flex items-center gap-1 mt-1 text-[11px]" style={{ color: "#DC2626" }}>
                            <AlertCircle size={12} /> {errors[k]}
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="register-spring-pop" style={{ animationDelay: "380ms" }}>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="Min 8 characters, 1 uppercase, 1 number"
                          value={form.password}
                          onChange={e => f("password")(e.target.value)}
                          onBlur={handleBlur("password")}
                          style={{ ...inputStyle(!!errors.password && !!touched.password), paddingRight: 34 }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(s => !s)}
                          className="absolute right-2 top-1/2 -translate-y-1/2"
                          style={{ color: t.textMuted }}
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {touched.password && errors.password && (
                        <div className="flex items-center gap-1 mt-1 text-[11px]" style={{ color: "#DC2626" }}>
                          <AlertCircle size={12} /> {errors.password}
                        </div>
                      )}
                    </div>

                    <div className="register-spring-pop" style={{ animationDelay: "430ms" }}>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
                        Target Exam
                      </label>
                      <div className="relative">
                        <select
                          value={form.exam}
                          onChange={e => f("exam")(e.target.value)}
                          onBlur={handleBlur("exam")}
                          style={inputStyle(!!errors.exam && !!touched.exam)}
                        >
                          <option value="" disabled>Select your target</option>
                          {["JEE Main + Advanced", "NEET UG", "CUET UG", "GATE", "SSC / Banking / Railways", "Campus Placement Prep"].map(x => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      </div>
                      {touched.exam && errors.exam && (
                        <div className="flex items-center gap-1 mt-1 text-[11px]" style={{ color: "#DC2626" }}>
                          <AlertCircle size={12} /> {errors.exam}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full font-bold py-2.5 rounded-sm text-sm transition-all duration-300 hover:opacity-95 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center justify-center gap-2 register-spring-pop"
                      style={{
                        background: GOLD,
                        color: NAVY,
                        opacity: submitting ? 0.7 : 1,
                        cursor: submitting ? "not-allowed" : "pointer",
                        animationDelay: "480ms",
                      }}
                    >
                      {submitting ? "Creating account…" : "Create My Account →"}
                    </button>
                  </form>

                  <p className="text-center text-[12px] mt-3 register-spring-pop" style={{ color: t.textMuted, animationDelay: "520ms" }}>
                    Already registered?{" "}
                    <button onClick={onLogin} className="font-semibold underline" style={{ color: GOLD }}>
                      Sign in
                    </button>
                  </p>
                </>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}