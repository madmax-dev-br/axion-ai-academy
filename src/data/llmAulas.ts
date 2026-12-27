import type { Lesson, Week } from '../types/course';
import { aulaAtencao } from './llmAtencao';
import { aulaMoe } from './llmMoe';
import { aulaFichas } from './llmFichas';
import { aulaPrefill } from './llmPrefill';
import { aulaContexto } from './llmContexto';
import { aulaLocal } from './llmLocal';
import { aulaVelocidade } from './llmVelocidade';
import { aulaRaciocinio } from './llmRaciocinio';
import { aulaPorDentro } from './llmPorDentro';
import { aulaHarness } from './llmHarness';
import { aulaMemoria } from './llmMemoria';
import { aulaEscolha } from './llmEscolha';

// Aulas sobre LLMs atuais, somadas ao fim das semanas a que pertencem.
const aulasLlm: Lesson[] = [
  aulaAtencao,
  aulaMoe,
  aulaFichas,
  aulaPrefill,
  aulaContexto,
  aulaLocal,
  aulaVelocidade,
  aulaRaciocinio,
  aulaPorDentro,
  aulaHarness,
  aulaMemoria,
  aulaEscolha,
];

export function comAulasLlm(semanas: Week[]): Week[] {
  return semanas.map((w) => ({
    ...w,
    lessons: [...w.lessons, ...aulasLlm.filter((l) => l.weekId === w.id)],
  }));
}
