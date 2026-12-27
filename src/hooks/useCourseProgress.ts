import { useState, useEffect, useCallback } from 'react';
import type { FlashcardSm2Entry, PlaygroundId, UserProgress } from '../types/course';

export const STORAGE_KEY = 'axion_ai_academy_progress_v1';
const THEME_KEY = 'axion_ai_academy_theme_v1';

const VALID_PLAYGROUNDS = new Set<string>([
  'math-gradient',
  'neural-net',
  'transformer-xray',
  'audio-studio',
  'diffusion-flow',
  'scaling-kv',
]);

export const defaultProgress: UserProgress = {
  completedLessons: [],
  passedQuizzes: {},
  passedPythonLabs: [],
  completedVmObjectives: {},
  validatedClusterVms: [],
  visitedPlaygrounds: [],
  flashcardSm2: {},
  examBestScore: null,
  examPassed: false,
  capstoneScores: {},
  certificateIssuedAt: undefined,
  lastWeekId: undefined,
  lastLessonId: undefined,
  labCodeDrafts: {},
  learnerName: '',
  xp: 0,
};

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  badgeColor: string;
}

export const RANKS: RankInfo[] = [
  { title: 'Explorador de IA', minXp: 0, nextXp: 250, badgeColor: 'text-slate-300' },
  { title: 'Aprendiz de Vetores', minXp: 250, nextXp: 700, badgeColor: 'text-cyan-400' },
  { title: 'Domador de Gradientes', minXp: 700, nextXp: 1400, badgeColor: 'text-emerald-400' },
  { title: 'Arquiteto Neural', minXp: 1400, nextXp: 2300, badgeColor: 'text-indigo-400' },
  { title: 'Mestre Transformer', minXp: 2300, nextXp: 3400, badgeColor: 'text-violet-400' },
  { title: 'Engenheiro Multimodal', minXp: 3400, nextXp: 4600, badgeColor: 'text-amber-400' },
  { title: 'Arquiteto de Fronteira IA', minXp: 4600, nextXp: null, badgeColor: 'text-rose-400' },
];

