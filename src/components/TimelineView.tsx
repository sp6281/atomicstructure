import { ArrowRight, Check, FlaskConical, HelpCircle } from 'lucide-react';
import { ATOMIC_MODELS, AtomicModelId } from '../data/atomicModels';
import { isModelMastered, ModelQuizProgress } from '../utils/quizLogic';

interface TimelineViewProps {
  quizProgress: Record<string, ModelQuizProgress>;
  onOpenSimulation: (id: AtomicModelId, openQuiz?: boolean) => void;
}

export function TimelineView({ quizProgress, onOpenSimulation }: TimelineViewProps) {
  return (
    <div className="space-y-8" data-testid="timeline-view">
      <div className="max-w-3xl space-y-2">
        <div className="text-xs font-mono text-slate-500">
          Chronological Discovery Map · 1803–1932 · AQA Chemistry 4.1.1.3 &amp; Physics 4.4.1.3
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          How Experimental Evidence Replaced Each Atomic Model
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          In AQA GCSE exams, you must explain not only what each model looked like, but which
          specific experimental observation proved the previous model incomplete.
        </p>
      </div>

      <ol className="space-y-4">
        {ATOMIC_MODELS.map((model) => {
          const progress = quizProgress[model.id];
          const mastered = isModelMastered(progress);

          return (
            <li
              key={model.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 transition-colors hover:border-slate-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left column: Date & Milestone Title */}
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <span className="font-semibold text-[#1D4ED8] tabular-nums">{model.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>Stage {model.order} of 6</span>
                    {mastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Mastered
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {model.modelName}
                  </h2>
                  <div className="text-xs text-slate-600">
                    Scientist: <span className="font-medium text-slate-800">{model.scientist}</span>
                  </div>
                  <div className="pt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSimulation(model.id, false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Launch Simulation
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSimulation(model.id, true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      Take {model.shortName} Quiz
                    </button>
                  </div>
                </div>

                {/* Middle column: Key Experiment & Observations */}
                <div className="lg:col-span-4 space-y-2.5 text-sm">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Key Experiment</div>
                    <p className="text-slate-800 mt-0.5 leading-relaxed">{model.keyExperiment}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">What It Explained</div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">{model.whatItSolved}</p>
                  </div>
                </div>

                {/* Right column: Contradiction / Evolution */}
                <div className="lg:col-span-4 rounded-lg bg-slate-50 border border-slate-200/80 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    <span>
                      {model.nextModelId
                        ? 'What Overturned or Extended This Model'
                        : 'GCSE Syllabus Completion'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {model.whyReplaced}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
