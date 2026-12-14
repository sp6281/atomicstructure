import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, HelpCircle } from 'lucide-react';
import { ATOMIC_MODELS, AtomicModelId } from './data/atomicModels';
import {
  AppProgressState,
  calculateOverallMastery,
  loadProgressFromStorage,
  recordFinalExamAttempt,
  recordModelQuizAttempt,
  saveProgressToStorage,
} from './utils/quizLogic';
import { AppView, TopNav } from './components/TopNav';
import { TimelineStrip } from './components/TimelineStrip';
import { ModelQuizPanel } from './components/ModelQuizPanel';
import { TimelineView } from './components/TimelineView';
import { CompareView } from './components/CompareView';
import { FinalExamView } from './components/FinalExamView';
import { DaltonSim } from './components/simulations/DaltonSim';
import { ThomsonSim } from './components/simulations/ThomsonSim';
import { RutherfordSim } from './components/simulations/RutherfordSim';
import { BohrSim } from './components/simulations/BohrSim';
import { ProtonSim } from './components/simulations/ProtonSim';
import { ChadwickSim } from './components/simulations/ChadwickSim';

type RightDeckTab = 'notes' | 'quiz';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('workbench');
  const [selectedModelId, setSelectedModelId] = useState<AtomicModelId>('dalton');
  const [rightTab, setRightTab] = useState<RightDeckTab>('notes');
  const [progress, setProgress] = useState<AppProgressState>(() => loadProgressFromStorage());

  // Persist mastery and quiz scores to localStorage
  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  // Support deep linking via URL parameters (?model=rutherford&view=workbench)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get('model') as AtomicModelId | null;
    if (modelParam && ATOMIC_MODELS.some((m) => m.id === modelParam)) {
      setSelectedModelId(modelParam);
    }
    const viewParam = params.get('view') as AppView | null;
    if (viewParam && ['workbench', 'timeline', 'compare', 'exam'].includes(viewParam)) {
      setActiveView(viewParam);
    }
  }, []);

  const currentModelIndex = ATOMIC_MODELS.findIndex((m) => m.id === selectedModelId);
  const currentModel = ATOMIC_MODELS[currentModelIndex] ?? ATOMIC_MODELS[0];
  const prevModel = currentModelIndex > 0 ? ATOMIC_MODELS[currentModelIndex - 1] : null;
  const nextModel =
    currentModelIndex < ATOMIC_MODELS.length - 1 ? ATOMIC_MODELS[currentModelIndex + 1] : null;

  const overallMastery = calculateOverallMastery(
    ATOMIC_MODELS.map((m) => m.id),
    progress.modelQuizzes
  );

  const handleSelectModel = (id: AtomicModelId) => {
    setSelectedModelId(id);
  };

  const handleModelQuizComplete = (modelId: string, score: number, total: number) => {
    setProgress((prev) => recordModelQuizAttempt(prev, modelId, score, total));
  };

  const handleExamComplete = (score: number, total: number) => {
    setProgress((prev) => recordFinalExamAttempt(prev, score, total));
  };

  const handleOpenFromTimeline = (id: AtomicModelId, openQuiz = false) => {
    setSelectedModelId(id);
    setRightTab(openQuiz ? 'quiz' : 'notes');
    setActiveView('workbench');
  };

  const renderSimulation = () => {
    switch (selectedModelId) {
      case 'dalton':
        return <DaltonSim />;
      case 'thomson':
        return <ThomsonSim />;
      case 'rutherford':
        return <RutherfordSim />;
      case 'bohr':
        return <BohrSim />;
      case 'proton':
        return <ProtonSim />;
      case 'chadwick':
        return <ChadwickSim />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopNav activeView={activeView} onNavigate={setActiveView} />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {activeView === 'workbench' && (
          <div className="space-y-5" data-testid="workbench-view">
            {/* Compact Hero Header Row + Mastery Readout */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  {currentModel.aqaSpec} · Stage {currentModel.order} of {ATOMIC_MODELS.length}
                </div>
                <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 mt-0.5">
                  {currentModel.year}: {currentModel.modelName}
                </h1>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
                <div className="font-mono tabular-nums" data-testid="mastery-counter">
                  Mastery:{' '}
                  <strong className="text-slate-900">
                    {overallMastery.masteredCount}/{overallMastery.totalModels} models
                  </strong>
                </div>
                {progress.finalExamBest && (
                  <div className="font-mono tabular-nums border-l border-slate-200 pl-4">
                    Exam Best:{' '}
                    <strong className="text-[#1D4ED8]">
                      {progress.finalExamBest.score}/{progress.finalExamBest.total}
                    </strong>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive 6-Stage Discovery Timeline Strip */}
            <TimelineStrip
              selectedId={selectedModelId}
              onSelect={handleSelectModel}
              quizProgress={progress.modelQuizzes}
            />

            {/* Two-Zone Sandbox Layout: Left 65% Interactive Stage + Right 35% Concept & Quiz Deck */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Zone: Interactive Experiment Stage */}
              <div className="lg:col-span-8 space-y-4">
                {renderSimulation()}

                {/* Step-by-Step Historical Navigation Footer */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  {prevModel ? (
                    <button
                      type="button"
                      onClick={() => setSelectedModelId(prevModel.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>
                        {prevModel.year} {prevModel.shortName}
                      </span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Start of GCSE timeline</span>
                  )}

                  {nextModel ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModelId(nextModel.id);
                        setRightTab('notes');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <span>
                        Next: {nextModel.year} {nextModel.shortName}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveView('exam')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
                    >
                      <span>Take Final Synthesis Exam</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Right Zone: Concept Notes & Per-Model Quiz Deck */}
              <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
                {/* Clean segmented tab switcher */}
                <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Model learning tabs">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'notes'}
                    onClick={() => setRightTab('notes')}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      rightTab === 'notes'
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    AQA Key Facts
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'quiz'}
                    onClick={() => setRightTab('quiz')}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      rightTab === 'quiz'
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Model Quiz (4)
                  </button>
                </div>

                {rightTab === 'notes' ? (
                  <div className="space-y-4 text-sm">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono text-slate-500">
                        {currentModel.scientist} · {currentModel.year}
                      </div>
                      <h2 className="font-display text-base font-bold text-slate-900">
                        {currentModel.headline}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {currentModel.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      <h3 className="text-xs font-semibold text-slate-900">
                        Experimental Evidence → Conclusion
                      </h3>
                      <ul className="space-y-2.5">
                        {currentModel.observations.map((item, idx) => (
                          <li key={idx} className="text-xs leading-relaxed space-y-0.5">
                            <div className="text-slate-500">
                              <strong className="text-slate-700">Observation:</strong> {item.observation}
                            </div>
                            <div className="text-slate-800 font-medium">
                              <strong className="text-[#1D4ED8]">Deduction:</strong> {item.deduction}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      <h3 className="text-xs font-semibold text-slate-900">
                        Why Did the Model Evolve Next?
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {currentModel.whyReplaced}
                      </p>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setRightTab('quiz')}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
                      >
                        {progress.modelQuizzes[currentModel.id] ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              Retake {currentModel.shortName} Quiz (Best:{' '}
                              {progress.modelQuizzes[currentModel.id].bestScore}/4)
                            </span>
                          </>
                        ) : (
                          <>
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>Test Yourself on {currentModel.shortName}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <ModelQuizPanel
                    model={currentModel}
                    previousProgress={progress.modelQuizzes[currentModel.id]}
                    onQuizComplete={handleModelQuizComplete}
                    onAdvanceNextModel={
                      nextModel
                        ? () => {
                            setSelectedModelId(nextModel.id);
                            setRightTab('notes');
                          }
                        : undefined
                    }
                  />
                )}
              </aside>
            </div>
          </div>
        )}

        {activeView === 'timeline' && (
          <TimelineView
            quizProgress={progress.modelQuizzes}
            onOpenSimulation={handleOpenFromTimeline}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            onSelectModel={(id) => {
              setSelectedModelId(id);
              setRightTab('notes');
              setActiveView('workbench');
            }}
          />
        )}

        {activeView === 'exam' && (
          <FinalExamView
            bestExamScore={progress.finalExamBest}
            onExamComplete={handleExamComplete}
            onJumpToModel={(id) => {
              setSelectedModelId(id);
              setRightTab('notes');
              setActiveView('workbench');
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>AtomLab GCSE · Aligned to AQA GCSE Chemistry (8462) &amp; Physics (8463)</span>
          <span>1803 Dalton · 1897 Thomson · 1911 Rutherford · 1913 Bohr · 1920 Proton · 1932 Chadwick</span>
        </div>
      </footer>
    </div>
  );
}
