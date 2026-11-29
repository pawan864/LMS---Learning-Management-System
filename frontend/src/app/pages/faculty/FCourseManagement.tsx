import { useState } from "react";
import { BookMarked, Plus } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface CourseItem {
  _id: string;
  name: string;
  exam: string;
  modules: number;
  students: number;
  price: string;
  status: "Draft" | "Published";
}

export function FCourseManagement() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: courses, loading, reload } = useLiveCollection<CourseItem>("/api/courses", "courses:changed");
  const [name, setName] = useState("");
  const [exam, setExam] = useState("JEE Main + Advanced");
  const [modules, setModules] = useState("12");
  const [price, setPrice] = useState("₹4,999");
  const [saving, setSaving] = useState(false);

  async function addCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { notify("Course name is required."); return; }
    setSaving(true);
    try {
      await api.post("/api/courses", {
        name: name.trim(),
        exam,
        modules: Number(modules) || 1,
        price,
        status: "Published",
      });
      setName("");
      notify("Course added.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to create course."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(c: CourseItem) {
    const next = c.status === "Published" ? "Draft" : "Published";
    try {
      await api.put(`/api/courses/${c._id}`, { status: next });
      notify(`${c.name} marked ${next}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Update failed."));
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Add / Manage Courses" badge="Faculty" badgeColor={NAVY} />
        <form onSubmit={addCourse} className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Course title (e.g. Rotational Mechanics)"
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <select
            value={exam}
            onChange={(e) => setExam(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>JEE Main + Advanced</option>
            <option>NEET UG</option>
            <option>CUET UG</option>
            <option>GATE</option>
            <option>SSC / Banking</option>
          </select>
          <input
            value={modules}
            onChange={(e) => setModules(e.target.value)}
            type="number"
            min="1"
            placeholder="Modules"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> {saving ? "Saving..." : "Add Course"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Course Catalog (${courses.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading courses...</div>
        ) : courses.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No courses found.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {courses.map((c) => (
              <div key={c._id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BookMarked size={15} color={GOLD} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{c.name}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>
                      {c.exam} · {c.modules} modules · {c.students} students · {c.price}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void toggleStatus(c)}
                  className="px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer"
                  style={{
                    background: c.status === "Published" ? "#F0FDF4" : "#FFFBEB",
                    color: c.status === "Published" ? "#15803D" : "#B45309",
                  }}
                >
                  {c.status}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
