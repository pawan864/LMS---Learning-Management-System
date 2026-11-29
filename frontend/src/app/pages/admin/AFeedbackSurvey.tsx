import { Star, Plus, MessageSquare, TrendingUp, Users } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Survey { _id: string; title: string; audience: string; responses: number; avgRating: number; status: "Active" | "Closed"; }

export function AFeedbackSurvey() {
  const { t } = useTheme();
  const { data: surveys, loading, reload } = useLiveCollection<Survey>("/api/surveys", "surveys:changed");

  async function createSurvey() {
    const title = window.prompt("Survey title?");
    if (!title) return;
    const audience = window.prompt("Audience?") || "All Students";
    try {
      await api.post("/api/surveys", { title, audience, responses: 0, avgRating: 0, status: "Active" });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to create survey.")); }
  }

  const totalResponses = surveys.reduce((s, sv) => s + sv.responses, 0);
  const avgRating = surveys.length ? (surveys.reduce((s, sv) => s + sv.avgRating, 0) / surveys.length).toFixed(1) : "0.0";

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={MessageSquare} label="Active Surveys" value={String(surveys.filter(s => s.status === "Active").length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Users} label="Total Responses" value={String(totalResponses)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={Star} label="Avg Platform Rating" value={`${avgRating} / 5`} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={TrendingUp} label="Total Surveys" value={String(surveys.length)} color="#15803D" bg="#F0FDF4" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>FEEDBACK & SURVEY MANAGEMENT</h2>
        <ActionBtn gold small onClick={createSurvey}><Plus size={11} /> Create Survey</ActionBtn>
      </div>

      <Card>
        <SectionHead title="All Surveys" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : surveys.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No surveys yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Survey Title", "Audience", "Responses", "Avg Rating", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {surveys.map((s) => (
                  <tr key={s._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{s.title}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{s.audience}</span></td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{s.responses.toLocaleString()}</td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-1 font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>
                        <Star size={11} style={{ color: GOLD, fill: GOLD }} /> {s.avgRating}
                      </span>
                    </td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.status === "Active" ? "#15803D" : t.textMuted, background: s.status === "Active" ? "#F0FDF4" : t.bgInput }}>{s.status}</span></td>
                    <td className="px-4 py-2.5"><ActionBtn small>View Results</ActionBtn></td>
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