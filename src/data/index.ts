import { weeks1to3 } from './weeks1to3';
import { weeks4to6 } from './weeks4to6';
import { weeks7to9 } from './weeks7to9';
import { weeks10to12 } from './weeks10to12';
import { pythonLabs } from './pythonLabs';
import { clusterVms } from './clusterVms';
import { flashcards, formulaSheet, examQuestions } from './studyAssets';
import type { Week } from '../types/course';

export const allWeeks: Week[] = [
  ...weeks1to3,
  ...weeks4to6,
  ...weeks7to9,
  ...weeks10to12,
].sort((a, b) => a.id - b.id);

export const totalLessonsCount = allWeeks.reduce((sum, w) => sum + w.lessons.length, 0);

export { pythonLabs, clusterVms, flashcards, formulaSheet, examQuestions };
