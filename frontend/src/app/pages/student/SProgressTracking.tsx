import { useState } from "react";
import { Activity, Clock, Award, Plus } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface CourseProgressItem {
  _id: string;
  courseName?: string;
  subject?: string;
  completedLessons?: number;
  totalLessons?: number;
  progress?: number;
}

interface StudyLog {
  _id: string;
  subject: string;
  hours: number;
  date?: string;
}

interface ExamResultItem {
  _id: string;
  examName?: string;
  subject?: string;
  score?: number;
  maxScore?: number;
}

export function SProgressTracking() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: progressList } = useLiveCollection<CourseProgressItem>("/api/course-progress", "course-progress:changed");
  const { data: studyLogs, reload: reloadLogs } = useLiveCollection<StudyLog>("/api/course-progress/study-hours", "study-hours:changed");
  const { data: examResults } = useLiveCollection<ExamResultItem>("/api/exam-results", "exam-results:changed");

  const [subject, setSubject] = useState("Physics");
  const [hours, setHours] = useState("1.5");
  const [saving, setSaving] = useState(false);

  const totalHours = studyLogs.reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
  const avgProgress = progressList.length
    ? Math.round(progressList.reduce((acc, p) => acc + (p.progress ?? 0), 0) / progressList.length)
    : 0;

  async function logHours(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(hours);
    if (!num || num <= 0) { notify("Enter valid study hours."); return; }
    setSaving(true);
    try {
      await api.post("/api/course-progress/study-hours", { subject, hours: num });
      notify(`Logged ${num} hrs for ${subject}.`);
      reloadLogs();
    } catch (err) {
      notify(getErrorMessage(err, "Could not log study hours."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard icon={Activity} label="Avg Syllabus Progress" value={`${avgProgress}%`} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Clock} label="Logged Study Hours" value={`${totalHours.toFixed(1)}h`} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={Award} label="Tests Recorded" value={String(examResults.length)} color="#15803D" bg="#F0FDF4" />
      </div>

      <Card className="p-4">
        <SectionHead title="Log Today's Study Hours" />
        <form onSubmit={logHours} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>Physics</option>
            <option>Chemistry</option>
            <option>Mathematics</option>
            <option>Biology</option>
            <option>General Aptitude</option>
          </select>
          <input
            type="number"
            step="0.5"
            min="0.5"
            max="16"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="Hours"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={14} /> {saving ? "Saving..." : "Log Study Session"}
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <SectionHead title="Subject-Wise Course Progress" />
          <div className="p-4 space-y-3">
            {progressList.length === 0 ? (
              <div className="text-xs text-center py-4" style={{ color: t.textMuted }}>No course progress records yet.</div>
            ) : progressList.map((p) => {
              const pct = p.progress ?? (p.totalLessons ? Math.round(((p.completedLessons ?? 0) / p.totalLessons) * 100) : 0);
              return (
                <div key={p._id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold" style={{ color: t.textPrimary }}>{p.courseName || p.subject || "Course"}</span>
                    <span className="font-mono font-bold" style={{ color: GOLD }}>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: t.bgInput }}>
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: GOLD }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <SectionHead title="Recent Study Log" />
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {studyLogs.length === 0 ? (
              <div className="p-6 text-xs text-center" style={{ color: t.textMuted }}>No study sessions logged yet.</div>
            ) : studyLogs.slice(0, 8).map((s) => (
              <div key={s._id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: t.textPrimary }}>{s.subject}</span>
                <span className="font-mono font-bold" style={{ color: GOLD }}>{s.hours} hrs</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
