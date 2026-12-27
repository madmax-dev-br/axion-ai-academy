import type { UserProgress } from '../types/course';

/** JSON com chaves ordenadas, para comparar valores sem depender da ordem dos campos. */
function canonico(valor: unknown): string {
  return JSON.stringify(valor, (_chave, v) =>
    typeof v === 'object' && v !== null && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v)
            .filter(([, x]) => x !== undefined)
            .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        )
      : v
  );
}

export function progressoIgual(a: unknown, b: unknown): boolean {
  return canonico(a) === canonico(b);
}

function mesclarLista<T extends string>(base: T[], local: T[], conta: T[]): T[] {
  const removidos = new Set(base.filter((x) => !local.includes(x)));
  const novos = local.filter((x) => !base.includes(x));
  return Array.from(new Set([...conta.filter((x) => !removidos.has(x)), ...novos]));
}

/** Para cada chave: vale o que mudou neste aparelho; o resto vem da conta. */
function mesclarMapa<T>(
  base: Record<string, T>,
  local: Record<string, T>,
  conta: Record<string, T>,
  conflito: (local: T, conta: T) => T
): Record<string, T> {
  const saida: Record<string, T> = {};
  for (const k of new Set([...Object.keys(conta), ...Object.keys(local)])) {
    const mudouAqui = !progressoIgual(local[k], base[k]);
    const mudouNaConta = !progressoIgual(conta[k], base[k]);
    if (!mudouAqui) {
      if (k in conta) saida[k] = conta[k];
    } else if (k in local) {
      saida[k] = mudouNaConta && k in conta ? conflito(local[k], conta[k]) : local[k];
    }
  }
  return saida;
}

function mesclarValor<T>(base: T, local: T, conta: T, conflito: (l: T, c: T) => T): T {
  if (progressoIgual(local, base)) return conta;
  if (progressoIgual(conta, base)) return local;
  return conflito(local, conta);
}

/**
 * Junta o progresso deste aparelho com o da conta.
 *
 * `base` é a última versão que os dois tinham em comum. Com ela dá para saber se um
 * item que falta foi apagado aqui ou criado em outro aparelho. Sem base (primeiro
 * login neste aparelho), nada é apagado: os dois lados são somados.
 */
export function mesclarProgresso(
  base: UserProgress | null,
  local: UserProgress,
  conta: UserProgress
): UserProgress {
  const primeiraVez = base === null;
  const b: UserProgress = base ?? {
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
    labCodeDrafts: {},
    learnerName: '',
    xp: 0,
  };
  const maior = (x: number, y: number) => Math.max(x, y);
  // No primeiro login a conta tem preferência; depois, vale a edição feita aqui.
  const preferido = <T,>(l: T, c: T): T => (primeiraVez ? c : l);

  const objetivos: Record<string, string[]> = {};
  for (const vm of new Set([
    ...Object.keys(conta.completedVmObjectives),
    ...Object.keys(local.completedVmObjectives),
  ])) {
    const lista = mesclarLista(
      b.completedVmObjectives[vm] ?? [],
      local.completedVmObjectives[vm] ?? [],
      conta.completedVmObjectives[vm] ?? []
    );
    if (lista.length > 0) objetivos[vm] = lista;
  }

  const ultima = mesclarValor(
    [b.lastWeekId ?? null, b.lastLessonId ?? null] as const,
    [local.lastWeekId ?? null, local.lastLessonId ?? null] as const,
    [conta.lastWeekId ?? null, conta.lastLessonId ?? null] as const,
    preferido
  );

  return {
    completedLessons: mesclarLista(b.completedLessons, local.completedLessons, conta.completedLessons),
    passedQuizzes: mesclarMapa(b.passedQuizzes, local.passedQuizzes, conta.passedQuizzes, maior),
    passedPythonLabs: mesclarLista(b.passedPythonLabs, local.passedPythonLabs, conta.passedPythonLabs),
    completedVmObjectives: objetivos,
    validatedClusterVms: mesclarLista(
      b.validatedClusterVms,
      local.validatedClusterVms,
      conta.validatedClusterVms
    ),
    visitedPlaygrounds: mesclarLista(
      b.visitedPlaygrounds,
      local.visitedPlaygrounds,
      conta.visitedPlaygrounds
    ),
    flashcardSm2: mesclarMapa(b.flashcardSm2, local.flashcardSm2, conta.flashcardSm2, (l, c) =>
      l.nextReview >= c.nextReview ? l : c
    ),
    examBestScore: mesclarValor(b.examBestScore, local.examBestScore, conta.examBestScore, (l, c) =>
      l === null || c === null ? l : Math.max(l, c)
    ),
    examPassed: mesclarValor(b.examPassed, local.examPassed, conta.examPassed, (l) => l),
    capstoneScores: mesclarMapa(
      b.capstoneScores ?? {},
      local.capstoneScores ?? {},
      conta.capstoneScores ?? {},
      preferido
    ),
    certificateIssuedAt: mesclarValor(
      b.certificateIssuedAt,
      local.certificateIssuedAt,
      conta.certificateIssuedAt,
      (l, c) => (l && c ? (l < c ? l : c) : l)
    ),
    lastWeekId: ultima[0] ?? undefined,
    lastLessonId: ultima[1] ?? undefined,
    labCodeDrafts: mesclarMapa(
      b.labCodeDrafts ?? {},
      local.labCodeDrafts ?? {},
      conta.labCodeDrafts ?? {},
      preferido
    ),
    learnerName: mesclarValor(b.learnerName, local.learnerName, conta.learnerName, preferido),
    xp: primeiraVez ? Math.max(local.xp, conta.xp) : Math.max(0, conta.xp + local.xp - b.xp),
  };
}
