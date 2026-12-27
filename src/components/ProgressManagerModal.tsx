import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Database,
} from 'lucide-react';
import type { UserProgress } from '../types/course';

interface ProgressManagerModalProps {
  open: boolean;
  progress: UserProgress;
  onClose: () => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => { ok: true } | { ok: false; error: string };
  onResetProgress: () => void;
}

export const ProgressManagerModal: React.FC<ProgressManagerModalProps> = ({
  open,
  progress,
  onClose,
  onExportJson,
  onImportJson,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setConfirmReset(false);
    setFeedback(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleExport = () => {
    try {
      const json = onExportJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `axion-ia-progresso-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback({ kind: 'ok', text: 'Backup do progresso exportado em JSON com sucesso.' });
    } catch {
      setFeedback({ kind: 'err', text: 'Não foi possível gerar o arquivo de exportação.' });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportJson(content);
      if (res.ok) {
        setFeedback({ kind: 'ok', text: 'Progresso validado e restaurado com sucesso!' });
        setConfirmReset(false);
      } else {
        setFeedback({ kind: 'err', text: res.error });
      }
    };
    reader.onerror = () => {
      setFeedback({ kind: 'err', text: 'Falha ao ler o arquivo selecionado.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
    setFeedback({
      kind: 'ok',
      text: 'Todo o progresso local foi zerado (aulas, XP, flashcards, exame e rascunhos de labs).',
    });
  };

  const draftsCount = Object.keys(progress.labCodeDrafts ?? {}).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gerenciar progresso salvo no navegador"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-surface border border-strong shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-subtle">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-primary">Gerenciar Progresso Local</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="rounded-lg p-1.5 text-muted hover:text-primary hover:bg-elevated"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-secondary leading-relaxed">
            Seu progresso fica salvo apenas neste navegador (<code className="font-mono text-cyan-400">localStorage</code>). Use exportar e importar para fazer backup ou transferir seus estudos para outro dispositivo.
          </p>

          {/* Current Stats Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
              <div className="text-muted text-[10px]">XP Total</div>
              <div className="font-mono font-bold text-amber-400">{progress.xp}</div>
            </div>
            <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
              <div className="text-muted text-[10px]">Aulas</div>
              <div className="font-mono font-bold text-primary">{progress.completedLessons.length}</div>
            </div>
            <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
              <div className="text-muted text-[10px]">Labs OK</div>
              <div className="font-mono font-bold text-emerald-400">{progress.passedPythonLabs.length}</div>
            </div>
            <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
              <div className="text-muted text-[10px]">Rascunhos</div>
              <div className="font-mono font-bold text-cyan-400">{draftsCount}</div>
            </div>
          </div>

          {/* Export / Import actions */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-xs font-bold transition"
            >
              <Download className="h-4 w-4" /> Exportar JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-xl bg-elevated hover:bg-subtle text-primary px-4 py-2.5 text-xs font-bold border border-strong transition"
            >
              <Upload className="h-4 w-4 text-cyan-400" /> Importar JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl p-3 text-xs border flex items-start gap-2 ${
                feedback.kind === 'ok'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
              }`}
            >
              {feedback.kind === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Reset with two-step confirmation */}
          <div className="pt-3 border-t border-subtle">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 px-4 py-2.5 text-xs font-bold border border-rose-500/35 transition"
              >
                <Trash2 className="h-4 w-4" /> Zerar todo o progresso
              </button>
            ) : (
              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/40 p-4 space-y-3">
                <div className="flex items-start gap-2 text-xs text-rose-200">
                  <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Confirmação necessária:</strong> esta ação apaga aulas concluídas, notas de quizzes/exame, autoavaliação do capstone, flashcards SM-2, XP e códigos salvos dos labs. Exporte um backup antes se quiser guardar.
                  </span>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg bg-surface hover:bg-elevated px-3.5 py-1.5 text-xs font-semibold text-primary border border-subtle"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Sim, zerar tudo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
