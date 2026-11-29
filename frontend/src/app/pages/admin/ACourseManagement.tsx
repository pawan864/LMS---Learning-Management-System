import { Plus, BookMarked, Layers, Users, IndianRupee } from "lucide-react";
import { Card, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Course {
  _id: string; name: string; exam: string; modules: number; students: number; price: string; status: "Draft" | "Published";
}

export function ACourseManagement() {
  const { t } = useTheme();
  const { data: courses, loading, reload } = useLiveCollection<Course>("/api/courses", "courses:changed");

  async function createCourse() {
    const name = window.prompt("Course name?");
    if (!name) return;
    const exam = window.prompt("Exam?") || "";
    const modules = Number(window.prompt("Number of modules?") || "0");
    const price = window.prompt("Price (e.g. ₹85,000)?") || "";
    try {
      await api.post("/api/courses", { name, exam, modules, price, students: 0, status: "Draft" });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to create course.")); }
  }

  const publishedCount = courses.filter(c => c.status === "Published").length;
  const totalEnrolled = courses.reduce((s, c) => s + c.students, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={BookMarked} label="Total Courses" value={String(courses.length)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={Layers} label="Published" value={String(publishedCount)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Users} label="Total Enrolled" value={String(totalEnrolled)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={IndianRupee} label="Total Courses Tracked" value={String(courses.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>COURSE MANAGEMENT</h2>
        <ActionBtn gold small onClick={createCourse}><Plus size={11} /> Create Course</ActionBtn>
      </div>

      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : courses.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No courses yet. Create one to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {courses.map((c) => (
            <Card key={c._id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-black text-[14px]" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>{c.name}</div>
                  <div className="text-[11px]" style={{ color: GOLD }}>{c.exam}</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: c.status === "Published" ? "#15803D" : "#92400E", background: c.status === "Published" ? "#F0FDF4" : "#FFFBEB" }}>{c.status}</span>
              </div>
              <div className="flex justify-between text-[11px] mb-3" style={{ color: t.textMuted }}>
                <span>{c.modules} modules</span>
                <span>{c.students} students</span>
                <span className="font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{c.price}</span>
              </div>
              <div className="flex gap-1.5"><ActionBtn small>View</ActionBtn><ActionBtn small>Edit</ActionBtn></div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}