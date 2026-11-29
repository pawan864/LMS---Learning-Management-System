import { BarChart2, Users, AlertCircle, Trophy } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { PERF_DATA } from "../../lib/data";

export function FPerformance() {
  const { t } = useTheme();
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Users} label="Total Students" value="180" color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={BarChart2} label="Class Avg (Last Test)" value="68.4%" color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={AlertCircle} label="At-Risk Students" value="12" color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={Trophy} label="Top Scorer" value="94.2%" color="#15803D" bg="#F0FDF4" />
      </div>
      <Card>
        <SectionHead title="Batch Performance Trend" />
        <div className="p-4">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={PERF_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
              <XAxis dataKey="test" tick={{ fill: t.textMuted, fontSize: 11 }} />
              <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} />
              <Tooltip contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, fontSize: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="phy" stroke={GOLD} name="Class Avg %" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card>
        <SectionHead title="At-Risk Students (Below 60%)" />
        {[{ name: "Mohan Das", uid: "22GCW7890", score: "54%", attend: "71%" }, { name: "Rina Mehta", uid: "22GCW7891", score: "58%", attend: "65%" }].map((s, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: LIVE_RED }}>{s.name[0]}</div>
            <div className="flex-1">
              <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{s.name} <span className="text-[10px]" style={{ color: t.textMuted }}>({s.uid})</span></div>
              <div className="text-[10px]" style={{ color: t.textMuted }}>Score: {s.score} · Attendance: {s.attend}</div>
            </div>
            <ActionBtn small onClick={() => window.location.href = "mailto:student@gcw.in?subject=Check-in regarding your performance"}>Contact</ActionBtn>
          </div>
        ))}
      </Card>
    </div>
  );
}
