import { useState } from "react";
import { FileBarChart, Download, Plus, BarChart3 } from "lucide-react";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface ReportRow {
  _id: string;
  name: string;
  type: string;
  scope: string;
  range: string;
  size: string;
}

interface ExamResultRow {
  _id: string;
  student: string;
  exam: string;
  score: number;
  maxScore?: number;
  percentile?: number;
}

interface AttendanceRow {
  _id: string;
  batch: string;
  session: string;
  date: string;
  present: number;
  total: number;
}

export function FReports() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: reports, loading, reload } = useLiveCollection<ReportRow>("/api/reports", "reports:changed");
  const { data: results } = useLiveCollection<ExamResultRow>("/api/exam-results", "exam-results:changed");
  const { data: attendance } = useLiveCollection<AttendanceRow>("/api/attendance", "attendance:changed");

  const [name, setName] = useState("Monthly Batch Performance Digest");
  const [type, setType] = useState("Academic Analytics");
  const [scope, setScope] = useState("JEE 2026 Batch A");
  const [range, setRange] = useState("Last 30 Days");
  const [saving, setSaving] = useState(false);

  function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
    const csv = [headers.join(","), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function generateReport(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      notify("Report title is required.");
      return;
    }
    setSaving(true);
    try {
      const approxKb = Math.max(24, (results.length + attendance.length) * 4);
      await api.post("/api/reports", {
        name: name.trim(),
        type,
        scope,
        range,
        size: `${approxKb} KB`,
      });
      notify("Report generated and archived.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to generate report."));
    } finally {
      setSaving(false);
    }
  }

  function handleExportReport(rep: ReportRow) {
    if (rep.type.toLowerCase().includes("attendance")) {
      downloadCsv(
        `${rep.name.replace(/\s+/g, "_").toLowerCase()}.csv`,
        ["Date", "Batch", "Session", "Present", "Total"],
        attendance.map((a) => [a.date, a.batch, a.session, a.present, a.total])
      );
    } else {
      downloadCsv(
        `${rep.name.replace(/\s+/g, "_").toLowerCase()}.csv`,
        ["Student", "Exam", "Score", "Max Score", "Percentile"],
        results.map((r) => [r.student, r.exam, r.score, r.maxScore ?? 300, r.percentile ?? "-"])
      );
    }
    notify(`Exported ${rep.name} CSV.`);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={FileBarChart} label="Generated Reports" value={String(reports.length)} delta="Saved snapshots" />
        <StatCard icon={BarChart3} label="Exam Result Rows" value={String(results.length)} delta="Available for export" />
        <StatCard icon={Download} label="Attendance Logs" value={String(attendance.length)} delta="Ready as CSV" />
      </div>

      <Card className="p-5">
        <SectionHead title="Generate Academic Report" sub="Create downloadable batch analytics and attendance snapshots" />
        <form onSubmit={generateReport} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Report Title
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Report Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
            >
              <option value="Academic Analytics">Academic Analytics</option>
              <option value="Attendance Summary">Attendance Summary</option>
              <option value="Test Rank Matrix">Test Rank Matrix</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: t.textMuted }}>
              Scope & Range
            </label>
            <div className="flex gap-1.5">
              <input
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full px-2 py-2 rounded-lg text-xs outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              />
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="px-2 py-2 rounded-lg text-xs outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }}
              >
                <option value="Last 7 Days">7D</option>
                <option value="Last 30 Days">30D</option>
                <option value="Full Term">Term</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Generating..." : "Generate"}
          </button>
        </form>
      </Card>

      <Card className="p-5">
        <SectionHead title="Saved Reports" sub="Export live academic metrics as CSV" />
        {loading ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            Loading reports...
          </p>
        ) : reports.length === 0 ? (
          <p className="text-xs py-4" style={{ color: t.textMuted }}>
            No reports generated yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {reports.map((rep) => (
              <div
                key={rep._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl"
                style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}
              >
                <div>
                  <div className="text-sm font-semibold" style={{ color: t.text }}>
                    {rep.name}
                  </div>
                  <div className="text-xs" style={{ color: t.textMuted }}>
                    {rep.type} • {rep.scope} • {rep.range} • {rep.size}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportReport(rep)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  style={{ background: t.pillBg, color: t.pillText }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
