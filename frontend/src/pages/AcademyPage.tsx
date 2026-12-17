import React, { useEffect, useState } from "react";
import { Award, BookOpen, CheckCircle2 } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { LearningModule } from "../types";

interface ProgressItem {
  module_id: string;
  score_percent: number;
  passed: boolean;
  certificate_code?: string | null;
}

export const AcademyPage: React.FC = () => {
  const { notify } = useAuth();
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const [activeMod, setActiveMod] = useState<LearningModule | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{
    score_percent: number;
    passed: boolean;
    certificate_code?: string | null;
    educational_disclaimer: string;
  } | null>(null);

  const load = async () => {
    const [mods, prog] = await Promise.all([
      apiRequest<LearningModule[]>("/api/academy/modules"),
      apiRequest<ProgressItem[]>("/api/academy/progress"),
    ]);
    setModules(mods);
    setProgress(prog);
    if (!activeMod && mods.length > 0) setActiveMod(mods[0]);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitQuiz = async () => {
    if (!activeMod) return;
    const ordered = activeMod.quiz.map((_, i) => answers[i] ?? -1);
    if (ordered.includes(-1)) {
      notify("Please answer all quiz questions first.", "warning");
      return;
    }
    try {
      const res = await apiRequest<{
        score_percent: number;
        passed: boolean;
        certificate_code?: string | null;
        educational_disclaimer: string;
      }>(`/api/academy/modules/${activeMod.id}/quiz`, {
        method: "POST",
        body: JSON.stringify({ answers: ordered }),
      });
      setQuizResult(res);
      notify(res.passed ? "Module passed! Educational certificate generated." : "Review and retry.", res.passed ? "success" : "warning");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Quiz submission failed.", "error");
    }
  };

  const completedIds = new Set(progress.filter((p) => p.passed).map((p) => p.module_id));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Road Safety Academy</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Interactive helmet fit, chin strap tension, pillion safety, defensive riding & India 112 response modules.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveMod(m);
                  setAnswers({});
                  setQuizResult(null);
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  activeMod?.id === m.id
                    ? "border-[#22C55E] bg-[#22C55E]/10"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#2563EB]">{m.duration_minutes} min</span>
                  {completedIds.has(m.id) && (
                    <span className="inline-flex items-center gap-1 text-[#22C55E] font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                    </span>
                  )}
                </div>
                <div className="mt-1 font-heading text-sm font-bold">{m.title}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8">
            {activeMod && (
              <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#22C55E]">
                  <BookOpen className="h-4 w-4" />
                  {activeMod.category.replace(/_/g, " ").toUpperCase()}
                </div>
                <h2 className="mt-1 font-heading text-2xl font-bold">{activeMod.title}</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{activeMod.summary}</p>

                <div className="mt-4 whitespace-pre-line rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed dark:bg-[#080D17]">
                  {activeMod.content_markdown}
                </div>

                {/* Quiz */}
                <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                  <h3 className="font-heading text-lg font-bold">Knowledge Check Quiz</h3>
                  <div className="mt-3 space-y-4">
                    {activeMod.quiz.map((q, qi) => (
                      <div key={q.id} className="space-y-2">
                        <div className="text-sm font-semibold">{qi + 1}. {q.question}</div>
                        <div className="space-y-1.5">
                          {q.options.map((opt, oi) => (
                            <label
                              key={oi}
                              className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs dark:border-slate-800"
                            >
                              <input
                                type="radio"
                                name={`q-${qi}`}
                                checked={answers[qi] === oi}
                                onChange={() => setAnswers({ ...answers, [qi]: oi })}
                                className="accent-[#22C55E]"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={submitQuiz}
                    className="mt-4 rounded-xl bg-[#22C55E] px-5 py-2.5 text-sm font-bold text-[#080D17]"
                  >
                    Submit Quiz
                  </button>

                  {quizResult && (
                    <div className="mt-4 rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-4 text-xs">
                      <div className="flex items-center gap-2 font-bold text-[#22C55E]">
                        <Award className="h-4 w-4" />
                        Score: {quizResult.score_percent}% — {quizResult.passed ? "PASSED" : "Try Again"}
                      </div>
                      {quizResult.certificate_code && (
                        <div className="mt-1 font-mono font-semibold">
                          Educational Certificate ID: {quizResult.certificate_code}
                        </div>
                      )}
                      <p className="mt-1 opacity-80">{quizResult.educational_disclaimer}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
