import { useState } from "react";
import { Award, CheckCircle2, Clock, Plus } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface CertificateRow {
  _id: string;
  student: string;
  course: string;
  type: "Course Completion" | "Merit Certificate";
  status: "Pending" | "Issued";
}

export function FCertificateApproval() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: certs, loading, reload } = useLiveCollection<CertificateRow>("/api/certificates", "certificates:changed");

  const [student, setStudent] = useState("");
  const [course, setCourse] = useState("JEE Advanced Physics Mastery");
  const [type, setType] = useState<"Course Completion" | "Merit Certificate">("Merit Certificate");
  const [filter, setFilter] = useState<"All" | "Pending" | "Issued">("All");
  const [saving, setSaving] = useState(false);

  const pendingCount = certs.filter((c) => c.status === "Pending").length;
  const issuedCount = certs.filter((c) => c.status === "Issued").length;
  const visible = filter === "All" ? certs : certs.filter((c) => c.status === filter);

  async function nominateStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!student.trim() || !course.trim()) {
      notify("Student name and course are required.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/certificates", {
        student: student.trim(),
        course: course.trim(),
        type,
        status: "Issued",
      });
      setStudent("");
      notify("Certificate issued and logged.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to issue certificate."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(c: CertificateRow) {
    const next = c.status === "Pending" ? "Issued" : "Pending";
    try {
      await api.put(`/api/certificates/${c._id}`, { status: next });
      notify(`Certificate marked as ${next}.`);
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to update certificate."));
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Award} label="Total Certificates" value={String(certs.length)} delta="All nominations" />
        <StatCard icon={Clock} label="Pending Approval" value={String(pendingCount)} delta="Awaiting sign-off" />
        <StatCard icon={CheckCircle2} label="Issued" value={String(issuedCount)} delta="Verified credentials" />
      </div>

      <Card className="p-5">
        <SectionHead title="Issue Merit / Completion Certificate" sub="Nominate and sign off student certificates directly" />
        <form onSubmit={nominateStudent} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Student Name
            </label>
            <input
              value={student}
              onChange={(e) => setStudent(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Course / Program
            </label>
            <input
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Certificate Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "Course Completion" | "Merit Certificate")}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            >
              <option value="Merit Certificate">Merit Certificate</option>
              <option value="Course Completion">Course Completion</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Issuing..." : "Issue Certificate"}
          </button>
        </form>
      </Card>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <SectionHead title="Certificate Approval Queue" sub="Approve pending completion awards" />
          <div className="flex gap-2">
            {(["All", "Pending", "Issued"] as const).map((tab) => (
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
            Loading certificate queue...
          </p>
        ) : visible.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No certificates in this category.
          </p>
        ) : (
          <div className="space-y-2.5">
            {visible.map((c) => (
              <div
                key={c._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl"
                style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
              >
                <div>
                  <div className="text-sm font-semibold" style={{ color: t.text }}>
                    {c.student}
                  </div>
                  <div className="text-xs" style={{ color: t.textMuted }}>
                    {c.course} • {c.type}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                    style={{
                      background: c.status === "Issued" ? "rgba(34,197,94,0.15)" : "rgba(245,158,11,0.15)",
                      color: c.status === "Issued" ? "#22C55E" : "#F59E0B",
                    }}
                  >
                    {c.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleStatus(c)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                    style={{
                      background: c.status === "Pending" ? GOLD : t.pillBg,
                      color: c.status === "Pending" ? NAVY : t.pillText,
                    }}
                  >
                    {c.status === "Pending" ? "Approve & Issue" : "Mark Pending"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
