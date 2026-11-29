import { BookMarked, Layers, IndianRupee } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Course { _id: string; name: string; exam: string; modules: number; price: string; status: "Draft" | "Published"; }

export function SCourseCatalog() {
  const { t } = useTheme();
  const { data: courses, loading } = useLiveCollection<Course>("/api/courses", "courses:changed");
  const published = courses.filter(c => c.status === "Published");

  return (
    <div className="space-y-3">
      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>COURSE CATALOG</h2>
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : published.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No courses published yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {published.map((c) => (
            <Card key={c._id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-black text-[14px]" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>{c.name}</div>
                  <div className="text-[11px]" style={{ color: GOLD }}>{c.exam}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] mb-3" style={{ color: t.textMuted }}>
                <span className="flex items-center gap-1"><Layers size={11} /> {c.modules} modules</span>
                <span className="flex items-center gap-1 font-bold" style={{ color: t.textPrimary, fontFamily: "'JetBrains Mono', monospace" }}><IndianRupee size={11} /> {c.price.replace("₹", "")}</span>
              </div>
              <ActionBtn gold small onClick={() => alert(`Detailed syllabus for ${c.title} will be available shortly.`)}><BookMarked size={11} /> View Details</ActionBtn>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}