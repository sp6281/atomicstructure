import { Check } from 'lucide-react';
import { ATOMIC_MODELS, AtomicModelId } from '../data/atomicModels';
import { isModelMastered, ModelQuizProgress } from '../utils/quizLogic';

interface TimelineStripProps {
  selectedId: AtomicModelId;
  onSelect: (id: AtomicModelId) => void;
  quizProgress: Record<string, ModelQuizProgress>;
}

export function TimelineStrip({ selectedId, onSelect, quizProgress }: TimelineStripProps) {
  return (
    <section aria-label="Atomic model discovery timeline" className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="text-xs font-medium text-slate-500">
          Interactive Discovery Timeline · 1803–1932 · AQA GCSE Chemistry 4.1.1.3 &amp; Physics 4.4.1.3
        </div>
        <div className="hidden sm:block text-xs font-mono tabular-nums text-slate-500">
          Select a milestone to load its experiment
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2" role="tablist" aria-label="Historical atomic models">
        {ATOMIC_MODELS.map((model) => {
          const isSelected = model.id === selectedId;
          const progress = quizProgress[model.id];
          const mastered = isModelMastered(progress);

          return (
            <button
              key={model.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelect(model.id)}
              className={`group relative text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] focus-visible:outline-offset-2 ${
                isSelected
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-slate-50/70 text-slate-900 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    isSelected ? 'text-blue-100' : 'text-[#1D4ED8]'
                  }`}
                >
                  {model.year}
                </span>
                {mastered ? (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
                      isSelected ? 'text-emerald-200' : 'text-emerald-700'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Done</span>
                  </span>
                ) : progress ? (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {progress.bestScore}/{progress.totalQuestions}
                  </span>
                ) : null}
              </div>

              <div className="font-display text-sm font-semibold mt-0.5 truncate">
                {model.shortName}
              </div>
              <div
                className={`text-[11px] truncate ${
                  isSelected ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                {model.scientist}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