export function getRankForXp(xp: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

function getLocalDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

/**
 * Validates an imported or stored progress payload and normalizes it into a safe UserProgress.
 * Returns { ok: true, progress } or { ok: false, error }.
 */
export function validateAndNormalizeProgress(
  raw: unknown
): { ok: true; progress: UserProgress } | { ok: false; error: string } {
  const candidate =
    isPlainRecord(raw) && isPlainRecord(raw.progress) ? raw.progress : raw;

  if (!isPlainRecord(candidate)) {
    return { ok: false, error: 'O arquivo não contém um objeto JSON válido de progresso.' };
  }

  // Must contain at least one recognizable AXION progress field
  const knownKeys = [
    'completedLessons',
    'passedQuizzes',
    'passedPythonLabs',
    'flashcardSm2',
    'xp',
    'learnerName',
  ];
  if (!knownKeys.some((k) => k in candidate)) {
    return {
      ok: false,
      error: 'O JSON não possui campos reconhecidos de progresso do AXION IA.',
    };
  }

  const stringArray = (v: unknown, field: string): string[] | null => {
    if (v === undefined) return [];
    if (!Array.isArray(v) || !v.every((x) => typeof x === 'string')) {
      return null;
    }
    return Array.from(new Set(v));
  };

  const completedLessons = stringArray(candidate.completedLessons, 'completedLessons');
  if (!completedLessons) return { ok: false, error: 'Campo "completedLessons" inválido.' };

  const passedPythonLabs = stringArray(candidate.passedPythonLabs, 'passedPythonLabs');
  if (!passedPythonLabs) return { ok: false, error: 'Campo "passedPythonLabs" inválido.' };

  const validatedClusterVms = stringArray(candidate.validatedClusterVms, 'validatedClusterVms');
  if (!validatedClusterVms) return { ok: false, error: 'Campo "validatedClusterVms" inválido.' };

  const visitedRaw = stringArray(candidate.visitedPlaygrounds, 'visitedPlaygrounds');
  if (!visitedRaw) return { ok: false, error: 'Campo "visitedPlaygrounds" inválido.' };
  const visitedPlaygrounds = visitedRaw.filter((id) =>
    VALID_PLAYGROUNDS.has(id)
  ) as PlaygroundId[];

  const passedQuizzes: Record<string, number> = {};
  if (candidate.passedQuizzes !== undefined) {
    if (!isPlainRecord(candidate.passedQuizzes)) {
      return { ok: false, error: 'Campo "passedQuizzes" inválido.' };
    }
    for (const [k, v] of Object.entries(candidate.passedQuizzes)) {
      if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
        return { ok: false, error: `Pontuação inválida em passedQuizzes["${k}"].` };
      }
      passedQuizzes[k] = v;
    }
  }

  const completedVmObjectives: Record<string, string[]> = {};
  if (candidate.completedVmObjectives !== undefined) {
    if (!isPlainRecord(candidate.completedVmObjectives)) {
      return { ok: false, error: 'Campo "completedVmObjectives" inválido.' };
    }
    for (const [k, v] of Object.entries(candidate.completedVmObjectives)) {
      if (!Array.isArray(v) || !v.every((item) => typeof item === 'string')) {
        return { ok: false, error: `Objetivos inválidos em completedVmObjectives["${k}"].` };
      }
      completedVmObjectives[k] = Array.from(new Set(v));
    }
  }

  const flashcardSm2: Record<string, FlashcardSm2Entry> = {};
  if (candidate.flashcardSm2 !== undefined) {
    if (!isPlainRecord(candidate.flashcardSm2)) {
      return { ok: false, error: 'Campo "flashcardSm2" inválido.' };
    }
    for (const [k, v] of Object.entries(candidate.flashcardSm2)) {
      if (!isPlainRecord(v)) {
        return { ok: false, error: `Entrada SM-2 inválida para "${k}".` };
      }
      const { repetitions, interval, easeFactor, nextReview, lastXpDate } = v;
      if (
        typeof repetitions !== 'number' ||
        typeof interval !== 'number' ||
        typeof easeFactor !== 'number' ||
        typeof nextReview !== 'number' ||
        !Number.isFinite(repetitions) ||
        !Number.isFinite(interval) ||
        !Number.isFinite(easeFactor) ||
        !Number.isFinite(nextReview)
      ) {
        return { ok: false, error: `Dados SM-2 inválidos para o cartão "${k}".` };
      }
      flashcardSm2[k] = {
        repetitions: Math.max(0, repetitions),
        interval: Math.max(0, interval),
        easeFactor: Math.max(1.3, easeFactor),
        nextReview,
        ...(typeof lastXpDate === 'string' ? { lastXpDate } : {}),
      };
    }
  }

  let examBestScore: number | null = null;
  if (candidate.examBestScore !== undefined && candidate.examBestScore !== null) {
    if (
      typeof candidate.examBestScore !== 'number' ||
      !Number.isFinite(candidate.examBestScore) ||
      candidate.examBestScore < 0 ||
      candidate.examBestScore > 100
    ) {
      return { ok: false, error: 'Campo "examBestScore" deve ser nulo ou número entre 0 e 100.' };
    }
    examBestScore = candidate.examBestScore;
  }

  const examPassed =
    candidate.examPassed === undefined
      ? examBestScore !== null && examBestScore >= 75
      : typeof candidate.examPassed === 'boolean'
      ? candidate.examPassed
      : null;
  if (examPassed === null) {
    return { ok: false, error: 'Campo "examPassed" deve ser verdadeiro ou falso.' };
  }

  const capstoneScores: Record<string, number> = {};
  if (candidate.capstoneScores !== undefined) {
    if (!isPlainRecord(candidate.capstoneScores)) {
      return { ok: false, error: 'Campo "capstoneScores" inválido.' };
    }
    for (const [k, v] of Object.entries(candidate.capstoneScores)) {
      if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
        return { ok: false, error: `Nota inválida em capstoneScores["${k}"].` };
      }
      capstoneScores[k] = v;
    }
  }

  const labCodeDrafts: Record<string, string> = {};
  if (candidate.labCodeDrafts !== undefined) {
    if (!isPlainRecord(candidate.labCodeDrafts)) {
      return { ok: false, error: 'Campo "labCodeDrafts" inválido.' };
    }
    for (const [k, v] of Object.entries(candidate.labCodeDrafts)) {
      if (typeof v !== 'string') {
        return { ok: false, error: `Rascunho de código inválido em labCodeDrafts["${k}"].` };
      }
      labCodeDrafts[k] = v;
    }
  }

  const learnerName =
    candidate.learnerName === undefined
      ? ''
      : typeof candidate.learnerName === 'string'
      ? candidate.learnerName.slice(0, 120)
      : null;
  if (learnerName === null) {
    return { ok: false, error: 'Campo "learnerName" deve ser texto.' };
  }

  const xp =
    candidate.xp === undefined
      ? 0
      : typeof candidate.xp === 'number' && Number.isFinite(candidate.xp) && candidate.xp >= 0
      ? Math.round(candidate.xp)
      : null;
  if (xp === null) {
    return { ok: false, error: 'Campo "xp" deve ser um número não negativo.' };
  }

  const certificateIssuedAt =
    typeof candidate.certificateIssuedAt === 'string' && candidate.certificateIssuedAt.length > 0
      ? candidate.certificateIssuedAt
      : undefined;

  const lastWeekId =
    typeof candidate.lastWeekId === 'number' && Number.isInteger(candidate.lastWeekId) && candidate.lastWeekId >= 0
      ? candidate.lastWeekId
      : undefined;

  const lastLessonId =
    typeof candidate.lastLessonId === 'string' && candidate.lastLessonId.length > 0
      ? candidate.lastLessonId
      : undefined;

  return {
    ok: true,
    progress: {
      completedLessons,
      passedQuizzes,
      passedPythonLabs,
      completedVmObjectives,
      validatedClusterVms,
      visitedPlaygrounds,
      flashcardSm2,
      examBestScore,
      examPassed,
      capstoneScores,
      certificateIssuedAt,
      lastWeekId,
      lastLessonId,
      labCodeDrafts,
      learnerName,
      xp,
    },
  };
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw);
    const validated = validateAndNormalizeProgress(parsed);
    if (validated.ok) return validated.progress;
    return { ...defaultProgress, ...parsed };
  } catch {
    return defaultProgress;
  }
}

