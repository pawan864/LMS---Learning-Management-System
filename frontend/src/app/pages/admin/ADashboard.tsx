import { useEffect, useState } from "react";
import { BookOpen, CreditCard, Users, GraduationCap, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { api } from "../../lib/api";

interface DashboardData {
  totalStudents: number;
  activeFaculty: number;
  activeBatches: number;
  enrollments: { month: string; students: number }[];
  examCategories: { name: string; value: number; color: string }[];
  alerts: { _id: string; message: string; type: "error" | "warn" | "info" }[];
}

export function ADashboard() {
  const { t } = useTheme();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  function load() {
    api.get<DashboardData>("/api/dashboard").then(res => setData(res.data)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function resolveAlert(id: string) {
    try {
      await api.put(`/api/dashboard/alerts/${id}/resolve`);
      load();
    } catch { /* no-op */ }
  }

  if (loading) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Loading dashboard…</div>;
  if (!data) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Couldn't load dashboard.</div>;

  return (
    <div key="admin-dash-loaded" className="space-y-3 dashboard-stagger page-stage">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Users} label="Total Students" value={String(data.totalStudents)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={GraduationCap} label="Active Faculty" value={String(data.activeFaculty)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={BookOpen} label="Active Batches" value={String(data.activeBatches)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={CreditCard} label="Revenue" value="—" color={GOLD} bg={`${GOLD}18`} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card>
          <SectionHead title="Monthly Enrollment Trend" />
          <div className="p-4">
            {data.enrollments.length === 0 ? (
              <div className="text-center text-[12px] py-10" style={{ color: t.textMuted }}>No enrollment records yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data.enrollments}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                  <XAxis dataKey="month" tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, fontSize: 12 }} />
                  <Bar dataKey="students" fill={GOLD} name="New Enrollments" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card>
          <SectionHead title="Enrollment by Exam Category" />
          <div className="p-4 flex items-center gap-4">
            {data.examCategories.length === 0 ? (
              <div className="text-center text-[12px] py-10 w-full" style={{ color: t.textMuted }}>No category data yet.</div>
            ) : (
              <>
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={data.examCategories} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={2} dataKey="value">
                      {data.examCategories.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-1.5">
                  {data.examCategories.map(({ name, value, color }) => (
                    <div key={name} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} /><span className="text-[11px]" style={{ color: t.textSecondary }}>{name}</span></div>
                      <span className="text-[11px] font-bold" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{value}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
      <Card>
        <SectionHead title="System Alerts" />
        {data.alerts.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No active alerts.</div>
        ) : (
          data.alerts.map((a) => (
            <div key={a._id} className="flex items-center gap-2.5 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
              <AlertCircle size={14} style={{ color: a.type === "error" ? LIVE_RED : a.type === "warn" ? GOLD : "#1D4ED8", flexShrink: 0 }} />
              <span className="text-[12px] flex-1" style={{ color: t.textPrimary }}>{a.message}</span>
              <ActionBtn small onClick={() => resolveAlert(a._id)}>Resolve</ActionBtn>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}