// Uso: node scripts/checar-estilo.mjs arquivo.ts   (compara com a versão BASE e mede o estilo)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';
const BASE = 'ad5683b';
const nome = (process.argv[2] || '').split('/').pop();
if (!/^[\w]+\.ts$/.test(nome)) { console.error('Informe um arquivo de src/data, ex.: week0.ts'); process.exit(2); }
const dir = mkdtempSync(join(tmpdir(), 'estilo-'));
async function carregar(fonte, tag) {
  mkdirSync(join(dir, tag)); const e = join(dir, tag, nome); writeFileSync(e, fonte);
  const o = join(dir, tag + '.mjs');
  await build({ entryPoints: [e], bundle: false, format: 'esm', outfile: o, logLevel: 'error' });
  return import(o);
}
const agora = await carregar(readFileSync(join('src/data', nome), 'utf8'), 'b');
// Arquivo criado depois da BASE: não há com o que comparar, só mede o estilo.
let antes = agora;
try {
  antes = await carregar(execFileSync('git', ['show', `${BASE}:src/data/${nome}`], { maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'ignore'] }).toString(), 'a');
} catch { console.log('(arquivo novo: só o estilo é medido)'); }
const erros = []; const err = (o, m) => erros.push(`${o}: ${m}`);
const FIXOS = new Set(['id','weekId','number','slug','phase','code','expectedOutput','runtime','language','correctIndex','url','kind','formulaLatex','latex','symbol','starterCode','solutionCode','testCode','mathReminderLatex','durationMin','estimatedHours','maxPoints','pythonLabId','clusterVmId','recommendedPlaygroundId','type','difficulty','accent','xp','category']);
const TITULO = new Set(['title','analogyTitle']);
const PROIBIDO = /por baixo do capô|no coração d|brilha|poderos[oa]|robust[oa]s? e|revolucion|mergulh|desvend|jornada|bússola|motor secreto|o segredo|na unha|vale destacar|vale notar|é importante notar|em resumo|não é apenas|não apenas|não só [^.]*mas|mais do que um|perceba a virada|a virada|rigor/gi;
const formulas = s => (s.match(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g) || []).map(x => x.replace(/\$|\s/g, ''));
const semCod = s => s.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, '');
const cont = { trav: 0, excl: 0, neg: 0, car: 0, proib: {} }; let carAntes = 0;
function texto(o, s, chave) {
  const t = semCod(s); cont.car += t.length;
  const tr = (t.match(/—/g) || []).length; if (tr) { cont.trav += tr; err(o, `travessão (${tr})`); }
  cont.excl += (t.match(/!/g) || []).length; cont.neg += (t.match(/\*\*[^*]+/g) || []).length / 2;
  for (const m of t.match(PROIBIDO) || []) err(o, `expressão vetada "${m}"`);
  if (TITULO.has(chave)) {
    if (s.length > 60) err(o, `título com ${s.length} caracteres: ${s}`);
    if (/:/.test(t)) err(o, `título com dois-pontos: ${s}`);
    const p = t.split(/\s+/).slice(1).filter(w => /^\p{L}{4,}$/u.test(w)); const m = p.filter(w => /^\p{Lu}\p{Ll}/u.test(w));
    if (p.length >= 3 && m.length / p.length > 0.6) err(o, `título Com Maiúsculas Demais: ${s}`);
  }
}
const F = [new Set(), new Set()];
function andar(a, b, o, chave) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) return err(o, 'sumiu a lista');
    if (chave !== 'keyTakeaways' && a.length !== b.length) err(o, `tinha ${a.length} itens, agora ${b.length}`);
    for (let i = 0; i < Math.max(a.length, b.length); i++) andar(a[i], b[i], `${o}[${b[i]?.id ?? a[i]?.id ?? i}]`, chave);
  } else if (a && typeof a === 'object') {
    if (!b) return chave === 'callout' ? undefined : err(o, 'sumiu');
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (o.includes('references') && k === 'title') { if (a[k] !== b[k]) err(o, 'título de referência mudou'); continue; }
      andar(a[k], b[k], `${o}.${k}`, k);
    }
    if (a.miniQuiz) {
      const g = x => { const { codeExample, ...r } = x; return new Set(formulas(JSON.stringify(r).replace(/\\\\/g, '\\'))); };
      const A = g(a), B = g(b); const fal = [...A].filter(x => !B.has(x));
      if (fal.length > A.size * 0.12) err(o, `sumiram ${fal.length} de ${A.size} fórmulas: ${fal.slice(0, 8).join('  ')}`);
    }
  } else if (typeof a === 'string') {
    if (FIXOS.has(chave)) { if (a !== b) err(o, 'campo fixo foi alterado'); return; }
    if (typeof b !== 'string') return err(o, 'texto sumiu');
    carAntes += semCod(a).length; texto(o, b, chave);
    if (/workedExample|\.solution$/.test(o)) { const B = new Set(formulas(b)); const f = formulas(a).filter(x => !B.has(x)); if (f.length && !/workedExample/.test(o)) err(o, `fórmula da solução mudou: ${f.slice(0, 4).join('  ')}`); }
    if (/\.workedExample\./.test(o)) { formulas(a).forEach(x => F[0].add(o.split('.workedExample')[0] + '|' + x)); formulas(b).forEach(x => F[1].add(o.split('.workedExample')[0] + '|' + x)); }
  } else if (a !== b) { if (typeof b === 'string') texto(o, b, chave); else err(o, 'valor mudou'); }
}
for (const k of Object.keys(antes)) if (typeof antes[k] !== 'function') andar(antes[k], agora[k], k, k);
for (const x of F[0]) if (!F[1].has(x)) err(x.split('|')[0], `fórmula do exemplo resolvido sumiu: ${x.split('|')[1]}`);
const neg = (cont.neg / cont.car) * 1000;
if (neg > 2.5) err('arquivo', `negrito demais: ${neg.toFixed(1)} por mil caracteres (máx. 2,5)`);
if (cont.excl > cont.car / 4000) err('arquivo', `${cont.excl} pontos de exclamação`);
const lim = Number(process.argv[3] || 40);
erros.slice(0, lim).forEach(e => console.log('- ' + e.slice(0, 260)));
console.log(`${nome}: ${erros.length} problemas | travessões ${cont.trav} | negrito ${neg.toFixed(1)}/mil | texto ${Math.round(100 * cont.car / carAntes)}% do anterior`);
console.log(erros.length ? 'REPROVADO' : 'OK'); process.exit(erros.length ? 1 : 0);
