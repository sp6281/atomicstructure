import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { AtomicModelSpec } from '../data/atomicModels';
import { getGcseGradeBand, ModelQuizProgress } from '../utils/quizLogic';

interface ModelQuizPanelProps {
  model: AtomicModelSpec;
  previousProgress?: ModelQuizProgress;
  onQuizComplete: (modelId: string, score: number, total: number) => void;
  onAdvanceNextModel?: () => void;
}

export function ModelQuizPanel({
  model,
  previousProgress,
  onQuizComplete,
  onAdvanceNextModel,
}: ModelQuizPanelProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Reset quiz state whenever user switches to a different atomic model
  useEffect(() => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  }, [model.id]);

  const questions = model.quizzes;
  const currentQ = questions[questionIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctIndex;

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      onQuizComplete(model.id, score, questions.length);
    }
  };

  const handleRetry = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const band = getGcseGradeBand(score, questions.length);
    const passed = score / questions.length >= 0.75;

    return (
      <div className="space-y-4" data-testid="model-quiz-summary">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-xs font-mono text-slate-500">
            {model.year} · {model.scientist} Quiz Complete
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Score: <span className="font-mono tabular-nums">{score} / {questions.length}</span>
            </h3>
            <span
              className={`text-xs font-semibold ${
                passed ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {passed ? 'Mastered (≥75%)' : 'Review Recommended'}
            </span>
          </div>
          <div className="text-xs font-semibold text-[#1D4ED8]">{band.gradeLabel}</div>
          <p className="text-sm text-slate-600 leading-relaxed">{band.feedback}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry Quiz
          </button>

          {onAdvanceNextModel && model.nextModelId && (
            <button
              type="button"
              onClick={onAdvanceNextModel}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              Next Historical Model
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="model-quiz-panel">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-mono tabular-nums">
          Question {questionIndex + 1} of {questions.length} · {currentQ.specRef}
        </span>
        {previousProgress && (
          <span className="font-mono tabular-nums">
            Best: {previousProgress.bestScore}/{previousProgress.totalQuestions}
          </span>
        )}
      </div>

      {/* Slim progress track */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-[#1D4ED8] transition-all duration-200"
          style={{ width: `${((questionIndex + (isAnswered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <h3 className="text-sm font-semibold text-slate-900 leading-snug">
        {currentQ.prompt}
      </h3>

      <div className="space-y-2">
        {currentQ.options.map((opt, idx) => {
          const chosen = selectedOption === idx;
          const correctOpt = idx === currentQ.correctIndex;

          let btnClasses =
            'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300';
          if (isAnswered) {
            if (correctOpt) {
              btnClasses = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
            } else if (chosen && !correctOpt) {
              btnClasses = 'bg-red-50 border-red-400 text-red-950';
            } else {
              btnClasses = 'bg-slate-50/50 border-slate-200 text-slate-500';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs leading-relaxed transition-colors flex items-start justify-between gap-2.5 cursor-pointer disabled:cursor-default ${btnClasses}`}
            >
              <span>
                <span className="font-mono font-semibold mr-2">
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
          className={`p-3.5 rounded-lg border text-xs leading-relaxed space-y-1.5 ${
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-amber-50/70 border-amber-200 text-amber-950'
          }`}
        >
          <div className="font-semibold">
            {isCorrect ? 'Correct — AQA Mark Scheme Check' : 'Not quite — AQA Mark Scheme Check'}
          </div>
          <p>{currentQ.explanation}</p>
        </div>
      )}

      {isAnswered && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
          >
            {questionIndex + 1 < questions.length ? 'Next Question' : 'View Quiz Result'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
