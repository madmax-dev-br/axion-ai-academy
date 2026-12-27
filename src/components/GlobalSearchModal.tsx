import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, X } from 'lucide-react';
import type { FormulaItem, GlossaryEntry, PythonLab, Week } from '../types/course';
import { loadPythonLabs, loadStudyBundle } from '../hooks/useCourseData';
import { InlineMathText, stripLeadingNumber } from './MathText';
import { formatCategoryLabel } from './labelFormat';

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
  meta: string;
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
      for (const w of weeks.slice(0, 5)) {
        const first = w.lessons[0];
        if (!first) continue;
        hits.push({
          id: `lesson-${first.id}`,
          kind: 'lesson',
          title: `${first.number} ${first.title}`,
          subtitle: first.tagline,
          meta: `Aula, semana ${w.id}`,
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
          meta: `Glossário, semana ${g.weekId}`,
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
            meta: `Aula, semana ${w.id}`,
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
      const score = matchScore(
        g.term,
        `${g.definition} ${g.category} ${formatCategoryLabel(g.category)}`
      );
      if (score > 0) {
        hits.push({
          id: `gl-${g.id}`,
          kind: 'glossary',
          title: g.term,
          subtitle: g.definition,
          meta: `Glossário, semana ${g.weekId}`,
          score: score + 1,
          onActivate: () => {
            onSelectGlossary(g.weekId);
            onClose();
          },
        });
      }
    }

    for (const f of formulas) {
      const score = matchScore(
        f.name,
        `${f.meaning} ${f.whenUsed} ${f.category} ${formatCategoryLabel(f.category)}`
      );
      if (score > 0) {
        hits.push({
          id: `fm-${f.id}`,
          kind: 'formula',
          title: f.name,
          subtitle: f.meaning,
          meta: `Fórmula, semana ${f.weekId}`,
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
          meta: `Exercício Python, semana ${lab.weekId}`,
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0c241e]/65 p-4 pt-10 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Buscar no curso Axion IA"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[4px] border-2 border-[var(--linha-forte)] bg-[var(--papel)] text-[var(--tinta)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--linha)] px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-[var(--grafite)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            aria-label="Termo de busca"
            placeholder="Buscar aulas, glossário, fórmulas ou exercícios em Python"
            className="min-w-0 flex-1 border-0 bg-transparent text-[17px] text-[var(--tinta)] focus:outline-none"
          />
          {loadingExtra && (
            <span className="shrink-0 text-[15px] text-[var(--grafite)]">Carregando...</span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar busca"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-transparent bg-transparent text-[var(--grafite)] hover:bg-[var(--papel-suave)] hover:text-[var(--tinta)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--linha)]">
          {results.length === 0 ? (
            <div className="px-5 py-10 text-left text-[16px] text-[var(--grafite)]">
              Nenhum resultado para &quot;{query}&quot;. Tente outro termo ou o número da aula.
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
                  className={`block w-full cursor-pointer border-0 border-l-[3px] px-4 py-3 text-left ${
                    selected
                      ? 'border-l-[var(--caneta)] bg-[var(--papel-suave)]'
                      : 'border-l-transparent bg-transparent hover:bg-[var(--papel-suave)]'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                    <span className="min-w-0 text-[16px] font-bold leading-[1.35] text-[var(--tinta)]">
                      <InlineMathText text={hit.title} />
                    </span>
                    <span className="shrink-0 text-[15px] text-[var(--grafite)] tabular-nums">
                      {hit.meta}
                    </span>
                  </div>
                  <p className="m-0 mt-1 line-clamp-2 text-[15px] leading-[1.45] text-[var(--grafite)]">
                    <InlineMathText text={hit.subtitle} />
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="border-t border-[var(--linha)] bg-[var(--papel-suave)] px-4 py-2.5 text-[15px] text-[var(--grafite)]">
          Use as setas para escolher, Enter para abrir e Esc para fechar.
        </div>
      </div>
    </div>
  );
};
