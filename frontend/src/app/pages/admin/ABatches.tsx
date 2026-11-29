import { Plus } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Batch {
  _id: string; name: string; exam: string; students: number; capacity: number;
  faculty: string; started: string; status: "Active" | "Inactive";
}

export function ABatches() {
  const { t } = useTheme();
  const { data: batches, loading, reload } = useLiveCollection<Batch>("/api/batches", "batches:changed");

  async function createBatch() {
    const name = window.prompt("Batch name?");
    if (!name) return;
    const exam = window.prompt("Exam (e.g. JEE Advanced)?") || "";
    const capacity = Number(window.prompt("Capacity?") || "0");
    const faculty = window.prompt("Faculty (e.g. Verma · Iyer)?") || "";
    const started = window.prompt("Start month (e.g. Jul 2026)?") || "";
    try {
      await api.post("/api/batches", { name, exam, capacity, faculty, started, students: 0, status: "Active" });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to create batch."));
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>BATCH MANAGEMENT</h2>
        <ActionBtn gold small onClick={createBatch}><Plus size={11} /> Create Batch</ActionBtn>
      </div>
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : batches.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No batches yet. Create one to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {batches.map((b) => (
            <Card key={b._id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-black text-[14px]" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>{b.name}</div>
                  <div className="text-[11px]" style={{ color: GOLD }}>{b.exam}</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: "#15803D", background: "#F0FDF4" }}>{b.status}</span>
              </div>
              <div className="h-1.5 rounded-full mb-1" style={{ background: t.border }}>
                <div className="h-full rounded-full" style={{ width: `${b.capacity ? (b.students / b.capacity) * 100 : 0}%`, background: b.students === b.capacity ? LIVE_RED : GOLD }} />
              </div>
              <div className="flex justify-between text-[10px] mb-2" style={{ color: t.textMuted }}>
                <span>{b.students}/{b.capacity} students</span><span>Since {b.started}</span>
              </div>
              <div className="text-[10px] mb-3" style={{ color: t.textMuted }}>Faculty: {b.faculty}</div>
              <div className="flex gap-1.5"><ActionBtn small>View</ActionBtn><ActionBtn small>Edit</ActionBtn></div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}