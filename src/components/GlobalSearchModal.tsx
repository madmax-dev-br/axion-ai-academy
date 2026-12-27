import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  BookOpen,
  BookA,
  Sigma,
  Code2,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import type { FormulaItem, GlossaryEntry, PythonLab, Week } from '../types/course';
import { loadPythonLabs, loadStudyBundle } from '../hooks/useCourseData';
import { InlineMathText, stripLeadingNumber } from './MathText';

interface GlobalSearchModalProps {
  open: boolean;
  weeks: Week[];
  onClose: () => void;
  onSelectLesson: (weekId: number, lessonId: string) => void;
  onSelectGlossary: (weekId: number) => void;
  onSelectFormula: () => void;
  onSelectPythonLab: (labId: string) => void;
}

interface SearchHit {
  id: string;
  kind: 'lesson' | 'glossary' | 'formula' | 'lab';
  title: string;
  subtitle: string;
  badge: string;
  score: number;
  onActivate: () => void;
}

function normalize(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  weeks,
  onClose,
  onSelectLesson,
  onSelectGlossary,
  onSelectFormula,
  onSelectPythonLab,
}) => {
  const [query, setQuery] = useState('');
  const [glossary, setGlossary] = useState<GlossaryEntry[]>([]);
  const [formulas, setFormulas] = useState<FormulaItem[]>([]);
  const [labs, setLabs] = useState<PythonLab[]>([]);
  const [loadingExtra, setLoadingExtra] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    setTimeout(() => inputRef.current?.focus(), 20);

    let cancelled = false;
    setLoadingExtra(true);
    Promise.all([loadStudyBundle(), loadPythonLabs()])
      .then(([study, pyLabs]) => {
        if (!cancelled) {
          setGlossary(study.glossary);
          setFormulas(study.formulaSheet);
          setLabs(pyLabs);
          setLoadingExtra(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingExtra(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo<SearchHit[]>(() => {
    const q = normalize(query.trim());
    const hits: SearchHit[] = [];

    if (!q) {
      // Show quick entry points across lessons and glossary when query is empty
      for (const w of weeks.slice(0, 5)) {
        const first = w.lessons[0];
        if (!first) continue;
        hits.push({
          id: `lesson-${first.id}`,
          kind: 'lesson',
          title: `${first.number} ${first.title}`,
          subtitle: first.tagline,
          badge: `Sem ${w.id}`,
          score: 10,
          onActivate: () => {
            onSelectLesson(w.id, first.id);
            onClose();
          },
        });
      }
      for (const g of glossary.slice(0, 5)) {
        hits.push({
          id: `gl-${g.id}`,
          kind: 'glossary',
          title: g.term,
          subtitle: g.definition,
          badge: `Glossário · S${g.weekId}`,
          score: 5,
          onActivate: () => {
            onSelectGlossary(g.weekId);
            onClose();
          },
        });
      }
      return hits;
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const matchScore = (primary: string, secondary: string): number => {
      const pNorm = normalize(primary);
      const sNorm = normalize(secondary);
      const combined = `${pNorm} ${sNorm}`;
      if (!terms.every((t) => combined.includes(t))) return 0;
      let score = 1;
      if (pNorm.includes(q)) score += 10;
      if (pNorm.startsWith(q)) score += 6;
      for (const t of terms) {
        if (pNorm.includes(t)) score += 3;
      }
      return score;
    };

    for (const w of weeks) {
      for (const l of w.lessons) {
        const sectionTitles = l.sections.map((s) => stripLeadingNumber(s.title)).join(' ');
        const score = matchScore(
          `${l.number} ${l.title}`,
          `${l.tagline} ${w.title} ${sectionTitles} ${l.mathDeepDive.title}`
        );
        if (score > 0) {
          hits.push({
            id: `lesson-${l.id}`,
            kind: 'lesson',
            title: `${l.number} ${l.title}`,
            subtitle: l.tagline,
            badge: `Aula · S${w.id}`,
            score: score + 2,
            onActivate: () => {
              onSelectLesson(w.id, l.id);
              onClose();
            },
          });
        }
      }
    }

    for (const g of glossary) {
      const score = matchScore(g.term, `${g.definition} ${g.category}`);
      if (score > 0) {
        hits.push({
          id: `gl-${g.id}`,
          kind: 'glossary',
          title: g.term,
          subtitle: g.definition,
          badge: `Glossário · S${g.weekId}`,
          score: score + 1,
          onActivate: () => {
            onSelectGlossary(g.weekId);
            onClose();
          },
        });
      }
    }

    for (const f of formulas) {
      const score = matchScore(f.name, `${f.meaning} ${f.whenUsed} ${f.category}`);
      if (score > 0) {
        hits.push({
          id: `fm-${f.id}`,
          kind: 'formula',
          title: f.name,
          subtitle: f.meaning,
          badge: `Fórmula · S${f.weekId}`,
          score,
          onActivate: () => {
            onSelectFormula();
            onClose();
          },
        });
      }
    }

    for (const lab of labs) {
      const score = matchScore(lab.title, `${lab.subtitle} ${lab.scenario}`);
      if (score > 0) {
        hits.push({
          id: `lab-${lab.id}`,
          kind: 'lab',
          title: lab.title,
          subtitle: lab.subtitle,
          badge: `Lab Python · S${lab.weekId}`,
          score,
          onActivate: () => {
            onSelectPythonLab(lab.id);
            onClose();
          },
        });
      }
    }

    return hits.sort((a, b) => b.score - a.score).slice(0, 24);
  }, [
    query,
    weeks,
    glossary,
    formulas,
    labs,
    onClose,
    onSelectFormula,
    onSelectGlossary,
    onSelectLesson,
    onSelectPythonLab,
  ]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      results[activeIdx].onActivate();
    }
  };

  const iconForKind = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'lesson':
        return <BookOpen className="h-4 w-4 text-indigo-400 shrink-0" />;
      case 'glossary':
        return <BookA className="h-4 w-4 text-emerald-400 shrink-0" />;
      case 'formula':
        return <Sigma className="h-4 w-4 text-amber-400 shrink-0" />;
      case 'lab':
        return <Code2 className="h-4 w-4 text-cyan-400 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-4 pt-12 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Busca global do curso AXION IA"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-surface border border-strong shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-subtle">
          <Search className="h-5 w-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Buscar aulas, conceitos, glossário, fórmulas ou labs (ex: RoPE, RAG, PyTorch, derivadas)..."
            className="flex-1 bg-transparent text-sm text-primary placeholder-slate-500 focus:outline-none"
          />
          {loadingExtra && <Loader2 className="h-4 w-4 animate-spin text-muted shrink-0" />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar busca"
            className="rounded-lg p-1.5 text-muted hover:text-primary hover:bg-elevated"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2.5 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-secondary">
              Nenhum resultado para &quot;{query}&quot;. Tente outro termo técnico ou número de aula.
            </div>
          ) : (
            results.map((hit, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  type="button"
                  key={hit.id}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={hit.onActivate}
                  className={`w-full text-left flex items-start gap-3 rounded-2xl px-3.5 py-2.5 transition ${
                    selected ? 'bg-indigo-600/20 border border-indigo-500/40' : 'hover:bg-elevated border border-transparent'
                  }`}
                >
                  <div className="mt-0.5">{iconForKind(hit.kind)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-primary truncate">
                        <InlineMathText text={hit.title} />
                      </span>
                      <span className="shrink-0 rounded-md bg-elevated px-2 py-0.5 font-mono text-[10px] text-cyan-400 border border-subtle">
                        {hit.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-secondary line-clamp-2">
                      <InlineMathText text={hit.subtitle} />
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted shrink-0 mt-1" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-subtle bg-elevated/50 text-[11px] text-muted">
          <span>↑↓ navegar · Enter abrir · Esc fechar</span>
          <span>Aulas · Glossário · Fórmulas · Labs</span>
        </div>
      </div>
    </div>
  );
};
