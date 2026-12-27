import { useCallback, useEffect, useRef, useState } from 'react';
import type { UserProgress } from '../types/course';
import {
  STORAGE_KEY,
  defaultProgress,
  validateAndNormalizeProgress,
} from '../hooks/useCourseProgress';
import { mesclarProgresso, progressoIgual } from './mesclarProgresso';
import type { Usuario } from './firebase';

const CHAVE_CONTA = 'axion_ai_academy_conta_v1';
const ESPERA_PARA_SALVAR_MS = 5000;
const INTERVALO_AO_VOLTAR_MS = 60000;

/** De quem é o progresso deste navegador e qual foi a última versão sincronizada. */
interface Vinculo {
  uid: string;
  base: UserProgress | null;
}

export interface Conta {
  usuario: { nome: string; email: string } | null;
  situacao: 'desligada' | 'carregando' | 'salvando' | 'salvo' | 'erro';
  pronta: boolean;
  sessaoEncerrada: boolean;
  salvoEm: Date | null;
  erro: string | null;
  preparar: () => void;
  entrar: () => Promise<void>;
  sair: () => Promise<void>;
  apagar: () => Promise<void>;
  tentarDeNovo: () => void;
}

function lerVinculo(): Vinculo | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CONTA) ?? 'null');
    if (!v || typeof v.uid !== 'string') return null;
    const base = v.base ? validateAndNormalizeProgress(v.base) : null;
    return { uid: v.uid, base: base?.ok ? base.progress : null };
  } catch {
    return null;
  }
}

function mensagemDeErro(e: unknown): string | null {
  const codigo = (e as { code?: string })?.code ?? '';
  if (codigo === 'auth/popup-closed-by-user' || codigo === 'auth/cancelled-popup-request') return null;
  if (codigo === 'auth/popup-blocked') {
    return 'O navegador bloqueou a janela do Google. Libere pop-ups para este site e tente de novo.';
  }
  if (codigo === 'auth/user-mismatch') return 'Escolha a mesma conta do Google que está em uso aqui.';
  if (codigo === 'auth/network-request-failed' || codigo === 'unavailable' || !navigator.onLine) {
    return 'Sem conexão com a conta. O progresso continua salvo neste navegador.';
  }
  return 'Não foi possível falar com a conta agora. O progresso continua salvo neste navegador.';
}

