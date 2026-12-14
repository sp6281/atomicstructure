/**
 * Pure quiz scoring, mastery tracking, and persistence utilities.
 */

export interface ModelQuizProgress {
  bestScore: number;
  totalQuestions: number;
  completed: boolean;
  lastAttemptAt: string;
}

export interface AppProgressState {
  modelQuizzes: Record<string, ModelQuizProgress>;
  finalExamBest: { score: number; total: number } | null;
}

export const PROGRESS_STORAGE_KEY = 'atomlab_gcse_progress_v1';

export const EMPTY_PROGRESS: AppProgressState = {
  modelQuizzes: {},
  finalExamBest: null,
};

export function isModelMastered(progress: ModelQuizProgress | undefined): boolean {
  if (!progress || progress.totalQuestions <= 0) return false;
  return progress.bestScore / progress.totalQuestions >= 0.75;
}

export function calculateOverallMastery(
  modelIds: string[],
  modelQuizzes: Record<string, ModelQuizProgress>
): { masteredCount: number; totalModels: number; percentage: number } {
  const totalModels = modelIds.length;
  if (totalModels === 0) return { masteredCount: 0, totalModels: 0, percentage: 0 };
  const masteredCount = modelIds.filter((id) => isModelMastered(modelQuizzes[id])).length;
  return {
    masteredCount,
    totalModels,
    percentage: Math.round((masteredCount / totalModels) * 100),
  };
}

export function getGcseGradeBand(score: number, total: number): {
  gradeLabel: string;
  feedback: string;
} {
  if (total <= 0) {
    return { gradeLabel: 'Unassessed', feedback: 'Complete the quiz to receive feedback.' };
  }
  const ratio = score / total;
  if (ratio >= 0.9) {
    return {
      gradeLabel: 'Grade 8–9 Standard',
      feedback: 'Outstanding grasp of AQA atomic structure evidence and explanations.',
    };
  }
  if (ratio >= 0.75) {
    return {
      gradeLabel: 'Grade 6–7 Standard',
      feedback: 'Secure understanding. Review any missed mark-scheme details below.',
    };
  }
  if (ratio >= 0.5) {
    return {
      gradeLabel: 'Grade 4–5 Standard',
      feedback: 'Good foundations. Re-run the simulation to reinforce the key experimental evidence.',
    };
  }
  return {
    gradeLabel: 'Developing',
    feedback: 'Explore the interactive lab controls and key facts before retrying.',
  };
}

export function recordModelQuizAttempt(
  state: AppProgressState,
  modelId: string,
  score: number,
  totalQuestions: number,
  timestampIso: string = new Date().toISOString()
): AppProgressState {
  const existing = state.modelQuizzes[modelId];
  const bestScore = existing ? Math.max(existing.bestScore, score) : score;
  return {
    ...state,
    modelQuizzes: {
      ...state.modelQuizzes,
      [modelId]: {
        bestScore,
        totalQuestions,
        completed: true,
        lastAttemptAt: timestampIso,
      },
    },
  };
}

export function recordFinalExamAttempt(
  state: AppProgressState,
  score: number,
  total: number
): AppProgressState {
  const prevBest = state.finalExamBest?.score ?? -1;
  return {
    ...state,
    finalExamBest: score >= prevBest ? { score, total } : state.finalExamBest,
  };
}

export function loadProgressFromStorage(): AppProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    return {
      modelQuizzes: parsed.modelQuizzes ?? {},
      finalExamBest: parsed.finalExamBest ?? null,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgressToStorage(state: AppProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}
