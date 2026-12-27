import { useState, useEffect, useCallback } from 'react';
import type { PlaygroundId, UserProgress } from '../types/course';

const STORAGE_KEY = 'axion_ai_academy_progress_v1';
const THEME_KEY = 'axion_ai_academy_theme_v1';

const defaultProgress: UserProgress = {
  completedLessons: [],
  passedQuizzes: {},
  passedPythonLabs: [],
  completedVmObjectives: {},
  validatedClusterVms: [],
  visitedPlaygrounds: [],
  flashcardSm2: {},
  examBestScore: null,
  examPassed: false,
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

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress;
    return { ...defaultProgress, ...JSON.parse(raw) };
  } catch {
    return defaultProgress;
  }
}

export function useCourseProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem(THEME_KEY) as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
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
      return {
        ...prev,
        flashcardSm2: {
          ...prev.flashcardSm2,
          [cardId]: { repetitions, interval, easeFactor, nextReview },
        },
        xp: prev.xp + 5,
      };
    });
  }, []);

  const recordExamResult = useCallback((scorePct: number) => {
    setProgress((prev) => {
      const passed = scorePct >= 75;
      const firstPassBonus = passed && !prev.examPassed ? 500 : 0;
      return {
        ...prev,
        examBestScore: prev.examBestScore === null ? scorePct : Math.max(prev.examBestScore, scorePct),
        examPassed: prev.examPassed || passed,
        xp: prev.xp + firstPassBonus,
      };
    });
  }, []);

  const setLearnerName = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, learnerName: name }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(defaultProgress);
  }, []);

  return {
    progress,
    theme,
    toggleTheme,
    toggleLessonComplete,
    recordQuizScore,
    markPythonLabPassed,
    markVmObjective,
    markPlaygroundVisited,
    reviewFlashcard,
    recordExamResult,
    setLearnerName,
    resetProgress,
  };
}
