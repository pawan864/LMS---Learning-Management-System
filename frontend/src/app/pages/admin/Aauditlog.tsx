import { History, ShieldCheck } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface LogEntry {
  _id: string; admin: string; action: string; target: string; module: string; createdAt: string;
}

export function AAuditLog() {
  const { t } = useTheme();
  const { data: logs, loading } = useLiveCollection<LogEntry>("/api/audit-log");

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>AUDIT LOG</h2>
        <ActionBtn small><ShieldCheck size={11} /> Export Log</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Recent Admin Activity" action={<History size={14} style={{ color: t.textMuted }} />} />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : logs.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No admin activity recorded yet. Actions like creating batches or issuing certificates will show up here.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Timestamp", "Admin", "Action", "Target", "Module"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{new Date(l.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{l.admin}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{l.action}</td>
                    <td className="px-4 py-2.5" style={{ color: t.textPrimary }}>{l.target}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{l.module}</span></td>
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