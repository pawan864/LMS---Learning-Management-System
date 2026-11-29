import { BookOpen, Play, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Progress { _id: string; subject: string; faculty: string; chapters: number; done: number; attendancePct: number; nextTopic: string; nextClass: string; color: string; bg: string; }
interface StudyHour { _id: string; day: string; hrs: number; }

export function SCourses() {
  const { t } = useTheme();
  const { data: courses, loading } = useLiveCollection<Progress>("/api/course-progress", "course-progress:changed");
  const { data: studyHours, loading: loadingHrs } = useLiveCollection<StudyHour>("/api/course-progress/study-hours");

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>MY ENROLLED COURSES</h2>
      </div>
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : courses.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No enrolled courses found yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {courses.map(c => (
            <Card key={c._id} className="overflow-hidden">
              <div className="h-1.5 w-full" style={{ background: c.color }} />
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-9 h-9 rounded-sm flex items-center justify-center" style={{ background: c.bg }}>
                    <BookOpen size={17} style={{ color: c.color }} />
                  </div>
                  <div>
                    <div className="font-black text-[15px]" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>{c.subject}</div>
                    <div className="text-[10px]" style={{ color: t.textMuted }}>{c.faculty}</div>
                  </div>
                </div>
                <div className="text-[11px] mb-1 font-medium" style={{ color: t.textSecondary }}>Next: {c.nextTopic}</div>
                <div className="h-1.5 rounded-full mb-1" style={{ background: t.border }}>
                  <div className="h-full rounded-full" style={{ width: `${c.chapters ? Math.round(c.done / c.chapters * 100) : 0}%`, background: c.color }} />
                </div>
                <div className="flex justify-between text-[10px] mb-3" style={{ color: t.textMuted }}>
                  <span>{c.done}/{c.chapters} chapters</span><span>Attendance: {c.attendancePct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px]" style={{ color: t.textMuted }}><Clock size={11} />{c.nextClass}</div>
                  <ActionBtn gold small onClick={() => window.open("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "_blank")}><Play size={10} /> Continue</ActionBtn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Card>
        <SectionHead title="Weekly Study Progress" />
        <div className="p-4">
          {loadingHrs ? (
            <div className="text-center text-[12px] py-10" style={{ color: t.textMuted }}>Loading…</div>
          ) : studyHours.length === 0 ? (
            <div className="text-center text-[12px] py-10" style={{ color: t.textMuted }}>No study hours logged yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={studyHours}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                <XAxis dataKey="day" tick={{ fill: t.textMuted, fontSize: 11 }} />
                <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} />
                <Tooltip contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, color: t.textPrimary, fontSize: 12 }} />
                <Bar dataKey="hrs" fill={GOLD} name="Study Hours" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}