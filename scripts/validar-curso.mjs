// Valida o conteúdo do curso: esquema, KaTeX, viés de gabarito, exemplos e labs.
// Uso: node scripts/validar-curso.mjs [--sem-python] [--arquivo weeks1to3.ts]
import { build } from 'esbuild';
import katex from 'katex';
import { mkdtempSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir, availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const arquivo = argv.includes('--arquivo') ? argv[argv.indexOf('--arquivo') + 1] : null;
const python = process.env.PYTHON || (existsSync('.venv/bin/python') ? resolve('.venv/bin/python') : 'python3');
const dir = mkdtempSync(join(tmpdir(), 'axion-'));
const erros = [];
const erro = (m) => erros.push(m);

const out = join(dir, 'd.mjs');
await build({ entryPoints: [`src/data/${arquivo ?? 'index.ts'}`], bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
const mod = await import(pathToFileURL(out));
const arrays = Object.values(mod).filter(Array.isArray);
const weeks = mod.allWeeks ?? arrays.flat().filter((w) => w?.lessons);
// Arquivo com aulas soltas (ex.: llmAtencao.ts): agrupa por semana para poder validar.
const soltas = mod.allWeeks ? [] : Object.values(mod).flat().filter((l) => l?.miniQuiz);
for (const id of new Set(soltas.map((l) => l.weekId))) weeks.push({ id, soltas: true, lessons: soltas.filter((l) => l.weekId === id) });
const labs = mod.pythonLabs ?? arrays.flat().filter((l) => l?.testCode);
const exam = mod.examQuestions ?? arrays.flat().filter((q) => q?.topic && q?.options);
const lessons = weeks.flatMap((w) => w.lessons.map((l) => ({ ...l, w })));

// Esquema
const vistos = new Set();
for (const l of lessons) {
  if (vistos.has(l.id)) erro(`${l.id}: id repetido`);
  vistos.add(l.id);
  if (l.weekId !== l.w.id) erro(`${l.id}: weekId errado`);
  if (!l.number.startsWith(`${l.w.id}.`)) erro(`${l.id}: numero ${l.number} fora da semana`);
  if (l.sections.length < 3) erro(`${l.id}: menos de 3 secoes`);
  if (l.miniQuiz.length < 3) erro(`${l.id}: menos de 3 quizzes`);
  if (!l.references?.length) erro(`${l.id}: sem referencias`);
  for (const r of l.references ?? []) if (!/^https:\/\//.test(r.url)) erro(`${l.id}: url invalida ${r.url}`);
}
for (const w of weeks) {
  if (!w.soltas) w.lessons.forEach((l, i) => l.number !== `${w.id}.${i + 1}` && erro(`${l.id}: numero ${l.number} fora de ordem`));
  if (!arquivo && !labs.some((x) => x.id === w.pythonLabId)) erro(`semana ${w.id}: lab ausente`);
}

// Gabaritos
const quizzes = lessons.flatMap((l) => l.miniQuiz.map((q, i) => ({ ...q, onde: `${l.id} q${i + 1}` })));
for (const q of [...quizzes, ...exam.map((q) => ({ ...q, onde: q.id }))]) {
  if (q.options.length !== 4 || new Set(q.options).size !== 4) erro(`${q.onde}: precisa de 4 opcoes distintas`);
  if (!(q.correctIndex >= 0 && q.correctIndex < q.options.length)) erro(`${q.onde}: correctIndex invalido`);
}
const vies = (nome, qs) => {
  if (!qs.length) return;
  const maisLonga = qs.filter((q) => q.options.every((o, i) => i === q.correctIndex || o.length < q.options[q.correctIndex].length)).length;
  const pos = [0, 1, 2, 3].map((i) => qs.filter((q) => q.correctIndex === i).length);
  console.log(`${nome}: ${qs.length} questoes | posicoes ${pos.join('/')} | correta e a mais longa em ${maisLonga}`);
  if (maisLonga / qs.length > 0.4) erro(`${nome}: correta e a mais longa em ${maisLonga}/${qs.length} (max 40%)`);
  if (qs.length >= 20 && Math.max(...pos) / qs.length > 0.4) erro(`${nome}: posicao da correta concentrada (${pos.join('/')})`);
};
vies('Quizzes', quizzes);
vies('Exame', exam);

// KaTeX
let formulas = 0;
const tex = (s, onde) => {
  formulas++;
  try { katex.renderToString(s, { throwOnError: true, strict: false }); }
  catch (e) { erro(`KaTeX ${onde}: ${s.slice(0, 60)} => ${e.message.slice(0, 80)}`); }
};
const walk = (v, p) => {
  if (typeof v === 'string') {
    if (/(latex|symbol)$/i.test(p)) return tex(v, p);
    if (/code|output|initialFiles|patches|scripts|solution|url/i.test(p)) return;
    const t = v.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '').replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => (tex(m, p), ''));
    for (const m of t.matchAll(/\$([^$\n]+?)\$/g)) tex(m[1], p);
  } else if (v && typeof v === 'object') for (const k in v) walk(v[k], `${p}.${k}`);
};
for (const l of lessons) { const { w, ...r } = l; walk(r, l.id); }
for (const [k, v] of Object.entries(mod)) if (!/week/i.test(k) && !v?.miniQuiz) walk(v, k);

// Python (em paralelo, no maximo 6 processos)
let rodados = 0, locais = 0, seq = 0;
const exec = (args) => new Promise((ok) => execFile(python, args,
  { encoding: 'utf8', timeout: 120000, maxBuffer: 1e8, env: { ...process.env, MPLBACKEND: 'Agg', OMP_NUM_THREADS: '1' } },
  (e, stdout, stderr) => ok({ out: (stdout ?? '').trim(), err: (stderr ?? '') + (e && !stderr ? String(e) : ''), ok: !e })));
const run = (codigo, pre = []) => {
  const f = join(dir, `x${seq++}.py`);
  writeFileSync(f, codigo);
  return exec([...pre, f]);
};
const H = '\nimport json as _j\n_r=[]\nfor _n,_f in VALIDATION_TESTS:\n    try:\n        _f(); _r.append(True)\n    except Exception as _e:\n        _r.append(False); print("FALHA",_n,_e)\nprint(_j.dumps(_r))\n';
const testes = (r) => (r.ok ? JSON.parse(r.out.split('\n').pop()) : []);
const tarefas = [];
if (!argv.includes('--sem-python')) {
  for (const l of lessons) {
    const e = l.codeExample;
    if (e.language !== 'python') continue;
    if (e.runtime === 'local') {
      locais++;
      tarefas.push(async () => { const r = await run(e.code, ['-m', 'py_compile']); if (!r.ok) erro(`${l.id}: sintaxe ${r.err.slice(-160)}`); });
      continue;
    }
    rodados++;
    tarefas.push(async () => {
      const r = await run(e.code);
      if (!r.ok) erro(`${l.id}: codigo falhou ${r.err.slice(-200)}`);
      else if (r.out !== e.expectedOutput.trim()) erro(`${l.id}: saida difere\n--- esperado\n${e.expectedOutput.trim()}\n--- real\n${r.out}`);
    });
  }
  for (const L of labs) {
    tarefas.push(async () => {
      const s = await run(`${L.solutionCode}\n${L.testCode}${H}`), rs = testes(s);
      if (!rs.length || !rs.every(Boolean)) erro(`${L.id}: solucao nao passa ${s.err.slice(-200)} ${s.out.slice(-200)}`);
    }, async () => {
      const rs = testes(await run(`${L.starterCode}\n${L.testCode}${H}`));
      if (rs.length && rs.every(Boolean)) erro(`${L.id}: starter ja passa`);
    });
  }
  const fila = tarefas.values();
  await Promise.all(Array.from({ length: Math.min(6, availableParallelism()) }, async () => { for (const t of fila) await t(); }));
}
rmSync(dir, { recursive: true, force: true });
console.log(`${weeks.length} semanas | ${lessons.length} aulas | ${formulas} formulas | ${rodados} exemplos executados, ${locais} so sintaxe | ${labs.length} labs`);
if (erros.length) { console.error(`\n${erros.length} ERRO(S)\n- ` + erros.join('\n- ')); process.exit(1); }
console.log('OK');
