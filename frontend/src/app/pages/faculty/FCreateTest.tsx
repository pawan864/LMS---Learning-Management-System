import { useState } from "react";
import {
  Plus, Trash2, Clock, Maximize, Eye, PlayCircle, Save,
  ChevronDown, ChevronUp, AlertTriangle, RefreshCcw, Settings2, CheckCircle2,
} from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";

type Option = { id: string; text: string };
type Question = {
  id: string;
  text: string;
  options: Option[];
  correct: string;
  marks: number;
  negMarks: number;
  subject: string;
};

const emptyQuestion = (): Question => ({
  id: crypto.randomUUID(),
  text: "",
  options: [
    { id: crypto.randomUUID(), text: "" },
    { id: crypto.randomUUID(), text: "" },
    { id: crypto.randomUUID(), text: "" },
    { id: crypto.randomUUID(), text: "" },
  ],
  correct: "",
  marks: 4,
  negMarks: 1,
  subject: "Physics",
});

export function FCreateTest() {
  const { t } = useTheme();
  const [step, setStep] = useState<"details" | "questions" | "proctoring" | "review">("details");

  // Test details
  const [title, setTitle] = useState("");
  const [pattern, setPattern] = useState("JEE Main");
  const [durationMins, setDurationMins] = useState(180);
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");

  // Questions
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [expanded, setExpanded] = useState<string | null>(questions[0]?.id ?? null);

  // Proctoring settings — real exam-platform style
  const [fullscreenLock, setFullscreenLock] = useState(true);
  const [blockTabSwitch, setBlockTabSwitch] = useState(true);
  const [maxTabSwitches, setMaxTabSwitches] = useState(3);
  const [autoSubmitOnViolation, setAutoSubmitOnViolation] = useState(true);
  const [allowResume, setAllowResume] = useState(true);
  const [resumeWindowMins, setResumeWindowMins] = useState(15);
  const [disableCopyPaste, setDisableCopyPaste] = useState(true);
  const [showTimerToStudent, setShowTimerToStudent] = useState(true);
  const [warningBeforeAutoSubmitSecs, setWarningBeforeAutoSubmitSecs] = useState(60);

  const totalMarks = questions.reduce((s, q) => s + (Number(q.marks) || 0), 0);

  const steps = [
    { id: "details", label: "Test Details" },
    { id: "questions", label: "Questions" },
    { id: "proctoring", label: "Exam Rules" },
    { id: "review", label: "Review & Publish" },
  ] as const;

  function addQuestion() {
    const q = emptyQuestion();
    setQuestions(prev => [...prev, q]);
    setExpanded(q.id);
  }

  function removeQuestion(id: string) {
    setQuestions(prev => prev.filter(q => q.id !== id));
  }

  function updateQuestion(id: string, patch: Partial<Question>) {
    setQuestions(prev => prev.map(q => (q.id === id ? { ...q, ...patch } : q)));
  }

  function updateOption(qId: string, optId: string, text: string) {
    setQuestions(prev =>
      prev.map(q =>
        q.id === qId
          ? { ...q, options: q.options.map(o => (o.id === optId ? { ...o, text } : o)) }
          : q
      )
    );
  }

  const stepIndex = steps.findIndex(s => s.id === step);

  return (
    <div className="space-y-3">
      {/* Progress bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          {steps.map((s, i) => {
            const active = s.id === step;
            const done = i < stepIndex;
            return (
              <div key={s.id} className="flex items-center flex-1">
                <button
                  onClick={() => setStep(s.id)}
                  className="flex items-center gap-2 transition-all duration-200"
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-all duration-200"
                    style={{
                      background: active ? NAVY : done ? "#15803D" : t.bgInput,
                      color: active || done ? "#fff" : t.textMuted,
                      boxShadow: active ? "0 0 0 3px rgba(30,58,110,0.15)" : "none",
                    }}
                  >
                    {done ? <CheckCircle2 size={14} /> : i + 1}
                  </div>
                  <span
                    className="text-[12px] font-semibold hidden sm:block"
                    style={{ color: active ? t.textPrimary : t.textMuted }}
                  >
                    {s.label}
                  </span>
                </button>
                {i < steps.length - 1 && (
                  <div
                    className="flex-1 h-[2px] mx-2 rounded transition-colors duration-300"
                    style={{ background: done ? "#15803D" : t.divider }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* STEP 1: Details */}
      {step === "details" && (
        <Card className="p-4 space-y-3">
          <SectionHead title="Test Details" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: t.textMuted }}>
                Test Title
              </label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. JEE Main Full Test — Paper 6"
                className="w-full mt-1 px-3 py-2 rounded-sm text-[13px] outline-none transition-colors duration-200 focus:ring-2"
                style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: t.textMuted }}>
                Exam Pattern
              </label>
              <select
                value={pattern}
                onChange={e => setPattern(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-sm text-[13px] outline-none"
                style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
              >
                <option>JEE Main</option>
                <option>JEE Advanced</option>
                <option>NEET</option>
                <option>Subject Test</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: t.textMuted }}>
                Duration (minutes)
              </label>
              <div className="flex items-center gap-2 mt-1">
                <Clock size={16} color={GOLD} />
                <input
                  type="number"
                  min={1}
                  value={durationMins}
                  onChange={e => setDurationMins(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-sm text-[13px] outline-none"
                  style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: t.textMuted }}>
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-sm text-[13px] outline-none"
                style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: t.textMuted }}>
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-sm text-[13px] outline-none"
                style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <ActionBtn gold onClick={() => setStep("questions")}>
              Next: Add Questions
            </ActionBtn>
          </div>
        </Card>
      )}

      {/* STEP 2: Questions */}
      {step === "questions" && (
        <div className="space-y-2">
          <Card className="p-3 flex items-center justify-between">
            <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>
              {questions.length} Questions · {totalMarks} Total Marks
            </div>
            <ActionBtn small onClick={addQuestion}>
              <Plus size={13} /> Add Question
            </ActionBtn>
          </Card>

          {questions.map((q, idx) => {
            const isOpen = expanded === q.id;
            return (
              <Card key={q.id} className="transition-all duration-200">
                <button
                  onClick={() => setExpanded(isOpen ? null : q.id)}
                  className="w-full flex items-center justify-between p-3"
                >
                  <div className="flex items-center gap-2 text-left">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                      style={{ background: "#EFF6FF", color: "#1D4ED8" }}
                    >
                      {idx + 1}
                    </div>
                    <span className="text-[12px] font-medium truncate max-w-[240px]" style={{ color: t.textPrimary }}>
                      {q.text || "Untitled question"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        removeQuestion(q.id);
                      }}
                      className="p-1 rounded transition-colors duration-200 hover:bg-red-50"
                    >
                      <Trash2 size={14} color="#DC2626" />
                    </button>
                    {isOpen ? <ChevronUp size={16} color={t.textMuted} /> : <ChevronDown size={16} color={t.textMuted} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-3 pb-3 space-y-3 border-t" style={{ borderColor: t.divider }}>
                    <div className="pt-3">
                      <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: t.textMuted }}>
                        Question
                      </label>
                      <textarea
                        value={q.text}
                        onChange={e => updateQuestion(q.id, { text: e.target.value })}
                        rows={2}
                        placeholder="Type the question here..."
                        className="w-full mt-1 px-3 py-2 rounded-sm text-[13px] outline-none resize-none"
                        style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => (
                        <label
                          key={opt.id}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-sm transition-colors duration-200"
                          style={{
                            border: `1px solid ${q.correct === opt.id ? "#15803D" : t.border}`,
                            background: q.correct === opt.id ? "#F0FDF4" : t.bgCard,
                          }}
                        >
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correct === opt.id}
                            onChange={() => updateQuestion(q.id, { correct: opt.id })}
                          />
                          <span className="text-[11px] font-bold shrink-0" style={{ color: t.textMuted }}>
                            {String.fromCharCode(65 + oi)}
                          </span>
                          <input
                            value={opt.text}
                            onChange={e => updateOption(q.id, opt.id, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                            className="flex-1 text-[12px] outline-none bg-transparent"
                            style={{ color: t.textPrimary }}
                          />
                        </label>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold uppercase" style={{ color: t.textMuted }}>
                          Subject
                        </label>
                        <select
                          value={q.subject}
                          onChange={e => updateQuestion(q.id, { subject: e.target.value })}
                          className="w-full mt-1 px-2 py-1.5 rounded-sm text-[12px] outline-none"
                          style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                        >
                          <option>Physics</option>
                          <option>Chemistry</option>
                          <option>Mathematics</option>
                          <option>Biology</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase" style={{ color: t.textMuted }}>
                          Marks
                        </label>
                        <input
                          type="number"
                          value={q.marks}
                          onChange={e => updateQuestion(q.id, { marks: Number(e.target.value) })}
                          className="w-full mt-1 px-2 py-1.5 rounded-sm text-[12px] outline-none"
                          style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase" style={{ color: t.textMuted }}>
                          Negative Marks
                        </label>
                        <input
                          type="number"
                          value={q.negMarks}
                          onChange={e => updateQuestion(q.id, { negMarks: Number(e.target.value) })}
                          className="w-full mt-1 px-2 py-1.5 rounded-sm text-[12px] outline-none"
                          style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}

          <div className="flex justify-between pt-1">
            <ActionBtn onClick={() => setStep("details")}>Back</ActionBtn>
            <ActionBtn gold onClick={() => setStep("proctoring")}>
              Next: Exam Rules
            </ActionBtn>
          </div>
        </div>
      )}

      {/* STEP 3: Proctoring / Exam-platform rules */}
      {step === "proctoring" && (
        <Card className="p-4 space-y-4">
          <SectionHead title="Exam Rules & Proctoring" badge="Live Exam Behaviour" badgeColor="#C2410C" />
          <p className="text-[12px]" style={{ color: t.textMuted }}>
            These settings control how the test behaves for students — just like a real exam platform.
          </p>

          <ToggleRow
            icon={Maximize}
            iconColor="#7C3AED"
            title="Force Fullscreen Mode"
            desc="Student's browser is locked to fullscreen. Exiting fullscreen is treated as a violation."
            checked={fullscreenLock}
            onChange={setFullscreenLock}
            t={t}
          />

          <ToggleRow
            icon={Eye}
            iconColor="#C2410C"
            title="Block / Monitor Tab Switching"
            desc="Detects when a student switches tabs or minimizes the window during the test."
            checked={blockTabSwitch}
            onChange={setBlockTabSwitch}
            t={t}
          >
            {blockTabSwitch && (
              <div className="flex items-center gap-2 mt-2 pl-1">
                <span className="text-[11px]" style={{ color: t.textMuted }}>
                  Allowed tab switches before action:
                </span>
                <input
                  type="number"
                  min={0}
                  value={maxTabSwitches}
                  onChange={e => setMaxTabSwitches(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded-sm text-[12px] outline-none"
                  style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                />
              </div>
            )}
          </ToggleRow>

          <ToggleRow
            icon={AlertTriangle}
            iconColor="#DC2626"
            title="Auto-Submit on Violation"
            desc="If violation limit is crossed (tab switches / fullscreen exits), the test auto-submits."
            checked={autoSubmitOnViolation}
            onChange={setAutoSubmitOnViolation}
            t={t}
          >
            {autoSubmitOnViolation && (
              <div className="flex items-center gap-2 mt-2 pl-1">
                <span className="text-[11px]" style={{ color: t.textMuted }}>
                  Warning shown for:
                </span>
                <input
                  type="number"
                  min={0}
                  value={warningBeforeAutoSubmitSecs}
                  onChange={e => setWarningBeforeAutoSubmitSecs(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded-sm text-[12px] outline-none"
                  style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                />
                <span className="text-[11px]" style={{ color: t.textMuted }}>seconds before auto-submit</span>
              </div>
            )}
          </ToggleRow>

          <ToggleRow
            icon={RefreshCcw}
            iconColor="#15803D"
            title="Allow Resume on Disconnect"
            desc="If the student's connection drops or browser crashes, they can resume within a time window (timer keeps running)."
            checked={allowResume}
            onChange={setAllowResume}
            t={t}
          >
            {allowResume && (
              <div className="flex items-center gap-2 mt-2 pl-1">
                <span className="text-[11px]" style={{ color: t.textMuted }}>
                  Resume window:
                </span>
                <input
                  type="number"
                  min={1}
                  value={resumeWindowMins}
                  onChange={e => setResumeWindowMins(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded-sm text-[12px] outline-none"
                  style={{ border: `1px solid ${t.border}`, background: t.bgCard, color: t.textPrimary }}
                />
                <span className="text-[11px]" style={{ color: t.textMuted }}>minutes</span>
              </div>
            )}
          </ToggleRow>

          <ToggleRow
            icon={Settings2}
            iconColor="#1D4ED8"
            title="Disable Copy / Paste / Right-click"
            desc="Prevents copying question text and disables right-click context menu during the test."
            checked={disableCopyPaste}
            onChange={setDisableCopyPaste}
            t={t}
          />

          <ToggleRow
            icon={Clock}
            iconColor={GOLD}
            title="Show Live Timer to Student"
            desc="A countdown timer is visible to the student throughout the test."
            checked={showTimerToStudent}
            onChange={setShowTimerToStudent}
            t={t}
          />

          <div className="flex justify-between pt-2">
            <ActionBtn onClick={() => setStep("questions")}>Back</ActionBtn>
            <ActionBtn gold onClick={() => setStep("review")}>
              Next: Review
            </ActionBtn>
          </div>
        </Card>
      )}

      {/* STEP 4: Review & Publish */}
      {step === "review" && (
        <Card className="p-4 space-y-4">
          <SectionHead title="Review & Publish" />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <SummaryStat label="Questions" value={String(questions.length)} t={t} />
            <SummaryStat label="Total Marks" value={String(totalMarks)} t={t} />
            <SummaryStat label="Duration" value={`${durationMins} min`} t={t} />
            <SummaryStat label="Pattern" value={pattern} t={t} />
          </div>

          <div>
            <div className="text-[12px] font-bold mb-2" style={{ color: t.textPrimary }}>
              {title || "Untitled Test"}
            </div>
            <div className="text-[11px]" style={{ color: t.textMuted }}>
              {startDate && startTime ? `Scheduled for ${startDate} at ${startTime}` : "Start date/time not set"}
            </div>
          </div>

          <div className="rounded-sm p-3" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
            <div className="text-[11px] font-bold uppercase tracking-wide mb-2" style={{ color: t.textMuted }}>
              Exam Rules Summary
            </div>
            <ul className="space-y-1 text-[12px]" style={{ color: t.textPrimary }}>
              <li>• Fullscreen enforced: <b>{fullscreenLock ? "Yes" : "No"}</b></li>
              <li>
                • Tab-switch monitoring: <b>{blockTabSwitch ? `Yes (limit: ${maxTabSwitches})` : "No"}</b>
              </li>
              <li>• Auto-submit on violation: <b>{autoSubmitOnViolation ? "Yes" : "No"}</b></li>
              <li>
                • Resume allowed: <b>{allowResume ? `Yes (within ${resumeWindowMins} min)` : "No"}</b>
              </li>
              <li>• Copy/paste disabled: <b>{disableCopyPaste ? "Yes" : "No"}</b></li>
              <li>• Timer visible to student: <b>{showTimerToStudent ? "Yes" : "No"}</b></li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-2 pt-2">
            <ActionBtn onClick={() => setStep("proctoring")}>Back</ActionBtn>
            <div className="flex gap-2">
              <ActionBtn>
                <Save size={13} /> Save as Draft
              </ActionBtn>
              <ActionBtn gold onClick={async () => {
                try {
                  const { api } = await import("../../lib/api");
                  await api.post("/api/tests", {
                    title: title || "Untitled Test",
                    pattern,
                    minutes: durationMins,
                    marks: totalMarks,
                    questionsCount: questions.length,
                    startDate,
                    startTime,
                    questions,
                    rules: { fullscreenLock, blockTabSwitch, maxTabSwitches, autoSubmitOnViolation, allowResume, resumeWindowMins, disableCopyPaste, showTimerToStudent },
                  });
                  alert("Test published successfully!");
                  setStep("details"); // reset
                } catch (e: any) {
                  alert(e.response?.data?.error || "Failed to publish test");
                }
              }}>
                <PlayCircle size={13} /> Publish Test
              </ActionBtn>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  iconColor,
  title,
  desc,
  checked,
  onChange,
  t,
  children,
}: {
  icon: any;
  iconColor: string;
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  t: any;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-sm transition-colors duration-200" style={{ border: `1px solid ${t.border}` }}>
      <div
        className="w-8 h-8 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-110"
        style={{ background: `${iconColor}14` }}
      >
        <Icon size={16} color={iconColor} />
      </div>
      <div className="flex-1">
        <div className="text-[13px] font-semibold" style={{ color: t.textPrimary }}>
          {title}
        </div>
        <div className="text-[11px] mt-0.5" style={{ color: t.textMuted }}>
          {desc}
        </div>
        {children}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className="w-10 h-5.5 rounded-full relative shrink-0 transition-colors duration-200"
        style={{ background: checked ? "#15803D" : t.bgInput, width: 40, height: 22 }}
      >
        <span
          className="absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white transition-all duration-200"
          style={{ left: checked ? 20 : 2 }}
        />
      </button>
    </div>
  );
}

function SummaryStat({ label, value, t }: { label: string; value: string; t: any }) {
  return (
    <div className="text-center p-2.5 rounded-sm transition-transform duration-200 hover:scale-105" style={{ background: t.bgInput }}>
      <div className="text-[15px] font-bold" style={{ color: t.textPrimary }}>
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wide" style={{ color: t.textMuted }}>
        {label}
      </div>
    </div>
  );
}