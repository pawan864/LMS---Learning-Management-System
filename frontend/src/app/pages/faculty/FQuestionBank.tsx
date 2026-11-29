import { useState } from "react";
import { Database, Plus, Trash2, Search } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useToast } from "../../lib/toast";

interface BankQuestion {
  id: string;
  subject: string;
  difficulty: "Easy" | "Moderate" | "Hard";
  question: string;
  answer: string;
}

const DEFAULT_BANK: BankQuestion[] = [
  {
    id: "q1",
    subject: "Physics",
    difficulty: "Moderate",
    question: "A uniform solid sphere rolls without slipping on an incline of 30°. Find its linear acceleration.",
    answer: "(5/14)g",
  },
  {
    id: "q2",
    subject: "Chemistry",
    difficulty: "Easy",
    question: "Which hybridization state is exhibited by carbon in ethyne (C₂H₂)?",
    answer: "sp",
  },
  {
    id: "q3",
    subject: "Mathematics",
    difficulty: "Hard",
    question: "Evaluate the definite integral of x·sin(x) / (1 + cos²(x)) from 0 to π.",
    answer: "π² / 4",
  },
];

export function FQuestionBank() {
  const { t } = useTheme();
  const notify = useToast();
  const [questions, setQuestions] = useState<BankQuestion[]>(() => {
    try {
      const saved = localStorage.getItem("gcw_question_bank");
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return DEFAULT_BANK;
  });
  const [subject, setSubject] = useState("Physics");
  const [difficulty, setDifficulty] = useState<BankQuestion["difficulty"]>("Moderate");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [search, setSearch] = useState("");

  function persist(next: BankQuestion[]) {
    setQuestions(next);
    localStorage.setItem("gcw_question_bank", JSON.stringify(next));
  }

  function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) { notify("Enter both question and answer."); return; }
    const next: BankQuestion[] = [{ id: String(Date.now()), subject, difficulty, question: question.trim(), answer: answer.trim() }, ...questions];
    persist(next);
    setQuestion("");
    setAnswer("");
    notify("Question added to bank.");
  }

  const filtered = questions.filter((q) =>
    !search.trim() || q.question.toLowerCase().includes(search.toLowerCase()) || q.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Add Question to Bank" />
        <form onSubmit={addQuestion} className="grid grid-cols-1 sm:grid-cols-6 gap-3 pt-3">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>Physics</option>
            <option>Chemistry</option>
            <option>Mathematics</option>
            <option>Biology</option>
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as BankQuestion["difficulty"])}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>Easy</option>
            <option>Moderate</option>
            <option>Hard</option>
          </select>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Question stem..."
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Correct answer"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> Add
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead
          title={`Question Bank (${filtered.length})`}
          action={
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-sm" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}` }}>
              <Search size={12} style={{ color: t.textMuted }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter..."
                className="bg-transparent outline-none text-[11px] w-28"
                style={{ color: t.textPrimary }}
              />
            </div>
          }
        />
        <div className="divide-y" style={{ borderColor: t.divider }}>
          {filtered.map((q) => (
            <div key={q.id} className="px-4 py-3 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Database size={14} color={GOLD} className="mt-1 shrink-0" />
                <div>
                  <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{q.question}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: t.textMuted }}>
                    {q.subject} · {q.difficulty} · Answer: <strong style={{ color: GOLD }}>{q.answer}</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => persist(questions.filter((x) => x.id !== q.id))}
                className="p-1.5 rounded hover:bg-red-50 cursor-pointer shrink-0"
                aria-label="Remove question"
              >
                <Trash2 size={14} color={LIVE_RED} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
