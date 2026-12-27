import type { AppTab, PlaygroundId } from '../types/course';

export type StudySubTab = 'flashcards' | 'formulas' | 'glossary';
export type VmSubTab = 'python' | 'cluster' | 'docker';

export interface ParsedRoute {
  tab: AppTab;
  lessonId?: string;
  weekId?: number;
  playgroundId?: PlaygroundId;
  vmSubTab?: VmSubTab;
  pythonLabId?: string;
  clusterVmId?: string;
  studySubTab?: StudySubTab;
  examMode?: 'exam' | 'certificate';
}

const VALID_PLAYGROUNDS = new Set<PlaygroundId>([
  'math-gradient',
  'neural-net',
  'transformer-xray',
  'audio-studio',
  'diffusion-flow',
  'scaling-kv',
]);

export function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { tab: 'home' };
  }

  const [sectionRaw, paramRaw] = cleaned.split('/');
  const section = decodeURIComponent(sectionRaw || '').toLowerCase();
  const param = paramRaw !== undefined ? decodeURIComponent(paramRaw) : undefined;

  switch (section) {
    case 'home':
    case 'inicio':
      return { tab: 'home' };

    case 'aula':
      return { tab: 'curriculum', lessonId: param };

    case 'semana': {
      const parsedNum = param !== undefined && /^\d+$/.test(param) ? Number(param) : undefined;
      return { tab: 'curriculum', weekId: parsedNum };
    }

    case 'aulas':
    case 'curriculo':
    case 'trilha':
      return { tab: 'curriculum' };

    case 'playground':
    case 'playgrounds': {
      if (param && VALID_PLAYGROUNDS.has(param as PlaygroundId)) {
        return { tab: 'playgrounds', playgroundId: param as PlaygroundId };
      }
      return { tab: 'playgrounds' };
    }

    case 'lab':
      return { tab: 'vm', vmSubTab: 'python', pythonLabId: param };

    case 'cluster':
    case 'simulador':
      return { tab: 'vm', vmSubTab: 'cluster', clusterVmId: param };

    case 'docker':
      return { tab: 'vm', vmSubTab: 'docker' };

    case 'vm':
    case 'labs': {
      if (param === 'cluster' || param === 'simulador') return { tab: 'vm', vmSubTab: 'cluster' };
      if (param === 'docker') return { tab: 'vm', vmSubTab: 'docker' };
      return { tab: 'vm', vmSubTab: 'python' };
    }

    case 'flashcards':
      return { tab: 'study', studySubTab: 'flashcards' };

    case 'formulas':
      return { tab: 'study', studySubTab: 'formulas' };

    case 'glossario':
      return { tab: 'study', studySubTab: 'glossary' };

    case 'estudo': {
      if (param === 'formulas') return { tab: 'study', studySubTab: 'formulas' };
      if (param === 'glossario') return { tab: 'study', studySubTab: 'glossary' };
      return { tab: 'study', studySubTab: 'flashcards' };
    }

    case 'certificado':
      return { tab: 'exam', examMode: 'certificate' };

    case 'exame':
      return { tab: 'exam', examMode: param === 'certificado' ? 'certificate' : 'exam' };

    default:
      return { tab: 'home' };
  }
}

export function buildHashRoute(route: ParsedRoute): string {
  switch (route.tab) {
    case 'home':
      return '#/';
    case 'curriculum':
      if (route.lessonId) return `#/aula/${encodeURIComponent(route.lessonId)}`;
      if (route.weekId !== undefined) return `#/semana/${route.weekId}`;
      return '#/aulas';
    case 'playgrounds':
      return route.playgroundId ? `#/playground/${encodeURIComponent(route.playgroundId)}` : '#/playgrounds';
    case 'vm':
      if (route.vmSubTab === 'cluster') {
        return route.clusterVmId
          ? `#/simulador/${encodeURIComponent(route.clusterVmId)}`
          : '#/vm/cluster';
      }
      if (route.vmSubTab === 'docker') return '#/vm/docker';
      return route.pythonLabId ? `#/lab/${encodeURIComponent(route.pythonLabId)}` : '#/vm/python';
    case 'study':
      if (route.studySubTab === 'formulas') return '#/formulas';
      if (route.studySubTab === 'glossary') return '#/glossario';
      return '#/flashcards';
    case 'exam':
      return route.examMode === 'certificate' ? '#/certificado' : '#/exame';
  }
}

export function setWindowHash(hash: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.hash !== hash) {
    window.location.hash = hash;
  }
}
