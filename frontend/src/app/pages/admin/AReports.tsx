import { useState } from "react";
import { FileText, Download } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface ReportRecord { _id: string; name: string; type: string; scope: string; range: string; size: string; createdAt: string; }

const TYPES = ["Student Performance Report", "Fee Collection Summary", "Batch Attendance Report", "Faculty Activity Report", "Exam Results Summary", "Monthly Enrollment Report"];
const SCOPES = ["All Batches", "JEE Batch A", "JEE Batch B", "NEET Batch A", "GATE CS"];
const RANGES = ["Last 30 Days", "Last Quarter", "Academic Year 2025–26", "Custom Range"];

export function AReports() {
  const { t } = useTheme();
  const { data: reports, loading, reload } = useLiveCollection<ReportRecord>("/api/reports", "reports:changed");
  const [type, setType] = useState(TYPES[0]);
  const [scope, setScope] = useState(SCOPES[0]);
  const [range, setRange] = useState(RANGES[0]);
  const [generating, setGenerating] = useState(false);

  async function generate() {
    setGenerating(true);
    try {
      await api.post("/api/reports", { name: `${type} — ${scope}`, type, scope, range, size: "—" });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to generate report."));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-3">
      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Generate Report</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Report Type</label>
            <select value={type} onChange={e => setType(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
              {TYPES.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Batch / Scope</label>
            <select value={scope} onChange={e => setScope(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
              {SCOPES.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>Date Range</label>
            <select value={range} onChange={e => setRange(e.target.value)} className="w-full rounded-sm px-3 py-2 text-sm outline-none" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}>
              {RANGES.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <ActionBtn gold onClick={generate}><Download size={13} /> {generating ? "Recording…" : "Generate Report"}</ActionBtn>
        <div className="text-[10.5px] mt-2" style={{ color: t.textMuted }}>This records the report request. PDF export/download isn't wired up yet — let me know if you want that built next.</div>
      </Card>
      <Card>
        <SectionHead title="Recent Reports" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : reports.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No reports generated yet.</div>
        ) : (
          reports.map((r) => (
            <div key={r._id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
              <FileText size={15} style={{ color: GOLD, flexShrink: 0 }} />
              <div className="flex-1">
                <div className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{r.name}</div>
                <div className="text-[10px]" style={{ color: t.textMuted }}>{new Date(r.createdAt).toLocaleDateString()} · {r.range}</div>
              </div>
              <ActionBtn small><Download size={11} /> Download</ActionBtn>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}