export function useCourseProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem(THEME_KEY) as 'dark' | 'light') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('theme-light');
    } else {
      root.classList.remove('theme-light');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const completedLessons = exists
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      const xpDelta = exists ? -60 : 60;
      return {
        ...prev,
        completedLessons,
        xp: Math.max(0, prev.xp + xpDelta),
      };
    });
  }, []);

  const recordQuizScore = useCallback((lessonId: string, score: number, total: number) => {
    setProgress((prev) => {
      const prevBest = prev.passedQuizzes[lessonId] ?? -1;
      const isNewHigh = score > prevBest;
      const bonusXp = isNewHigh && score === total ? 40 : isNewHigh && prevBest < 0 ? 20 : 0;
      return {
        ...prev,
        passedQuizzes: {
          ...prev.passedQuizzes,
          [lessonId]: Math.max(prevBest, score),
        },
        xp: prev.xp + bonusXp,
      };
    });
  }, []);

  const markPythonLabPassed = useCallback((labId: string, xpReward: number) => {
    setProgress((prev) => {
      if (prev.passedPythonLabs.includes(labId)) return prev;
      return {
        ...prev,
        passedPythonLabs: [...prev.passedPythonLabs, labId],
        xp: prev.xp + xpReward,
      };
    });
  }, []);

  const markVmObjective = useCallback(
    (vmId: string, objectiveId: string, totalObjectives: number, vmXpReward: number) => {
      setProgress((prev) => {
        const currentObjs = prev.completedVmObjectives[vmId] || [];
        if (currentObjs.includes(objectiveId)) return prev;
        const nextObjs = [...currentObjs, objectiveId];
        const allDone = nextObjs.length >= totalObjectives;
        const alreadyValidated = prev.validatedClusterVms.includes(vmId);
        const validatedClusterVms =
          allDone && !alreadyValidated
            ? [...prev.validatedClusterVms, vmId]
            : prev.validatedClusterVms;
        const bonusXp = 25 + (allDone && !alreadyValidated ? vmXpReward : 0);
        return {
          ...prev,
          completedVmObjectives: {
            ...prev.completedVmObjectives,
            [vmId]: nextObjs,
          },
          validatedClusterVms,
          xp: prev.xp + bonusXp,
        };
      });
    },
    []
  );

  const markPlaygroundVisited = useCallback((pgId: PlaygroundId) => {
    setProgress((prev) => {
      if (prev.visitedPlaygrounds.includes(pgId)) return prev;
      return {
        ...prev,
        visitedPlaygrounds: [...prev.visitedPlaygrounds, pgId],
        xp: prev.xp + 30,
      };
    });
  }, []);

  const reviewFlashcard = useCallback((cardId: string, quality: 1 | 3 | 4 | 5) => {
    setProgress((prev) => {
      const existing = prev.flashcardSm2[cardId] || {
        repetitions: 0,
        interval: 0,
        easeFactor: 2.5,
        nextReview: Date.now(),
      };
      let { repetitions, interval, easeFactor } = existing;
      if (quality < 3) {
        repetitions = 0;
        interval = 1;
      } else {
        if (repetitions === 0) interval = 1;
        else if (repetitions === 1) interval = 6;
        else interval = Math.round(interval * easeFactor);
        repetitions += 1;
      }
      easeFactor = Math.max(
        1.3,
        easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
      );
      const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;
      const todayKey = getLocalDateKey();
      const earnedXpToday = existing.lastXpDate === todayKey ? 0 : 5;
      return {
        ...prev,
        flashcardSm2: {
          ...prev.flashcardSm2,
          [cardId]: {
            repetitions,
            interval,
            easeFactor,
            nextReview,
            lastXpDate: todayKey,
          },
        },
        xp: prev.xp + earnedXpToday,
      };
    });
  }, []);

  const recordExamResult = useCallback((scorePct: number) => {
    setProgress((prev) => {
      const passed = scorePct >= 75;
      const firstPassBonus = passed && !prev.examPassed ? 500 : 0;
      return {
        ...prev,
        examBestScore:
          prev.examBestScore === null ? scorePct : Math.max(prev.examBestScore, scorePct),
        examPassed: prev.examPassed || passed,
        xp: prev.xp + firstPassBonus,
      };
    });
  }, []);

  const setCapstoneScore = useCallback((criterionId: string, points: number) => {
    setProgress((prev) => ({
      ...prev,
      capstoneScores: {
        ...(prev.capstoneScores ?? {}),
        [criterionId]: points,
      },
    }));
  }, []);

  const ensureCertificateIssued = useCallback(() => {
    setProgress((prev) => {
      if (prev.certificateIssuedAt) return prev;
      return {
        ...prev,
        certificateIssuedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setLastOpenedLesson = useCallback((weekId: number, lessonId: string) => {
    setProgress((prev) => {
      if (prev.lastWeekId === weekId && prev.lastLessonId === lessonId) return prev;
      return {
        ...prev,
        lastWeekId: weekId,
        lastLessonId: lessonId,
      };
    });
  }, []);

  const saveLabCodeDraft = useCallback((labId: string, code: string) => {
    setProgress((prev) => {
      if (prev.labCodeDrafts?.[labId] === code) return prev;
      return {
        ...prev,
        labCodeDrafts: {
          ...(prev.labCodeDrafts ?? {}),
          [labId]: code,
        },
      };
    });
  }, []);

  const clearLabCodeDraft = useCallback((labId: string) => {
    setProgress((prev) => {
      if (!prev.labCodeDrafts || !(labId in prev.labCodeDrafts)) return prev;
      const nextDrafts = { ...prev.labCodeDrafts };
      delete nextDrafts[labId];
      return {
        ...prev,
        labCodeDrafts: nextDrafts,
      };
    });
  }, []);

  const setLearnerName = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, learnerName: name }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(
      {
        schema: 'axion-ai-academy-progress',
        version: 1,
        exportedAt: new Date().toISOString(),
        progress,
      },
      null,
      2
    );
  }, [progress]);

  const importProgressJson = useCallback(
    (jsonText: string): { ok: true } | { ok: false; error: string } => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        return { ok: false, error: 'Não foi possível ler o arquivo JSON (sintaxe inválida).' };
      }
      const res = validateAndNormalizeProgress(parsed);
      if (!res.ok) return res;
      setProgress(res.progress);
      return { ok: true };
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(defaultProgress);
  }, []);

  return {
    progress,
    setProgress,
    theme,
    toggleTheme,
    toggleLessonComplete,
    recordQuizScore,
    markPythonLabPassed,
    markVmObjective,
    markPlaygroundVisited,
    reviewFlashcard,
    recordExamResult,
    setCapstoneScore,
    ensureCertificateIssued,
    setLastOpenedLesson,
    saveLabCodeDraft,
    clearLabCodeDraft,
    setLearnerName,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
