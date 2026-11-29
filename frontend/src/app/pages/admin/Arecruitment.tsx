import { UserPlus, Briefcase, Users, CalendarClock, CheckCircle2 } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

const STATUS_STYLE: Record<string, { color: string; bg: string }> = {
  Applied: { color: "#1D4ED8", bg: "#EFF6FF" },
  Shortlisted: { color: "#7C3AED", bg: "#FAF5FF" },
  Interview: { color: "#92400E", bg: "#FFFBEB" },
  Offer: { color: "#15803D", bg: "#F0FDF4" },
  Rejected: { color: LIVE_RED, bg: "#FEF2F2" },
};

interface Opening { _id: string; role: string; dept: string; status: "Open" | "Closed"; createdAt: string; }
interface Applicant { _id: string; name: string; role: string; exp: string; status: string; createdAt: string; }

export function ARecruitment() {
  const { t } = useTheme();
  const { data: openings, loading: loadingOp, reload: reloadOp } = useLiveCollection<Opening>("/api/recruitment/openings", "openings:changed");
  const { data: applicants, loading: loadingApp, reload: reloadApp } = useLiveCollection<Applicant>("/api/recruitment/applicants", "applicants:changed");

  async function postOpening() {
    const role = window.prompt("Role title?");
    if (!role) return;
    const dept = window.prompt("Department?") || "";
    try { await api.post("/api/recruitment/openings", { role, dept, status: "Open" }); reloadOp(); }
    catch (err) { alert(getErrorMessage(err, "Failed to post opening.")); }
  }
  async function closeOpening(id: string) {
    try { await api.put(`/api/recruitment/openings/${id}`, { status: "Closed" }); reloadOp(); }
    catch (err) { alert(getErrorMessage(err, "Failed to close opening.")); }
  }
  async function scheduleInterview(id: string) {
    try { await api.put(`/api/recruitment/applicants/${id}`, { status: "Interview" }); reloadApp(); }
    catch (err) { alert(getErrorMessage(err, "Failed to update applicant.")); }
  }

  const openCount = openings.filter(o => o.status === "Open").length;
  const interviews = applicants.filter(a => a.status === "Interview").length;
  const offers = applicants.filter(a => a.status === "Offer").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Briefcase} label="Open Positions" value={String(openCount)} color={NAVY} bg="#EFF6FF" />
        <StatCard icon={Users} label="Total Applicants" value={String(applicants.length)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={CalendarClock} label="Interviews Scheduled" value={String(interviews)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={CheckCircle2} label="Offers Extended" value={String(offers)} color="#15803D" bg="#F0FDF4" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>FACULTY & STAFF HIRING</h2>
        <ActionBtn gold small onClick={postOpening}><UserPlus size={11} /> Post New Opening</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Open Positions" />
        {loadingOp ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : openings.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No open positions yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Role", "Department", "Posted On", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {openings.map((o) => (
                  <tr key={o._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{o.role}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{o.dept}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: o.status === "Open" ? "#15803D" : t.textMuted, background: o.status === "Open" ? "#F0FDF4" : t.bgInput }}>{o.status}</span></td>
                    <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>View</ActionBtn>{o.status === "Open" && <ActionBtn small onClick={() => closeOpening(o._id)}>Close</ActionBtn>}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <SectionHead title="Recent Applicants" />
        {loadingApp ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : applicants.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No applicants yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Candidate", "Applied For", "Experience", "Applied On", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {applicants.map((a) => {
                  const s = STATUS_STYLE[a.status];
                  return (
                    <tr key={a._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{a.name}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{a.role}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{a.exp}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{a.status}</span></td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>Review</ActionBtn><ActionBtn small gold onClick={() => scheduleInterview(a._id)}>Schedule</ActionBtn></div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}