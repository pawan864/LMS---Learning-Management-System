import { useState } from "react";
import { ClipboardList, Play, Trophy, Target } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface TestItem { _id: string; title: string; pattern: string; questions: number; minutes: number; marks: number; }
interface Result { _id: string; testTitle: string; score: number; total: number; rank: number | null; percentile: number | null; createdAt: string; }

export function STests() {
  const { t } = useTheme();
  const [tab, setTab] = useState<"available" | "results">("available");
  const { data: available, loading: loadingA } = useLiveCollection<TestItem>("/api/tests", "tests:changed");
  const { data: results, loading: loadingR } = useLiveCollection<Result>("/api/tests/results", "test-results:changed");

  return (
    <div className="space-y-3">
      <div className="flex gap-2 mb-1">
        {(["available", "results"] as const).map(tb => {
          const active = tab === tb;
          return (
            <button key={tb} onClick={() => setTab(tb)}
              className="px-4 py-2 rounded-sm text-[13px] font-bold capitalize transition-all duration-200 flex items-center gap-1.5"
              style={{ background: active ? NAVY : t.bgCard, color: active ? "#fff" : t.textMuted, border: `1px solid ${active ? NAVY : t.border}` }}>
              {tb === "available" ? <Target size={14} /> : <Trophy size={14} />}
              {tb === "available" ? "Available Tests" : "My Results"}
            </button>
          );
        })}
      </div>
      {tab === "available" ? (
        loadingA ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : available.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No tests available right now.</div>
        ) : (
          <div className="space-y-2">
            {available.map(test => (
              <Card key={test._id} className="flex items-center gap-3 p-4 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group">
                <div className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0" style={{ background: "#EFF6FF" }}>
                  <ClipboardList size={18} color="#1D4ED8" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[14px]" style={{ color: t.textPrimary }}>{test.title}</div>
                  <div className="flex gap-3 mt-0.5 flex-wrap">
                    {[[test.pattern, "#7C3AED"], [`${test.questions} Questions`, "#15803D"], [`${test.minutes} Min`, "#C2410C"], [`${test.marks} Marks`, "#1D4ED8"]].map(([v, c]) => (
                      <span key={v} className="text-[11px] font-medium" style={{ color: c as string }}>{v as string}</span>
                    ))}
                  </div>
                </div>
                <ActionBtn gold small onClick={() => window.open("https://docs.google.com/forms", "_blank")}><Play size={11} /> Attempt</ActionBtn>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card>
          <SectionHead title="Recent Test Results" />
          {loadingR ? (
            <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No results yet.</div>
          ) : (
            <div>
              {results.map((r) => (
                <div key={r._id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0 hover:bg-gray-50 cursor-pointer" style={{ borderColor: t.divider }}>
                  <div className="flex-1">
                    <div className="text-[13px] font-semibold" style={{ color: t.textPrimary }}>{r.testTitle}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                  </div>
                  {[["Score", `${r.score}/${r.total}`, "#1D4ED8"], ["Rank", r.rank ? `#${r.rank}` : "—", GOLD], ["Percentile", r.percentile ? `${r.percentile}%` : "—", "#15803D"]].map(([l, v, c]) => (
                    <div key={l} className="text-center">
                      <div className="font-bold text-[14px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: c as string }}>{v as string}</div>
                      <div className="text-[10px] uppercase tracking-wide" style={{ color: t.textMuted }}>{l as string}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}