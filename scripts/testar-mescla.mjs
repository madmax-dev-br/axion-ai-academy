// Uso: npm run testar:mescla   (confere a junção do progresso deste aparelho com o da conta)
import assert from 'node:assert/strict';
import { mesclarProgresso, progressoIgual } from '../src/conta/mesclarProgresso.ts';

const vazio = {
  completedLessons: [], passedQuizzes: {}, passedPythonLabs: [], completedVmObjectives: {},
  validatedClusterVms: [], visitedPlaygrounds: [], flashcardSm2: {}, examBestScore: null,
  examPassed: false, capstoneScores: {}, labCodeDrafts: {}, learnerName: '', xp: 0,
};
const p = (x = {}) => ({ ...structuredClone(vazio), ...x });
const sm2 = (nextReview) => ({ repetitions: 1, interval: 1, easeFactor: 2.5, nextReview });
const casos = {
  'primeiro login soma os dois lados'() {
    const r = mesclarProgresso(null,
      p({ completedLessons: ['a', 'b'], passedQuizzes: { a: 3 }, examBestScore: 60, xp: 10 }),
      p({ completedLessons: ['b', 'c'], passedQuizzes: { a: 1, c: 2 }, examBestScore: 90, examPassed: true, xp: 50 }));
    assert.deepEqual([...r.completedLessons].sort(), ['a', 'b', 'c']);
    assert.deepEqual(r.passedQuizzes, { a: 3, c: 2 });
    assert.equal(r.examBestScore, 90);
    assert.equal(r.examPassed, true);
    assert.equal(r.xp, 50);
  },
  'aparelho novo e vazio recebe tudo da conta'() {
    const conta = p({
      completedLessons: ['a'], completedVmObjectives: { v: ['x'] }, flashcardSm2: { f: sm2(9) }, examBestScore: 80,
      examPassed: true, capstoneScores: { k: 20 }, labCodeDrafts: { l: 'print(1)' }, learnerName: 'Ana', xp: 7,
      certificateIssuedAt: '2026-01-01', lastWeekId: 3, lastLessonId: 'w3-l1',
    });
    assert.ok(progressoIgual(mesclarProgresso(null, p(), conta), conta));
  },
  'primeiro login: rascunho e nome da conta têm preferência'() {
    const r = mesclarProgresso(null,
      p({ labCodeDrafts: { l: 'daqui', m: 'só aqui' }, learnerName: 'Outro' }),
      p({ labCodeDrafts: { l: 'da conta' }, learnerName: 'Ana' }));
    assert.deepEqual(r.labCodeDrafts, { l: 'da conta', m: 'só aqui' });
    assert.equal(r.learnerName, 'Ana');
  },
  'aula desmarcada não volta'() {
    const base = p({ completedLessons: ['a', 'b'], xp: 120 });
    const r = mesclarProgresso(base, p({ completedLessons: ['a'], xp: 60 }), base);
    assert.deepEqual(r.completedLessons, ['a']);
    assert.equal(r.xp, 60);
  },
  'dois aparelhos trabalhando ao mesmo tempo'() {
    const base = p({ completedLessons: ['a'], xp: 60 });
    const r = mesclarProgresso(base,
      p({ completedLessons: ['a', 'b'], xp: 120, lastWeekId: 1, lastLessonId: 'b' }),
      p({ completedLessons: ['a', 'c'], xp: 160, labCodeDrafts: { l: 'x' } }));
    assert.deepEqual([...r.completedLessons].sort(), ['a', 'b', 'c']);
    assert.equal(r.xp, 220);
    assert.deepEqual(r.labCodeDrafts, { l: 'x' });
    assert.equal(r.lastLessonId, 'b');
  },
  'aparelho parado aceita remoção feita em outro'() {
    const base = p({ completedLessons: ['a', 'b'], labCodeDrafts: { l: 'x' }, passedQuizzes: { a: 2 } });
    assert.ok(progressoIgual(mesclarProgresso(base, base, p()), p()));
  },
  'zerar apaga também na conta e preserva o que é novo lá'() {
    const base = p({
      completedLessons: ['a'], passedQuizzes: { a: 3 }, completedVmObjectives: { v: ['x'] }, validatedClusterVms: ['v'],
      flashcardSm2: { f: sm2(5) }, examBestScore: 80, examPassed: true, capstoneScores: { k: 5 },
      labCodeDrafts: { l: 'x' }, learnerName: 'Ana', xp: 9, certificateIssuedAt: '2026-01-01', lastWeekId: 1, lastLessonId: 'a',
    });
    assert.ok(progressoIgual(mesclarProgresso(base, p(), base), p()));
    const r = mesclarProgresso(base, p(), { ...base, completedLessons: ['a', 'n'] });
    assert.deepEqual(r.completedLessons, ['n']);
  },
  'conflitos: maior nota, revisão mais adiante e edição daqui'() {
    const base = p({ passedQuizzes: { a: 1 }, flashcardSm2: { f: sm2(1) }, examBestScore: 50, labCodeDrafts: { l: '0' } });
    const r = mesclarProgresso(base,
      p({ passedQuizzes: { a: 2 }, flashcardSm2: { f: sm2(5) }, examBestScore: 70, labCodeDrafts: { l: 'aqui' } }),
      p({ passedQuizzes: { a: 3 }, flashcardSm2: { f: sm2(9) }, examBestScore: 65, labCodeDrafts: { l: 'lá' } }));
    assert.equal(r.passedQuizzes.a, 3);
    assert.equal(r.flashcardSm2.f.nextReview, 9);
    assert.equal(r.examBestScore, 70);
    assert.equal(r.labCodeDrafts.l, 'aqui');
  },
  'juntar de novo não muda nada'() {
    const local = p({ completedLessons: ['a'], xp: 60, labCodeDrafts: { l: 'x' } });
    const r = mesclarProgresso(null, local, p({ completedLessons: ['c'], xp: 60 }));
    assert.ok(progressoIgual(mesclarProgresso(r, r, r), r));
  },
};
for (const [nome, testar] of Object.entries(casos)) { testar(); console.log('ok  ' + nome); }
console.log(`${Object.keys(casos).length} casos OK`);
