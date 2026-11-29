import { ServerCog, Database, ShieldCheck, Activity, RefreshCw } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Service { _id: string; name: string; status: "Operational" | "Degraded" | "Down"; uptime: string; }
interface Backup { _id: string; name: string; size: string; status: "Success" | "Failed"; createdAt: string; }

export function ASystemAdministration() {
  const { t } = useTheme();
  const { data: services, loading: loadingSvc } = useLiveCollection<Service>("/api/system-admin/services");
  const { data: backups, loading: loadingBk, reload: reloadBk } = useLiveCollection<Backup>("/api/system-admin/backups", "backups:changed");

  async function runBackup() {
    try {
      await api.post("/api/system-admin/backups", { name: "Manual Backup", size: "—", status: "Success" });
      reloadBk();
    } catch (err) { alert(getErrorMessage(err, "Failed to record backup.")); }
  }

  const operational = services.filter(s => s.status === "Operational").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Activity} label="Services Operational" value={`${operational} / ${services.length}`} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Database} label="Recent Backups" value={String(backups.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={ShieldCheck} label="Services Tracked" value={String(services.length)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={ServerCog} label="Active Integrations" value="—" color="#7C3AED" bg="#FAF5FF" />
      </div>

      <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>SYSTEM ADMINISTRATION</h2>

      <Card>
        <SectionHead title="Service Health" />
        {loadingSvc ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : services.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No services registered yet. Add ServiceHealth documents in MongoDB to track uptime here.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Service", "Status", "Uptime", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-semibold" style={{ color: t.textPrimary }}>{s.name}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1" style={{ color: s.status === "Operational" ? "#15803D" : "#92400E", background: s.status === "Operational" ? "#F0FDF4" : "#FFFBEB" }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.status === "Operational" ? "#15803D" : "#92400E" }} />
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{s.uptime}</td>
                    <td className="px-4 py-2.5"><ActionBtn small>Logs</ActionBtn></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <SectionHead title="Recent Backups" action={<ActionBtn small gold onClick={runBackup}><RefreshCw size={11} /> Run Backup Now</ActionBtn>} />
        {loadingBk ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : backups.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No backups recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Backup", "Time", "Size", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {backups.map((b) => (
                  <tr key={b._id} className="border-b" style={{ borderColor: t.divider }}>
                    <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{b.name}</td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{new Date(b.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{b.size}</td>
                    <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: "#15803D", background: "#F0FDF4" }}>{b.status}</span></td>
                    <td className="px-4 py-2.5"><ActionBtn small>Restore</ActionBtn></td>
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