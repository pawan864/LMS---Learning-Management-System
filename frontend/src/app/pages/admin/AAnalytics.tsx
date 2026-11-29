import { useEffect, useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { api } from "../../lib/api";

interface AnalyticsData {
  revenue: { month: string; rev: number }[];
  enrollments: { month: string; students: number }[];
  examCategories: { name: string; value: number; color: string }[];
  totalStudents: number;
}

export function AAnalytics() {
  const { t } = useTheme();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<AnalyticsData>("/api/analytics")
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Loading analytics…</div>;
  if (!data) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Couldn't load analytics.</div>;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card>
          <SectionHead title="Monthly Revenue (₹ Lakhs)" />
          <div className="p-4">
            {data.revenue.length === 0 ? (
              <div className="text-center text-[12px] py-10" style={{ color: t.textMuted }}>No revenue records yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.revenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                  <XAxis dataKey="month" tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => `₹${v}L`} contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, fontSize: 12 }} />
                  <Bar dataKey="rev" fill={GOLD} name="Revenue" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card>
          <SectionHead title="New Enrollments by Month" />
          <div className="p-4">
            {data.enrollments.length === 0 ? (
              <div className="text-center text-[12px] py-10" style={{ color: t.textMuted }}>No enrollment records yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data.enrollments}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                  <XAxis dataKey="month" tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, fontSize: 12 }} />
                  <Line type="monotone" dataKey="students" stroke={NAVY} strokeWidth={2} name="Enrollments" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card>
          <SectionHead title="Enrollment by Exam Category" />
          <div className="p-4 flex items-center gap-6">
            {data.examCategories.length === 0 ? (
              <div className="text-center text-[12px] py-10 w-full" style={{ color: t.textMuted }}>No category data yet.</div>
            ) : (
              <>
                <ResponsiveContainer width="45%" height={180}>
                  <PieChart>
                    <Pie data={data.examCategories} cx="50%" cy="50%" outerRadius={72} paddingAngle={2} dataKey="value">
                      {data.examCategories.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {data.examCategories.map(({ name, value, color }) => (
                    <div key={name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-sm shrink-0" style={{ background: color }} />
                      <span className="flex-1 text-[11px]" style={{ color: t.textSecondary }}>{name}</span>
                      <span className="font-bold text-[11px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{value}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: t.textMuted }}>Key Platform Metrics</div>
          {[["Total Registered Students", String(data.totalStudents)]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textSecondary }}>{l}</span>
              <span className="font-bold text-[13px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{v}</span>
            </div>
          ))}
          <div className="text-[10.5px] mt-2" style={{ color: t.textMuted }}>
            More metrics (active students, test attempts, doubts resolved) will appear here once those modules start recording activity.
          </div>
        </Card>
      </div>
    </div>
  );
}