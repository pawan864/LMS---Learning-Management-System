import { BookOpen, BarChart2, Target, Trophy } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, SectionHead, StatCard } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface TestResult {
  _id: string; testTitle: string; score: number; total: number; rank: number | null; percentile: number | null;
  subjectScores: { phy: number | null; phyAvg: number | null; chem: number | null; chemAvg: number | null; math: number | null; mathAvg: number | null };
  createdAt: string;
}

export function SResults() {
  const { t } = useTheme();
  const { data: results, loading } = useLiveCollection<TestResult>("/api/tests/results", "test-results:changed");

  const latest = results[0];
  const trendData = [...results].reverse().map(r => ({
    test: r.testTitle, phy: r.subjectScores.phy, chem: r.subjectScores.chem, math: r.subjectScores.math,
  }));
  const subjectVsAvg = latest ? [
    { sub: "Physics", you: latest.subjectScores.phy, avg: latest.subjectScores.phyAvg },
    { sub: "Chemistry", you: latest.subjectScores.chem, avg: latest.subjectScores.chemAvg },
    { sub: "Maths", you: latest.subjectScores.math, avg: latest.subjectScores.mathAvg },
  ] : [];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Trophy} label="Latest Rank" value={latest?.rank ? `#${latest.rank}` : "—"} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={BarChart2} label="Latest Percentile" value={latest?.percentile ? `${latest.percentile}%` : "—"} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={BookOpen} label="Tests Taken" value={String(results.length)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={Target} label="Latest Score" value={latest ? `${latest.score}/${latest.total}` : "—"} color="#7C3AED" bg="#FAF5FF" />
      </div>
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : results.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No test results yet.</div>
      ) : (
        <>
          <Card>
            <SectionHead title="Performance Trend" />
            <div className="p-4">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                  <XAxis dataKey="test" tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, color: t.textPrimary, fontSize: 12 }} />
                  <Legend />
                  <Line type="monotone" dataKey="phy" stroke="#1D4ED8" name="Physics" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="chem" stroke="#15803D" name="Chemistry" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="math" stroke="#7C3AED" name="Mathematics" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <SectionHead title="Subject-wise Score vs Class Average (Latest Test)" />
            <div className="p-4">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={subjectVsAvg}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                  <XAxis dataKey="sub" tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: t.bgCard, border: `1px solid ${t.border}`, color: t.textPrimary, fontSize: 12 }} />
                  <Legend />
                  <Bar dataKey="you" fill={GOLD} name="You" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="avg" fill={`${NAVY}80`} name="Class Avg" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}