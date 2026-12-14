import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ATOMIC_MODELS, AtomicModelId, FINAL_EXAM_QUESTIONS } from '../data/atomicModels';
import { getGcseGradeBand } from '../utils/quizLogic';

interface FinalExamViewProps {
  bestExamScore: { score: number; total: number } | null;
  onExamComplete: (score: number, total: number) => void;
  onJumpToModel: (id: AtomicModelId) => void;
}

export function FinalExamView({
  bestExamScore,
  onExamComplete,
  onJumpToModel,
}: FinalExamViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<{ modelId: AtomicModelId; correct: boolean }>>([]);
  const [finished, setFinished] = useState(false);

  const questions = FINAL_EXAM_QUESTIONS;
  const currentQ = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctIndex;

  const handleChoose = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
    const correct = optionIdx === currentQ.correctIndex;
    setAnswers((prev) => [...prev, { modelId: currentQ.modelId, correct }]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      const totalCorrect = answers.filter((a) => a.correct).length;
      setFinished(true);
      onExamComplete(totalCorrect, questions.length);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  const runningScore = answers.filter((a) => a.correct).length;

  if (finished) {
    const band = getGcseGradeBand(runningScore, questions.length);
    return (
      <div className="max-w-3xl mx-auto space-y-6" data-testid="final-exam-results">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="text-xs font-mono text-slate-500">
            AQA GCSE Atomic Structure Synthesis Assessment
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-display text-3xl font-bold text-slate-900">
              Final Score:{' '}
              <span className="font-mono tabular-nums text-[#1D4ED8]">
                {runningScore} / {questions.length}
              </span>
            </h1>
            <span className="text-sm font-semibold text-emerald-700">{band.gradeLabel}</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">{band.feedback}</p>

          {/* Breakdown by historical model */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Performance by Historical Model
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ATOMIC_MODELS.map((model) => {
                const modelAnswers = answers.filter((a) => a.modelId === model.id);
                if (modelAnswers.length === 0) return null;
                const right = modelAnswers.filter((a) => a.correct).length;
                const allRight = right === modelAnswers.length;
                return (
                  <div
                    key={model.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {model.year} · {model.shortName}
                      </div>
                      <div className={allRight ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                        {right} / {modelAnswers.length} correct
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToModel(model.id)}
                      className="text-[#1D4ED8] font-semibold hover:underline cursor-pointer"
                    >
                      Revisit Lab
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake Synthesis Exam
            </button>
            <button
              type="button"
              onClick={() => onJumpToModel('rutherford')}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Return to Simulations
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6" data-testid="final-exam-view">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500">
          <span>AQA GCSE Mixed Synthesis Exam · 10 Questions</span>
          <span>
            Current Score: <strong className="text-slate-900 tabular-nums">{runningScore}</strong>
            {bestExamScore ? ` · Best: ${bestExamScore.score}/${bestExamScore.total}` : ''}
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Atomic Structure Exam Practice
        </h1>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500">
            <span className="tabular-nums">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span>{currentQ.specRef}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-200"
              style={{
                width: `${((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
          {currentQ.prompt}
        </h2>

        <div className="space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const chosen = selectedOption === idx;
            const correctOpt = idx === currentQ.correctIndex;

            let classes =
              'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300';
            if (isAnswered) {
              if (correctOpt) {
                classes = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
              } else if (chosen && !correctOpt) {
                classes = 'bg-red-50 border-red-400 text-red-950';
              } else {
                classes = 'bg-slate-50/50 border-slate-200 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(idx)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm leading-relaxed transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${classes}`}
              >
                <span>
                  <span className="font-mono font-semibold mr-2.5">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </span>
                {isAnswered && correctOpt && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-label="Correct answer" />
                )}
                {isAnswered && chosen && !correctOpt && (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-label="Incorrect selection" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`p-4 rounded-lg border text-sm leading-relaxed space-y-1 ${
              isCorrect
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}
          >
            <div className="font-semibold text-xs">
              {isCorrect ? 'Correct — AQA Mark Scheme Explanation' : 'Review — AQA Mark Scheme Explanation'}
            </div>
            <p className="text-xs sm:text-sm">{currentQ.explanation}</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleRestart}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Restart Exam
          </button>

          {isAnswered && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              {currentIndex + 1 < questions.length ? 'Next Question' : 'Finish & Grade Exam'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
