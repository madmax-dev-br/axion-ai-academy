import type { PythonLab } from '../types/course';

export const llmLabs: PythonLab[] = [
  {
    id: 'lab-w8-memoria',
    weekId: 8,
    title: 'Planejar a memória de um LLM',
    subtitle: 'Calcule se o modelo cabe, quanto contexto sobra e qual é o teto de velocidade.',
    difficulty: 'Avançado',
    xp: 260,
    scenario:
      'Sua equipe quer rodar um LLM numa máquina que já existe. Antes de baixar dezenas de gigabytes, você vai calcular a memória dos pesos, a do KV Cache em camadas completas e de janela, o maior contexto que cabe e a velocidade máxima do decode.',
    mathReminderLatex:
      '\\text{KV} = 2 H_{kv} d_h b\\,(L_c T + L_j \\min(T, W)), \\qquad \\text{tok/s} \\lesssim \\frac{\\text{banda}}{\\text{bytes ativos}}',
    requirements: [
      'Escrever `bytes_pesos(parametros, bits)` com o total de bytes dos pesos.',
      'Escrever `bytes_kv(T, completas, janela_camadas, W, kv_heads, dim, bytes_num=2)` somando camadas completas e de janela.',
      'Escrever `max_contexto(livre, completas, janela_camadas, W, kv_heads, dim, bytes_num=2)` com o maior número inteiro de tokens que cabe em `livre` bytes (0 se nem um token couber).',
      'Escrever `teto_tokens_s(banda, parametros_ativos, bits)` com a banda em bytes por segundo.',
    ],
    starterCode: `def bytes_pesos(parametros, bits):
    """Bytes ocupados por \`parametros\` pesos com \`bits\` bits cada."""
    # TODO
    return 0.0


def bytes_kv(T, completas, janela_camadas, W, kv_heads, dim, bytes_num=2):
    """KV Cache (K e V) para T tokens. Camadas de janela guardam no maximo W tokens."""
    # TODO
    return 0


def max_contexto(livre, completas, janela_camadas, W, kv_heads, dim, bytes_num=2):
    """Maior T inteiro tal que bytes_kv(T, ...) <= livre. Suponha completas >= 1."""
    # TODO
    return 0


def teto_tokens_s(banda, parametros_ativos, bits):
    """Limite do decode: cada token le todos os parametros ativos uma vez."""
    # TODO
    return 0.0


GiB = 2 ** 30
print("KV em 131.072 tokens (GiB):", bytes_kv(131072, 12, 12, 128, 8, 64) / GiB)
`,
    solutionCode: `def bytes_pesos(parametros, bits):
    return parametros * bits / 8


def bytes_kv(T, completas, janela_camadas, W, kv_heads, dim, bytes_num=2):
    por_token = 2 * kv_heads * dim * bytes_num
    return por_token * (completas * T + janela_camadas * min(T, W))


def max_contexto(livre, completas, janela_camadas, W, kv_heads, dim, bytes_num=2):
    por_token = 2 * kv_heads * dim * bytes_num
    # Enquanto T <= W, todas as camadas crescem juntas.
    T = int(livre // (por_token * (completas + janela_camadas)))
    if T <= W:
        return max(T, 0)
    # Depois de W, so as camadas completas continuam crescendo.
    sobra = livre - por_token * janela_camadas * W
    return int(sobra // (por_token * completas))


def teto_tokens_s(banda, parametros_ativos, bits):
    return banda / bytes_pesos(parametros_ativos, bits)


GiB = 2 ** 30
print("KV em 131.072 tokens (GiB):", bytes_kv(131072, 12, 12, 128, 8, 64) / GiB)
print("Contexto que cabe em 18 GiB (Qwen3-8B):", max_contexto(18 * GiB, 36, 0, 0, 8, 128))
print("Teto denso 21B:", round(teto_tokens_s(100e9, 21e9, 4), 1), "tok/s")
print("Teto MoE com 3,6B ativos:", round(teto_tokens_s(100e9, 3.6e9, 4), 1), "tok/s")
`,
    testCode: `
def _t_pesos():
    assert abs(bytes_pesos(8e9, 4) - 4e9) < 1, "8 bilhoes de pesos a 4 bits ocupam 4 GB"
    assert abs(bytes_pesos(10, 16) - 20) < 1e-9, "10 pesos a 16 bits ocupam 20 bytes"

def _t_kv_completa():
    assert bytes_kv(1, 36, 0, 0, 8, 128) == 147456, "Qwen3-8B guarda 147.456 bytes por token em 16 bits"
    assert bytes_kv(10, 36, 0, 0, 8, 128, 1) == 737280, "Com 1 byte por numero o cache cai pela metade"

def _t_kv_janela():
    v = bytes_kv(131072, 12, 12, 128, 8, 64)
    assert v == 2048 * (12 * 131072 + 12 * 128), "Camadas de janela param de crescer em W tokens"
    assert bytes_kv(50, 12, 12, 128, 8, 64) == 2048 * 24 * 50, "Com T menor que W, todas as camadas guardam T tokens"

def _t_max():
    assert max_contexto(18 * 2**30, 36, 0, 0, 8, 128) == 131072, "18 GiB comportam 131.072 tokens"
    for livre in (0, 1000, 49152 * 100, 49152 * 128, 49152 * 128 + 24575, 10**9):
        T = max_contexto(livre, 12, 12, 128, 8, 64)
        assert isinstance(T, int), "Devolva um inteiro"
        assert bytes_kv(T, 12, 12, 128, 8, 64) <= livre, "O contexto devolvido nao cabe na memoria"
        assert bytes_kv(T + 1, 12, 12, 128, 8, 64) > livre, "Ainda cabia mais um token"

def _t_teto():
    assert abs(teto_tokens_s(100e9, 8e9, 4) - 25) < 1e-6, "100 GB/s lendo 4 GB por token dao 25 tok/s"

VALIDATION_TESTS = [
    ("Memoria dos pesos", _t_pesos),
    ("KV Cache com atencao completa", _t_kv_completa),
    ("KV Cache com janela deslizante", _t_kv_janela),
    ("Maior contexto que cabe", _t_max),
    ("Teto de velocidade", _t_teto),
]
`,
    hints: [
      'Um byte tem 8 bits: bytes = parâmetros × bits / 8.',
      'O fator 2 do KV Cache conta K e V. Para as camadas de janela, use min(T, W).',
      'Em max_contexto há dois casos: antes de W todas as camadas crescem; depois de W, só as completas.',
    ],
  },
  {
    id: 'lab-w13-harness',
    weekId: 13,
    title: 'Montar um harness pequeno',
    subtitle: 'Escreva o laço que controla ferramentas, permissões, verificação e contexto.',
    difficulty: 'Avançado',
    xp: 300,
    scenario:
      'O modelo já sabe pedir ferramentas, mas ninguém confere o que ele pede. Você vai escrever o programa em volta dele: executar só o que é permitido, cortar resultados enormes e rodar uma verificação antes de aceitar a resposta. À parte, vai escrever a função que compacta o histórico quando ele cresce.',
    mathReminderLatex: 'p\' = p + (1-p)\\,d\\,p, \\qquad \\text{agente} = \\text{modelo} + \\text{harness}',
    requirements: [
      'Escrever `cortar(texto, limite)`: devolve o texto igual se couber; senão, os primeiros `limite` caracteres seguidos de `" [cortado]"`.',
      'Escrever `compactar(historico, manter)`: se houver mais de `manter` itens, troca os antigos por um único item `{"tipo": "resumo", "texto": "N itens antigos"}` e mantém os últimos `manter`, sem alterar a lista original.',
      'Escrever `rodar(modelo, ferramentas, permitidas, verificar, max_passos=8, limite=200)` seguindo o contrato descrito no código inicial.',
      'Um erro de ferramenta ou um pedido proibido volta ao modelo como resultado, sem derrubar o laço.',
    ],
    starterCode: `def cortar(texto, limite):
    # TODO
    return texto


def compactar(historico, manter):
    # TODO
    return historico


def rodar(modelo, ferramentas, permitidas, verificar, max_passos=8, limite=200):
    """
    A cada passo chama modelo(historico), que devolve um destes dicionarios:
      {"ferramenta": nome, "args": {...}}  ou  {"resposta": texto}
    ("args" pode faltar quando a ferramenta nao recebe argumentos)

    Ferramenta: acrescente ao historico {"tipo": "ferramenta", "nome": nome, "status": s, "texto": t}
      - fora de \`permitidas\` ou inexistente: s = "negado", t = motivo curto (nao execute)
      - excecao na execucao:                  s = "erro",  t = mensagem da excecao
      - sucesso:                              s = "ok",    t = cortar(str(resultado), limite)
    Resposta: chame verificar(texto), que devolve None (aprovada) ou o motivo da falha.
      - aprovada: devolva {"status": "ok", "resposta": texto, "historico": historico}
      - reprovada: acrescente {"tipo": "verificacao", "texto": motivo} e continue
    Se acabarem os passos: {"status": "limite", "resposta": None, "historico": historico}
    """
    historico = []
    # TODO
    return {"status": "limite", "resposta": None, "historico": historico}
`,
    solutionCode: `def cortar(texto, limite):
    return texto if len(texto) <= limite else texto[:limite] + " [cortado]"


def compactar(historico, manter):
    if len(historico) <= manter:
        return list(historico)
    corte = len(historico) - manter
    resumo = {"tipo": "resumo", "texto": f"{corte} itens antigos"}
    return [resumo] + list(historico[corte:])


def rodar(modelo, ferramentas, permitidas, verificar, max_passos=8, limite=200):
    historico = []
    for _ in range(max_passos):
        acao = modelo(historico)
        if "resposta" in acao:
            motivo = verificar(acao["resposta"])
            if motivo is None:
                return {"status": "ok", "resposta": acao["resposta"], "historico": historico}
            historico.append({"tipo": "verificacao", "texto": motivo})
            continue
        nome = acao["ferramenta"]
        if nome not in permitidas or nome not in ferramentas:
            status, texto = "negado", f"{nome} nao esta permitida"
        else:
            try:
                status, texto = "ok", cortar(str(ferramentas[nome](**acao.get("args", {}))), limite)
            except Exception as e:
                status, texto = "erro", str(e)
        historico.append({"tipo": "ferramenta", "nome": nome, "status": status, "texto": texto})
    return {"status": "limite", "resposta": None, "historico": historico}


def modelo_demo(h):
    if not h:
        return {"ferramenta": "somar", "args": {"a": 2, "b": 3}}
    if h[-1]["tipo"] == "ferramenta":
        return {"resposta": "6"}
    return {"resposta": "5"}


saida = rodar(modelo_demo, {"somar": lambda a, b: a + b}, {"somar"},
              lambda r: None if r == "5" else "a soma nao confere")
print(saida["status"], saida["resposta"])
for item in saida["historico"]:
    print(item)
`,
    testCode: `
def _roteiro(acoes):
    it = iter(acoes)
    return lambda h: next(it)

def _t_cortar():
    assert cortar("abc", 3) == "abc", "Texto que cabe nao muda"
    assert cortar("abcdef", 3) == "abc [cortado]", "Corte no limite e avise que cortou"

def _t_compactar():
    h = [{"tipo": "x", "texto": str(i)} for i in range(5)]
    c = compactar(h, 2)
    assert c[0] == {"tipo": "resumo", "texto": "3 itens antigos"} and c[1:] == h[3:], "Resuma os antigos e mantenha os ultimos"
    assert len(h) == 5, "Nao altere a lista original"
    assert compactar(h, 5) == h, "Sem excesso, nada muda"
    assert compactar(h, 0) == [{"tipo": "resumo", "texto": "5 itens antigos"}], "manter=0 deixa so o resumo"

def _t_permissao():
    chamadas = []
    f = {"apagar": lambda: chamadas.append(1)}
    r = rodar(_roteiro([{"ferramenta": "apagar", "args": {}}, {"resposta": "fim"}]), f, set(), lambda t: None)
    assert not chamadas, "A ferramenta proibida foi executada"
    assert r["historico"][0]["status"] == "negado" and r["status"] == "ok", "Registre a negativa e continue"
    r = rodar(_roteiro([{"ferramenta": "nada", "args": {}}, {"resposta": "fim"}]), {}, {"nada"}, lambda t: None)
    assert r["historico"][0]["status"] == "negado", "Ferramenta inexistente tambem e negada"

def _t_erro_corte():
    f = {"div": lambda a, b: a / b, "ler": lambda: "z" * 50}
    r = rodar(_roteiro([{"ferramenta": "div", "args": {"a": 1, "b": 0}}, {"ferramenta": "ler"}, {"resposta": "k"}]),
              f, {"div", "ler"}, lambda t: None, limite=10)
    assert r["historico"][0]["status"] == "erro" and "zero" in r["historico"][0]["texto"], "Devolva a mensagem do erro"
    assert r["historico"][1]["texto"] == "z" * 10 + " [cortado]", "Corte o resultado longo"

def _t_verificacao():
    r = rodar(_roteiro([{"resposta": "ruim"}, {"resposta": "boa"}]), {}, set(), lambda t: None if t == "boa" else "refaca")
    assert r["resposta"] == "boa" and r["historico"] == [{"tipo": "verificacao", "texto": "refaca"}], "Devolva o motivo e tente de novo"

def _t_limite():
    n = []
    def m(h):
        n.append(1)
        return {"resposta": "x"}
    r = rodar(m, {}, set(), lambda t: "nao", max_passos=3)
    assert r["status"] == "limite" and r["resposta"] is None and len(n) == 3, "Pare exatamente em max_passos"

VALIDATION_TESTS = [
    ("Corte de resultado longo", _t_cortar),
    ("Compactacao do historico", _t_compactar),
    ("Permissoes", _t_permissao),
    ("Erros e corte no laco", _t_erro_corte),
    ("Verificacao antes de aceitar", _t_verificacao),
    ("Limite de passos", _t_limite),
]
`,
    hints: [
      'Comece pelo laço: for em range(max_passos), chame o modelo e veja se a chave "resposta" existe.',
      'Confira a permissão antes de executar. Use try/except em volta da ferramenta, não do laço inteiro.',
      'Em compactar, calcule corte = len(historico) - manter. Cuidado com historico[-0:], que devolve a lista toda.',
    ],
  },
];
