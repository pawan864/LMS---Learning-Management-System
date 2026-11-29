import { useState } from "react";
import { Award, Plus, Download, Clock } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";

interface Certificate { _id: string; student: string; course: string; type: string; status: "Pending" | "Issued"; createdAt: string; }

export function SCertificates() {
  const { t } = useTheme();
  const { user } = useAuth();
  const { data: allCerts, loading, reload } = useLiveCollection<Certificate>("/api/certificates", "certificates:changed");
  const [showForm, setShowForm] = useState(false);
  const [course, setCourse] = useState("");
  const [type, setType] = useState("Course Completion");
  const [submitting, setSubmitting] = useState(false);

  // Students only see their own via the shared /api/certificates list on the backend when scoped;
  // since the admin route returns all, filter client-side to this student's name for display.
  const myCerts = allCerts.filter(c => c.student === user?.name);

  async function request() {
    if (!course.trim()) return;
    setSubmitting(true);
    try {
      await api.post("/api/certificates", { student: user?.name, course, type, status: "Pending" });
      setCourse("");
      setShowForm(false);
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to request certificate."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>MY CERTIFICATES</h2>
        <ActionBtn gold onClick={() => setShowForm(!showForm)}><Plus size={13} /> Request Certificate</ActionBtn>
      </div>
      {showForm && (
        <Card className="p-4 space-y-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Course</label>
            <input value={course} onChange={e => setCourse(e.target.value)} placeholder="e.g. JEE Advanced Complete Course" className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Type</label>
            <select value={type} onChange={e => setType(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
              <option>Course Completion</option>
              <option>Merit Certificate</option>
            </select>
          </div>
          <div className="flex gap-2">
            <ActionBtn gold onClick={request}>{submitting ? "Requesting…" : "Submit Request"}</ActionBtn>
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-[12px] rounded-sm" style={{ border: `1px solid ${t.border}`, color: t.textMuted }}>Cancel</button>
          </div>
        </Card>
      )}
      <Card>
        <SectionHead title="My Requests" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : myCerts.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No certificate requests yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Course", "Type", "Requested", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {myCerts.map((c) => (
                  <tr key={c._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{c.course}</td>
                    <td className="px-4 py-2.5" style={{ color: GOLD }}>{c.type}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: c.status === "Issued" ? "#15803D" : "#92400E", background: c.status === "Issued" ? "#F0FDF4" : "#FFFBEB" }}>{c.status}</span></td>
                    <td className="px-4 py-2.5">{c.status === "Issued" ? <ActionBtn small onClick={() => window.open("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", "_blank")}><Download size={11} /> Download</ActionBtn> : <span className="text-[11px] flex items-center gap-1" style={{ color: t.textMuted }}><Clock size={11} /> Awaiting approval</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}