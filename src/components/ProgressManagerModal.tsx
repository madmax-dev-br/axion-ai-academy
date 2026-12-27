import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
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
      setFeedback({ kind: 'ok', text: 'Arquivo de progresso exportado em JSON.' });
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
        setFeedback({ kind: 'ok', text: 'Progresso validado e restaurado neste navegador.' });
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
      text: 'Todo o progresso salvo neste navegador foi apagado.',
    });
  };

  const draftsCount = Object.keys(progress.labCodeDrafts ?? {}).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c241e]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gerenciar progresso salvo no navegador"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[4px] border-2 border-[var(--linha-forte)] bg-[var(--papel)] text-[var(--tinta)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--linha)] px-5 py-4">
          <h2 className="m-0 text-[20px] font-extrabold leading-[1.25] text-[var(--tinta)]">
            Progresso salvo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-transparent bg-transparent text-[var(--grafite)] hover:bg-[var(--papel-suave)] hover:text-[var(--tinta)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <p className="m-0 text-[16px] leading-[1.55] text-[var(--grafite)]">
            Seu progresso fica salvo só neste navegador (
            <code className="rounded-[4px] border border-[var(--linha)] bg-[var(--inline-code-bg)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--tinta)]">
              localStorage
            </code>
            ). Exporte um arquivo JSON para guardar uma cópia ou continuar em outro aparelho.
          </p>

          <dl className="m-0 grid grid-cols-3 gap-4 border-y border-[var(--linha)] py-3.5 text-left">
            <div>
              <dt className="text-[15px] text-[var(--grafite)]">Aulas feitas</dt>
              <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[var(--tinta)]">
                {progress.completedLessons.length}
              </dd>
            </div>
            <div>
              <dt className="text-[15px] text-[var(--grafite)]">Exercícios</dt>
              <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[var(--tinta)]">
                {progress.passedPythonLabs.length}
              </dd>
            </div>
            <div>
              <dt className="text-[15px] text-[var(--grafite)]">Rascunhos</dt>
              <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[var(--tinta)]">
                {draftsCount}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-4 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              Exportar progresso
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2.5 text-[16px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
            >
              Importar arquivo JSON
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
              className={`border-l-[3px] pl-3.5 py-1 text-[15px] leading-[1.5] ${
                feedback.kind === 'ok'
                  ? 'border-[var(--acerto-borda)] text-[var(--tinta)]'
                  : 'border-[var(--corretor)] text-[var(--corretor)] font-semibold'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="border-t border-[var(--linha)] pt-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="cursor-pointer rounded-[4px] border border-[var(--corretor)] bg-transparent px-4 py-2 text-[15px] font-semibold text-[var(--corretor)] hover:bg-[var(--erro-bg)]"
              >
                Zerar todo o progresso
              </button>
            ) : (
              <div className="space-y-3 border-l-[3px] border-[var(--corretor)] pl-4">
                <p className="m-0 text-[15px] leading-[1.55] text-[var(--tinta)]">
                  Confirme antes de apagar. Esta ação remove aulas concluídas, notas de quizzes e
                  da prova final, autoavaliação do projeto final, cartões de revisão e rascunhos de
                  código. Exporte uma cópia antes se quiser guardar.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="cursor-pointer rounded-[4px] border-0 bg-[#b92d26] px-4 py-2 text-[15px] font-bold text-white hover:bg-[#96231d]"
                  >
                    Apagar progresso salvo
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
