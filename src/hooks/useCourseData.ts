import { useState, useEffect } from 'react';
import type {
  CapstoneCriterion,
  ClusterVm,
  ExamQuestion,
  Flashcard,
  FormulaItem,
  GlossaryEntry,
  PythonLab,
  Week,
} from '../types/course';

export interface WeeksBundle {
  weeks: Week[];
  totalLessons: number;
  capstoneRubric: CapstoneCriterion[];
  totalClusterVmsEstimate: number;
}

export interface StudyBundle {
  flashcards: Flashcard[];
  formulaSheet: FormulaItem[];
  glossary: GlossaryEntry[];
}

const byWeek = <T extends { weekId: number }>(items: T[]): T[] =>
  [...items].sort((a, b) => a.weekId - b.weekId);

let weeksPromise: Promise<WeeksBundle> | null = null;
let pythonLabsPromise: Promise<PythonLab[]> | null = null;
let clusterVmsPromise: Promise<ClusterVm[]> | null = null;
let studyPromise: Promise<StudyBundle> | null = null;
let examPromise: Promise<ExamQuestion[]> | null = null;
let glossaryPromise: Promise<GlossaryEntry[]> | null = null;

export function loadWeeksBundle(): Promise<WeeksBundle> {
  if (!weeksPromise) {
    weeksPromise = Promise.all([
      import('../data/week0'),
      import('../data/weeks1to3'),
      import('../data/weeks4to6'),
      import('../data/weeks7to9'),
      import('../data/weeks10to12'),
      import('../data/week13'),
      import('../data/week14'),
      import('../data/llmAulas'),
    ]).then(([w0, w13, w46, w79, w1012, w13new, w14new, llm]) => {
      const weeks: Week[] = llm.comAulasLlm([
        ...w0.week0,
        ...w13.weeks1to3,
        ...w46.weeks4to6,
        ...w79.weeks7to9,
        ...w1012.weeks10to12,
        ...w13new.week13,
        ...w14new.week14,
      ]).sort((a, b) => a.id - b.id);

      const totalLessons = weeks.reduce((sum, w) => sum + w.lessons.length, 0);
      const uniqueClusterIds = new Set(weeks.map((w) => w.clusterVmId).filter(Boolean));

      return {
        weeks,
        totalLessons,
        capstoneRubric: w14new.capstoneRubric,
        totalClusterVmsEstimate: uniqueClusterIds.size,
      };
    });
  }
  return weeksPromise;
}

export function loadPythonLabs(): Promise<PythonLab[]> {
  if (!pythonLabsPromise) {
    pythonLabsPromise = Promise.all([
      import('../data/pythonLabs'),
      import('../data/week0'),
      import('../data/week13'),
      import('../data/week14'),
      import('../data/llmLabs'),
    ]).then(([base, w0, w13, w14, llm]) =>
      byWeek([
        ...base.pythonLabs,
        ...w0.week0Labs,
        ...w13.week13Labs,
        ...w14.week14Labs,
        ...llm.llmLabs,
      ])
    );
  }
  return pythonLabsPromise;
}

export function loadClusterVms(): Promise<ClusterVm[]> {
  if (!clusterVmsPromise) {
    clusterVmsPromise = import('../data/clusterVms').then((m) => m.clusterVms);
  }
  return clusterVmsPromise;
}

export function loadGlossary(): Promise<GlossaryEntry[]> {
  if (!glossaryPromise) {
    glossaryPromise = Promise.all([import('../data/glossary'), import('../data/llmExtras')]).then(
      ([m, llm]) => [...m.glossaryEntries, ...llm.llmGlossary]
    );
  }
  return glossaryPromise;
}

export function loadStudyBundle(): Promise<StudyBundle> {
  if (!studyPromise) {
    studyPromise = Promise.all([
      import('../data/studyAssets'),
      import('../data/week0'),
      import('../data/week13'),
      import('../data/week14'),
      loadGlossary(),
      import('../data/llmExtras'),
    ]).then(([base, w0, w13, w14, glossary, llm]) => ({
      flashcards: byWeek([
        ...base.flashcards,
        ...w0.week0Flashcards,
        ...w13.week13Flashcards,
        ...w14.week14Flashcards,
        ...llm.llmFlashcards,
      ]),
      formulaSheet: byWeek([...base.formulaSheet, ...llm.llmFormulas]),
      glossary,
    }));
  }
  return studyPromise;
}

export function loadExamQuestions(): Promise<ExamQuestion[]> {
  if (!examPromise) {
    examPromise = Promise.all([
      import('../data/studyAssets'),
      import('../data/week0'),
      import('../data/week13'),
      import('../data/week14'),
      import('../data/llmExtras'),
    ]).then(([base, w0, w13, w14, llm]) =>
      byWeek([
        ...base.examQuestions,
        ...w0.week0Exam,
        ...w13.week13Exam,
        ...w14.week14Exam,
        ...llm.llmExam,
      ])
    );
  }
  return examPromise;
}

export function useAsyncData<T>(loader: () => Promise<T>, enabled = true): {
  data: T | null;
  loading: boolean;
  error: string | null;
} {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    loader()
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [loader, enabled]);

  return { data, loading, error };
}
