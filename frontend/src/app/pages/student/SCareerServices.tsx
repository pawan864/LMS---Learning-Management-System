import { useState } from "react";
import { Briefcase, CheckCircle2, Send } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Opening {
  _id: string;
  role: string;
  dept: string;
  status: "Open" | "Closed";
}

export function SCareerServices() {
  const { t } = useTheme();
  const { user } = useAuth();
  const notify = useToast();
  const { data: openings, loading } = useLiveCollection<Opening>("/api/recruitment/openings", "openings:changed");
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});
  const [exp, setExp] = useState("Fresher / Final Year");

  async function applyRole(op: Opening) {
    try {
      await api.post("/api/recruitment/applicants", {
        name: user?.name ?? "Student",
        role: op.role,
        exp,
        status: "Applied",
      });
      setAppliedIds((prev) => ({ ...prev, [op._id]: true }));
      notify(`Applied for ${op.role}!`);
    } catch (err) {
      notify(getErrorMessage(err, "Application failed."));
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded flex items-center justify-center" style={{ background: GOLD, color: NAVY }}>
            <Briefcase size={17} />
          </div>
          <div>
            <div className="text-sm font-bold" style={{ color: t.textPrimary }}>Career Services & Placement Cell</div>
            <div className="text-[11px]" style={{ color: t.textMuted }}>Explore internships, teaching fellowships & placement drives</div>
          </div>
        </div>
        <input
          value={exp}
          onChange={(e) => setExp(e.target.value)}
          placeholder="Your profile / batch"
          className="px-3 py-1.5 rounded-sm text-xs outline-none"
          style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
        />
      </Card>

      <Card>
        <SectionHead title="Open Opportunities" />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading opportunities...</div>
        ) : openings.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No openings posted right now. Check back soon!</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {openings.map((op) => {
              const applied = appliedIds[op._id];
              return (
                <div key={op._id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{op.role}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>Department: {op.dept} · Status: {op.status}</div>
                  </div>
                  {op.status === "Open" ? (
                    applied ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold" style={{ background: "#F0FDF4", color: "#15803D" }}>
                        <CheckCircle2 size={12} /> Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void applyRole(op)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm text-[11px] font-bold cursor-pointer"
                        style={{ background: GOLD, color: NAVY }}
                      >
                        <Send size={11} /> Apply Now
                      </button>
                    )
                  ) : (
                    <span className="text-[11px]" style={{ color: t.textMuted }}>Closed</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
