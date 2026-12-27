import React, { useEffect, useState } from 'react';
import type { Conta } from '../conta/useConta';

const BOTAO_SIMPLES =
  'cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)] disabled:cursor-default disabled:opacity-60';

export const ContaGoogle: React.FC<{ conta: Conta }> = ({ conta }) => {
  const [ocupada, setOcupada] = useState(false);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const { preparar } = conta;

  // Baixa o login antes do clique: assim o navegador não bloqueia a janela do Google.
  useEffect(() => preparar(), [preparar]);

  const executar = (acao: () => Promise<void>) => async () => {
    setOcupada(true);
    await acao();
    setOcupada(false);
    setConfirmarExclusao(false);
  };

  const hora = conta.salvoEm?.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <section aria-label="Conta" className="flex flex-col gap-3.5">
      {conta.usuario ? (
        <>
          <p className="text-[16px] leading-[1.55] text-[var(--tinta)]">
            Você entrou como <strong>{conta.usuario.nome || conta.usuario.email}</strong>
            {conta.usuario.nome && conta.usuario.email ? ` (${conta.usuario.email})` : ''}. O
            progresso vai para a sua conta e aparece em qualquer aparelho onde você entrar.
          </p>
          <p role="status" className="text-[15px] text-[var(--grafite)]">
            {conta.situacao === 'salvando' && 'Salvando na conta.'}
            {conta.situacao === 'salvo' && `Salvo na conta às ${hora}.`}
            {conta.situacao === 'erro' && 'As últimas mudanças ainda não foram para a conta.'}
          </p>
        </>
      ) : (
        <p className="text-[16px] leading-[1.55] text-[var(--grafite)]">
          {conta.sessaoEncerrada
            ? 'Sua sessão terminou. Entre de novo para voltar a salvar na conta. O progresso continua neste navegador.'
            : 'Entre com o Google para salvar o progresso na sua conta e continuar em outro aparelho. Sem conta, ele fica só neste navegador.'}
        </p>
      )}

      {conta.erro && (
        <p
          role="alert"
          className="border-l-[3px] border-[var(--corretor)] py-1 pl-3.5 text-[15px] font-semibold leading-[1.5] text-[var(--corretor)]"
        >
          {conta.erro}
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        {!conta.usuario && (
          <button
            type="button"
            disabled={!conta.pronta || ocupada}
            onClick={executar(conta.entrar)}
            className="cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-5 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:cursor-default disabled:opacity-60"
          >
            Entrar com o Google
          </button>
        )}
        {conta.usuario && conta.situacao === 'erro' && (
          <button type="button" onClick={conta.tentarDeNovo} className={BOTAO_SIMPLES}>
            Salvar de novo
          </button>
        )}
        {conta.usuario && (
          <button type="button" disabled={ocupada} onClick={executar(conta.sair)} className={BOTAO_SIMPLES}>
            Sair da conta
          </button>
        )}
        {conta.usuario && !confirmarExclusao && (
          <button type="button" onClick={() => setConfirmarExclusao(true)} className={BOTAO_SIMPLES}>
            Excluir conta
          </button>
        )}
      </div>

      {conta.usuario && confirmarExclusao && (
        <div className="flex flex-col gap-3 border-l-[3px] border-[var(--corretor)] pl-4">
          <p className="text-[15px] leading-[1.55] text-[var(--tinta)]">
            A conta e o progresso guardado nela serão apagados de vez. O Google pede o login de novo
            para confirmar. Uma cópia do progresso continua neste navegador.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => setConfirmarExclusao(false)} className={BOTAO_SIMPLES}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={ocupada}
              onClick={executar(conta.apagar)}
              className="cursor-pointer rounded-[4px] border-0 bg-[#b92d26] px-4 py-2 text-[15px] font-bold text-white hover:bg-[#96231d] disabled:opacity-60"
            >
              Excluir conta e dados
            </button>
          </div>
        </div>
      )}

      <p className="text-[14px] leading-[1.5] text-[var(--grafite)]">
        {conta.usuario
          ? 'Ao sair, o progresso some deste navegador e volta quando você entrar.'
          : 'A conta guarda nome, e-mail, foto do perfil do Google e o seu progresso, incluindo os rascunhos de código. Você pode excluir tudo quando quiser.'}
      </p>
    </section>
  );
};