export function useConta(
  progress: UserProgress,
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>
): Conta {
  const [vinculoInicial] = useState(lerVinculo);
  const vinculo = useRef<Vinculo | null>(vinculoInicial);
  const progressoAtual = useRef(progress);
  progressoAtual.current = progress;

  const modulo = useRef<typeof import('./firebase') | null>(null);
  const usuarioRef = useRef<Usuario | null>(null);
  const fila = useRef<Promise<boolean>>(Promise.resolve(true));
  const ultimaSincronia = useRef(0);

  const [ligada, setLigada] = useState(vinculoInicial !== null);
  const [pronta, setPronta] = useState(false);
  const [usuario, setUsuario] = useState<Conta['usuario']>(null);
  const [sessaoEncerrada, setSessaoEncerrada] = useState(false);
  const [situacao, setSituacao] = useState<Conta['situacao']>(
    vinculoInicial ? 'carregando' : 'desligada'
  );
  const [salvoEm, setSalvoEm] = useState<Date | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // Progresso e base são sempre gravados juntos, com os valores desta aba. Se uma aba
  // gravasse só um deles, a próxima visita acharia que itens foram apagados.
  const gravarLocal = useCallback((p: UserProgress) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      if (vinculo.current) localStorage.setItem(CHAVE_CONTA, JSON.stringify(vinculo.current));
    } catch {
      // sem espaço no navegador: a conta continua valendo
    }
  }, []);

  const sincronizar = useCallback((): Promise<boolean> => {
    const rodar = async () => {
      const m = modulo.current;
      const u = usuarioRef.current;
      if (!m || !u || vinculo.current?.uid !== u.uid) return false;
      setSituacao('salvando');
      const local = progressoAtual.current;
      const base = vinculo.current.base;
      try {
        const junto = await m.sincronizarNaConta(u.uid, (daConta) => {
          if (daConta === null) return { progresso: local, mudou: true };
          const lido = validateAndNormalizeProgress(daConta);
          if (!lido.ok) throw new Error(lido.error);
          const progresso = mesclarProgresso(base, local, lido.progress);
          return { progresso, mudou: !progressoIgual(progresso, lido.progress) };
        });
        // A conta pode ter mudado durante a espera (saída em outra aba).
        if (usuarioRef.current?.uid !== u.uid || vinculo.current?.uid !== u.uid) return false;
        vinculo.current = { uid: u.uid, base: junto };
        // O que foi feito durante o envio entra por cima do resultado.
        gravarLocal(mesclarProgresso(local, progressoAtual.current, junto));
        setProgress((agora) => {
          const novo = mesclarProgresso(local, agora, junto);
          return progressoIgual(novo, agora) ? agora : novo;
        });
        ultimaSincronia.current = Date.now();
        setSalvoEm(new Date());
        setErro(null);
        setSituacao('salvo');
        return true;
      } catch (e) {
        setErro(mensagemDeErro(e));
        setSituacao('erro');
        return false;
      }
    };
    fila.current = fila.current.then(rodar, rodar);
    return fila.current;
  }, [gravarLocal, setProgress]);

  const limparLocal = useCallback(() => {
    vinculo.current = null;
    usuarioRef.current = null;
    try {
      localStorage.removeItem(CHAVE_CONTA);
    } catch {
      // ignore
    }
    progressoAtual.current = defaultProgress;
    setProgress(defaultProgress);
  }, [setProgress]);

  // O Firebase só é baixado para quem já entrou ou abriu a janela da conta.
  useEffect(() => {
    if (!ligada) return;
    let cancelado = false;
    let parar: (() => void) | undefined;
    import('./firebase')
      .then((m) => {
        if (cancelado) return;
        modulo.current = m;
        parar = m.observarUsuario((u) => {
          setPronta(true);
          if (!u) {
            const saiuEmOutraAba =
              usuarioRef.current !== null && vinculo.current !== null && lerVinculo() === null;
            usuarioRef.current = null;
            setUsuario(null);
            setSituacao('desligada');
            if (saiuEmOutraAba) limparLocal();
            else setSessaoEncerrada(vinculo.current !== null);
            return;
          }
          usuarioRef.current = u;
          setUsuario({ nome: u.displayName ?? '', email: u.email ?? '' });
          setSessaoEncerrada(false);
          if (vinculo.current && vinculo.current.uid !== u.uid) {
            // O progresso daqui é de outra pessoa: não pode entrar nesta conta.
            limparLocal();
            usuarioRef.current = u;
          }
          if (!vinculo.current) vinculo.current = { uid: u.uid, base: null };
          void sincronizar();
        });
      })
      .catch(() => {
        if (cancelado) return;
        setErro('Não foi possível carregar o login. Verifique a conexão e recarregue a página.');
        setSituacao('erro');
      });
    return () => {
      cancelado = true;
      parar?.();
    };
  }, [ligada, limparLocal, sincronizar]);

  useEffect(() => {
    if (!vinculo.current) return;
    gravarLocal(progress);
    if (!usuarioRef.current || progressoIgual(progress, vinculo.current.base)) return;
    const espera = window.setTimeout(() => void sincronizar(), ESPERA_PARA_SALVAR_MS);
    return () => window.clearTimeout(espera);
  }, [progress, gravarLocal, sincronizar]);

  useEffect(() => {
    if (!usuario) return;
    const temNovidade = () =>
      vinculo.current !== null && !progressoIgual(progressoAtual.current, vinculo.current.base);
    const aoTrocarVisibilidade = () => {
      const velha = Date.now() - ultimaSincronia.current > INTERVALO_AO_VOLTAR_MS;
      if (temNovidade() || (document.visibilityState === 'visible' && velha)) void sincronizar();
    };
    const aoConectar = () => void sincronizar();
    document.addEventListener('visibilitychange', aoTrocarVisibilidade);
    window.addEventListener('online', aoConectar);
    return () => {
      document.removeEventListener('visibilitychange', aoTrocarVisibilidade);
      window.removeEventListener('online', aoConectar);
    };
  }, [usuario, sincronizar]);

  const preparar = useCallback(() => setLigada(true), []);

  const entrar = useCallback(async () => {
    setErro(null);
    try {
      await modulo.current?.entrarComGoogle();
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  }, []);

  const sair = useCallback(async () => {
    if (!(await sincronizar())) {
      setErro('Não foi possível salvar o progresso na conta. Conecte-se à internet e saia de novo.');
      return;
    }
    limparLocal();
    setSalvoEm(null);
    await modulo.current?.sairDaConta();
  }, [limparLocal, sincronizar]);

  const apagar = useCallback(async () => {
    const m = modulo.current;
    const u = usuarioRef.current;
    if (!m || !u) return;
    setErro(null);
    try {
      await fila.current;
      await m.apagarConta(u);
      vinculo.current = null;
      localStorage.removeItem(CHAVE_CONTA);
      setSessaoEncerrada(false);
      setSalvoEm(null);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  }, []);

  return {
    usuario,
    situacao,
    pronta,
    sessaoEncerrada,
    salvoEm,
    erro,
    preparar,
    entrar,
    sair,
    apagar,
    tentarDeNovo: () => void sincronizar(),
  };
}
