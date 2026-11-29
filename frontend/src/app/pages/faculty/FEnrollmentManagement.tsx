import { useState } from "react";
import { UserCheck, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface EnrollmentReq {
  _id: string;
  name: string;
  exam: string;
  batch: string;
  status: "Pending" | "Approved" | "Rejected";
}

export function FEnrollmentManagement() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: requests, loading, reload } = useLiveCollection<EnrollmentReq>(
    "/api/enrollment/requests",
    "enrollment-requests:changed"
  );
  const [filter, setFilter] = useState<"All" | "Pending" | "Approved" | "Rejected">("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const pending = requests.filter((r) => r.status === "Pending").length;
  const approved = requests.filter((r) => r.status === "Approved").length;
  const visible = filter === "All" ? requests : requests.filter((r) => r.status === filter);

  async function updateStatus(id: string, status: "Pending" | "Approved" | "Rejected") {
    setUpdatingId(id);
    try {
      await api.put(`/api/enrollment/requests/${id}`, { status });
      notify(`Enrollment request ${status.toLowerCase()}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update enrollment request."));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={UserCheck} label="Total Requests" value={String(requests.length)} delta="Batch admissions" />
        <StatCard icon={Clock} label="Pending Review" value={String(pending)} delta="Action required" />
        <StatCard icon={CheckCircle2} label="Approved" value={String(approved)} delta="Enrolled in batches" />
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <SectionHead title="Batch Enrollment Requests" sub="Review student requests to join or switch your batches" />
          <div className="flex flex-wrap gap-2">
            {(["All", "Pending", "Approved", "Rejected"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className="px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  background: filter === tab ? GOLD : t.surfaceAlt,
                  color: filter === tab ? NAVY : t.textMuted,
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            Loading enrollment requests...
          </p>
        ) : visible.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No enrollment requests found.
          </p>
        ) : (
          <div className="space-y-2.5">
            {visible.map((r) => (
              <div
                key={r._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl"
                style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
              >
                <div>
                  <div className="text-sm font-semibold" style={{ color: t.text }}>
                    {r.name}
                  </div>
                  <div className="text-xs" style={{ color: t.textMuted }}>
                    Target Exam: {r.exam} • Requested Batch: {r.batch}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                    style={{
                      background:
                        r.status === "Approved"
                          ? "rgba(34,197,94,0.15)"
                          : r.status === "Rejected"
                          ? "rgba(239,68,68,0.15)"
                          : "rgba(245,158,11,0.15)",
                      color:
                        r.status === "Approved" ? "#22C55E" : r.status === "Rejected" ? "#EF4444" : "#F59E0B",
                    }}
                  >
                    {r.status}
                  </span>

                  {r.status !== "Approved" && (
                    <button
                      type="button"
                      disabled={updatingId === r._id}
                      onClick={() => updateStatus(r._id, "Approved")}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      style={{ background: "rgba(34,197,94,0.16)", color: "#22C55E" }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}

                  {r.status !== "Rejected" && (
                    <button
                      type="button"
                      disabled={updatingId === r._id}
                      onClick={() => updateStatus(r._id, "Rejected")}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      style={{ background: "rgba(239,68,68,0.16)", color: "#EF4444" }}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
