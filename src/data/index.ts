import { week0, week0Exam, week0Flashcards, week0Labs } from './week0';
import { weeks1to3 } from './weeks1to3';
import { weeks4to6 } from './weeks4to6';
import { weeks7to9 } from './weeks7to9';
import { weeks10to12 } from './weeks10to12';
import { week13, week13Exam, week13Flashcards, week13Labs } from './week13';
import { capstoneRubric, week14, week14Exam, week14Flashcards, week14Labs } from './week14';
import { pythonLabs as baseLabs } from './pythonLabs';
import { clusterVms } from './clusterVms';
import {
  flashcards as baseFlashcards,
  formulaSheet,
  examQuestions as baseExam,
} from './studyAssets';
import type { ExamQuestion, Flashcard, PythonLab, Week } from '../types/course';

const byWeek = <T extends { weekId: number }>(items: T[]): T[] =>
  [...items].sort((a, b) => a.weekId - b.weekId);

export const allWeeks: Week[] = [
  ...week0,
  ...weeks1to3,
  ...weeks4to6,
  ...weeks7to9,
  ...weeks10to12,
  ...week13,
  ...week14,
].sort((a, b) => a.id - b.id);

export const totalLessonsCount = allWeeks.reduce((sum, w) => sum + w.lessons.length, 0);

export const pythonLabs: PythonLab[] = byWeek([...baseLabs, ...week0Labs, ...week13Labs, ...week14Labs]);
export const flashcards: Flashcard[] = byWeek([...baseFlashcards, ...week0Flashcards, ...week13Flashcards, ...week14Flashcards]);
export const examQuestions: ExamQuestion[] = byWeek([...baseExam, ...week0Exam, ...week13Exam, ...week14Exam]);

export { clusterVms, formulaSheet, capstoneRubric };
