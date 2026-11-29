import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, NAVY } from "../../lib/theme";
import { api } from "../../lib/api";

export function FGrade() {
  const { t } = useTheme();
  const [grading, setGrading] = useState<string | null>(null);
  const [mark, setMark] = useState<string>("");
  const [feedback, setFeedback] = useState("");
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await api.get("/api/assignments/submissions");
      setSubmissions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(id: string) {
    if (!mark) return;
    try {
      await api.put(`/api/assignments/submissions/${id}/grade`, { grade: Number(mark), feedback });
      setGrading(null);
      setMark("");
      setFeedback("");
      load();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Card>
      <SectionHead title={`Pending Submissions (${submissions.filter(s => s.grade === null).length})`} />
      <div>
        {loading ? (
          <div className="p-8 text-center text-sm" style={{ color: t.textMuted }}>Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="p-8 text-center text-sm" style={{ color: t.textMuted }}>No submissions found.</div>
        ) : (
          submissions.map((s) => (
            <div key={s.id} className="px-4 py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0" style={{ background: NAVY }}>{s.name[0]}</div>
                <div className="flex-1">
                  <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{s.name} <span className="text-[10px] font-normal" style={{ color: t.textMuted }}>({s.uid})</span></div>
                  <div className="text-[10px]" style={{ color: t.textMuted }}>{s.assignment} · Submitted {s.submitted}</div>
                </div>
                {s.grade !== null ? (
                  <span className="font-bold text-sm" style={{ fontFamily: "'JetBrains Mono', monospace", color: "#15803D" }}>{s.grade}/{s.total}</span>
                ) : (
                  <ActionBtn gold small onClick={() => setGrading(grading === s.id ? null : s.id)}>Grade</ActionBtn>
                )}
              </div>
              {grading === s.id && (
                <div className="mt-3 rounded-sm p-3 flex items-center gap-3" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <input type="number" min={0} max={s.total} placeholder="Marks" value={mark} onChange={e => setMark(e.target.value)} className="w-20 rounded-sm px-2 py-1.5 text-sm outline-none text-center" style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
                  <span className="text-sm" style={{ color: t.textMuted }}>/ {s.total}</span>
                  <input type="text" placeholder="Feedback (optional)" value={feedback} onChange={e => setFeedback(e.target.value)} className="flex-1 rounded-sm px-2 py-1.5 text-sm outline-none" style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }} />
                  <ActionBtn gold small onClick={() => handleSave(s.id)}><Check size={11} /> Save</ActionBtn>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
