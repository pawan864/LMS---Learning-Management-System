import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface StudentUser { _id: string; name: string; uid?: string; batch?: string; email?: string; status?: string; feeStatus?: string; }
interface FacultyUser { _id: string; name: string; uid?: string; subject?: string; batches?: number; status?: string; }

export function AUsers() {
  const { t } = useTheme();
  const [tab, setTab] = useState<"students" | "faculty">("students");
  const [query, setQuery] = useState("");

  const { data: students, loading: loadingS, reload: reloadS } = useLiveCollection<StudentUser>("/api/students", "students:changed");
  const { data: faculty, loading: loadingF, reload: reloadF } = useLiveCollection<FacultyUser>("/api/faculty", "faculty:changed");

  async function addUser() {
    const name = window.prompt(`New ${tab === "students" ? "student" : "faculty"} name?`);
    if (!name) return;
    try {
      if (tab === "students") {
        await api.post("/api/students", { name, status: "Active" });
        reloadS();
      } else {
        await api.post("/api/faculty", { name, status: "Active" });
        reloadF();
      }
    } catch (err) { alert(getErrorMessage(err, "Failed to add user.")); }
  }

  async function removeStudent(id: string) {
    if (!window.confirm("Remove this student?")) return;
    try { await api.delete(`/api/students/${id}`); reloadS(); }
    catch (err) { alert(getErrorMessage(err, "Failed to remove.")); }
  }

  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));
  const loading = tab === "students" ? loadingS : loadingF;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2">
          {(["students", "faculty"] as const).map(tb => (
            <button key={tb} onClick={() => setTab(tb)} className="px-4 py-1.5 rounded-sm text-[12px] font-bold capitalize"
              style={{ background: tab === tb ? NAVY : t.bgCard, color: tab === tb ? "#fff" : t.textMuted, border: `1px solid ${tab === tb ? NAVY : t.border}` }}>
              {tb}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-sm px-2.5 py-1.5" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
            <Search size={12} style={{ color: t.textMuted }} />
            <input placeholder="Search…" value={query} onChange={e => setQuery(e.target.value)} className="bg-transparent outline-none text-[12px] w-32" style={{ color: t.textPrimary }} />
          </div>
          <ActionBtn gold small onClick={addUser}><Plus size={11} /> Add {tab === "students" ? "Student" : "Faculty"}</ActionBtn>
        </div>
      </div>
      <Card>
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {(tab === "students" ? ["Name / UID", "Batch", "Email", "Fee Status", "Status", "Actions"] : ["Name / UID", "Subject", "Batches", "Status", "Actions"]).map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {tab === "students" ? (
                  filteredStudents.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-6 text-center" style={{ color: t.textMuted }}>No students found.</td></tr>
                  ) : filteredStudents.map((s) => (
                    <tr key={s._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5"><div className="font-semibold" style={{ color: t.textPrimary }}>{s.name}</div><div className="text-[10px]" style={{ color: t.textMuted }}>{s.uid || "—"}</div></td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{s.batch || "—"}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{s.email || "—"}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.feeStatus === "Paid" ? "#15803D" : s.feeStatus === "Partial" ? "#92400E" : LIVE_RED, background: s.feeStatus === "Paid" ? "#F0FDF4" : s.feeStatus === "Partial" ? "#FFFBEB" : "#FEF2F2" }}>{s.feeStatus || "—"}</span></td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.status !== "Inactive" ? "#15803D" : t.textMuted, background: s.status !== "Inactive" ? "#F0FDF4" : t.bgInput }}>{s.status || "Active"}</span></td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>Edit</ActionBtn><button className="text-[11px] font-medium" style={{ color: LIVE_RED }} onClick={() => removeStudent(s._id)}>Remove</button></div></td>
                    </tr>
                  ))
                ) : (
                  faculty.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-6 text-center" style={{ color: t.textMuted }}>No faculty found.</td></tr>
                  ) : faculty.map((f) => (
                    <tr key={f._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5"><div className="font-semibold" style={{ color: t.textPrimary }}>{f.name}</div><div className="text-[10px]" style={{ color: t.textMuted }}>{f.uid || "—"}</div></td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{f.subject || "—"}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{f.batches ?? 0} batches</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: "#15803D", background: "#F0FDF4" }}>{f.status || "Active"}</span></td>
                      <td className="px-4 py-2.5"><ActionBtn small>Manage</ActionBtn></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}