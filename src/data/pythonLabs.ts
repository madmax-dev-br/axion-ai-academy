import type { PythonLab } from '../types/course';

export const pythonLabs: PythonLab[] = [
  // =========================================================================
  // LAB 1 — Semana 1: Álgebra Linear & Busca Semântica
  // =========================================================================
  {
    id: 'lab-w1',
    weekId: 1,
    title: 'Busca semântica com produto escalar e cosseno',
    subtitle: 'Escreva produto escalar, norma L2, similaridade de cosseno e ranqueamento top-k usando apenas NumPy.',
    difficulty: 'Iniciante',
    xp: 150,
    scenario:
      'Bancos vetoriais como FAISS, Pinecone e Qdrant encontram textos parecidos comparando os vetores (embeddings) de cada documento. Neste laboratório, você escreve as quatro funções em NumPy que medem essa semelhança pelo ângulo entre vetores e devolvem os resultados mais próximos.',
    mathReminderLatex:
      '\\mathbf{a} \\cdot \\mathbf{b} = \\sum_{i=1}^{d} a_i b_i, \\quad \\|\\mathbf{v}\\|_2 = \\sqrt{\\sum_{i=1}^{d} v_i^2}, \\quad \\cos(\\theta) = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{\\|\\mathbf{a}\\|_2 \\|\\mathbf{b}\\|_2}',
    requirements: [
      'Escrever `dot_product(a, b)` devolvendo um `float` com o produto escalar de dois vetores 1D.',
      'Escrever `l2_norm(v)` devolvendo um `float` com o comprimento euclidiano (norma L2) do vetor.',
      'Escrever `cosine_similarity(a, b, eps=1e-12)` devolvendo `0.0` (sem gerar `NaN`) se algum dos vetores for nulo.',
      'Escrever `top_k_similar(query, docs, k=3)` devolvendo uma lista ordenada do maior para o menor score no formato `(indice, score)`, com no máximo `min(k, N)` itens.',
    ],
    starterCode: `import numpy as np


def dot_product(a: np.ndarray, b: np.ndarray) -> float:
    """Calcula o produto escalar (inner product) entre dois vetores 1D."""
    # TODO: converta para float e some os produtos elemento a elemento
    return 0.0


def l2_norm(v: np.ndarray) -> float:
    """Calcula a norma L2 (comprimento euclidiano) de um vetor 1D."""
    # TODO: raiz quadrada da soma dos quadrados
    return 0.0


def cosine_similarity(a: np.ndarray, b: np.ndarray, eps: float = 1e-12) -> float:
    """Calcula a similaridade de cosseno entre a e b, retornando 0.0 se alguma norma for < eps."""
    # TODO: use dot_product e l2_norm com proteção contra divisão por zero
    return 0.0


def top_k_similar(query: np.ndarray, docs: np.ndarray, k: int = 3) -> list[tuple[int, float]]:
    """Retorna os k documentos mais similares à query como [(indice, score), ...] em ordem decrescente."""
    # TODO: calcule a similaridade da query com cada linha de docs, ordene e retorne os top-k
    return []


# --- Demonstração rápida ---
_query = np.array([0.9, 0.4, 0.1])
_docs = np.array([
    [0.1, 0.1, 0.9],   # doc 0: assunto distante
    [0.85, 0.45, 0.05], # doc 1: muito próximo
    [0.45, 0.2, 0.05],  # doc 2: mesma direção, metade da magnitude
    [-0.9, -0.4, -0.1], # doc 3: direção oposta
])
print("Cosine(query, doc1):", round(cosine_similarity(_query, _docs[1]), 4))
print("Top-2 documentos:", top_k_similar(_query, _docs, k=2))
`,
    solutionCode: `import numpy as np


def dot_product(a: np.ndarray, b: np.ndarray) -> float:
    """Calcula o produto escalar (inner product) entre dois vetores 1D."""
    va = np.asarray(a, dtype=np.float64)
    vb = np.asarray(b, dtype=np.float64)
    return float(np.sum(va * vb))


def l2_norm(v: np.ndarray) -> float:
    """Calcula a norma L2 (comprimento euclidiano) de um vetor 1D."""
    vv = np.asarray(v, dtype=np.float64)
    return float(np.sqrt(np.sum(vv * vv)))


def cosine_similarity(a: np.ndarray, b: np.ndarray, eps: float = 1e-12) -> float:
    """Calcula a similaridade de cosseno entre a e b, retornando 0.0 se alguma norma for < eps."""
    denom = l2_norm(a) * l2_norm(b)
    if denom < eps:
        return 0.0
    return float(dot_product(a, b) / denom)


def top_k_similar(query: np.ndarray, docs: np.ndarray, k: int = 3) -> list[tuple[int, float]]:
    """Retorna os k documentos mais similares à query como [(indice, score), ...] em ordem decrescente."""
    docs_arr = np.asarray(docs, dtype=np.float64)
    if k <= 0 or len(docs_arr) == 0:
        return []
    scored = [(i, cosine_similarity(query, docs_arr[i])) for i in range(len(docs_arr))]
    scored.sort(key=lambda item: (-item[1], item[0]))
    return scored[: min(k, len(scored))]


# --- Demonstração rápida ---
_query = np.array([0.9, 0.4, 0.1])
_docs = np.array([
    [0.1, 0.1, 0.9],
    [0.85, 0.45, 0.05],
    [0.45, 0.2, 0.05],
    [-0.9, -0.4, -0.1],
])
print("Cosine(query, doc1):", round(cosine_similarity(_query, _docs[1]), 4))
print("Top-2 documentos:", top_k_similar(_query, _docs, k=2))
`,
    testCode: `import math
import numpy as np


def _test_dot_product():
    val = dot_product(np.array([1.0, 2.0, 3.0]), np.array([4.0, -5.0, 6.0]))
    expected = 12.0
    assert math.isclose(val, expected, abs_tol=1e-6), (
        f"dot_product([1,2,3], [4,-5,6]) deveria retornar {expected}, mas retornou {val}"
    )
    orth = dot_product(np.array([1.0, 0.0]), np.array([0.0, 5.0]))
    assert math.isclose(orth, 0.0, abs_tol=1e-6), (
        f"Vetores ortogonais devem ter produto escalar 0.0, obtido {orth}"
    )


def _test_l2_norm():
    n = l2_norm(np.array([3.0, 4.0]))
    assert math.isclose(n, 5.0, abs_tol=1e-6), (
        f"l2_norm([3, 4]) deveria ser 5.0 (triângulo 3-4-5), mas retornou {n}"
    )
    n0 = l2_norm(np.zeros(4))
    assert math.isclose(n0, 0.0, abs_tol=1e-9), (
        f"l2_norm do vetor nulo deve ser 0.0, obtido {n0}"
    )


def _test_cosine_properties():
    v = np.array([2.0, -1.0, 3.0])
    c_same = cosine_similarity(v, 10.0 * v)
    assert math.isclose(c_same, 1.0, abs_tol=1e-6), (
        f"Similaridade de cosseno deve ser invariante à escala: esperado 1.0, obtido {c_same}"
    )
    c_opp = cosine_similarity(v, -v)
    assert math.isclose(c_opp, -1.0, abs_tol=1e-6), (
        f"Vetores opostos devem ter cosseno -1.0, obtido {c_opp}"
    )
    c_zero = cosine_similarity(v, np.zeros(3))
    assert not math.isnan(c_zero) and math.isclose(c_zero, 0.0, abs_tol=1e-6), (
        f"Vetor nulo deve retornar 0.0 sem NaN, obtido {c_zero}"
    )


def _test_top_k_ranking():
    q = np.array([1.0, 0.0, 0.0])
    docs = np.array([
        [0.0, 1.0, 0.0],    # cos = 0.0
        [0.5, 0.5, 0.0],    # cos = 0.7071
        [10.0, 0.0, 0.0],   # cos = 1.0
        [-1.0, 0.0, 0.0],   # cos = -1.0
    ])
    res = top_k_similar(q, docs, k=2)
    assert len(res) == 2, f"Esperado 2 itens no top-2, obtido {len(res)}"
    assert res[0][0] == 2 and math.isclose(res[0][1], 1.0, abs_tol=1e-6), (
        f"1º lugar deveria ser (2, 1.0), obtido {res[0]}"
    )
    assert res[1][0] == 1 and math.isclose(res[1][1], math.sqrt(0.5), abs_tol=1e-5), (
        f"2º lugar deveria ser (1, 0.7071), obtido {res[1]}"
    )


def _test_top_k_bounds():
    q = np.array([1.0, 2.0])
    docs = np.array([[1.0, 2.0], [2.0, 1.0]])
    res = top_k_similar(q, docs, k=10)
    assert len(res) == 2, (
        f"Quando k > N (10 > 2), top_k_similar deve retornar no máximo N=2 itens, obtido {len(res)}"
    )
    assert res[0][1] >= res[1][1], (
        f"Resultados devem estar em ordem decrescente de score, obtido {res}"
    )


VALIDATION_TESTS = [
    ("Produto escalar (geral e ortogonal)", _test_dot_product),
    ("Norma L2 (triângulo 3-4-5 e vetor nulo)", _test_l2_norm),
    ("Cosseno: invariância a escala, opostos e vetor zero", _test_cosine_properties),
    ("Ranking Top-K ordenado por similaridade", _test_top_k_ranking),
    ("Proteção de limite quando k > número de documentos", _test_top_k_bounds),
]
`,
    hints: [
      'Converta as entradas com `np.asarray(x, dtype=np.float64)` para que a função aceite tanto listas comuns quanto arrays de inteiros.',
      'Em `cosine_similarity`, verifique `if denom < eps: return 0.0` antes de dividir para escapar da divisão por zero.',
      'Em `top_k_similar`, ordene com `key=lambda item: (-item[1], item[0])` (maior score primeiro; índice menor desempata) e recorte com `[:min(k, len(scored))]`.',
    ],
  },

  // =========================================================================
  // LAB 2 — Semana 2: Probabilidade & Teoria da Informação
  // =========================================================================
  {
    id: 'lab-w2',
    weekId: 2,
    title: 'Softmax estável, entropia cruzada e divergência KL',
    subtitle: 'Escreva softmax sem overflow numérico, entropia cruzada com Log-Sum-Exp e divergência KL.',
    difficulty: 'Iniciante',
    xp: 175,
    scenario:
      'Quando uma rede neural produz pontuações (logits) acima de 1000, chamar `np.exp(1000)` estoura o limite do ponto flutuante e vira `inf`, e a divisão seguinte gera `NaN`. Você vai escrever versões estáveis da softmax, da entropia cruzada (usando Log-Sum-Exp) e da divergência KL, contas que aparecem no treino de LLMs e no alinhamento por RLHF.',
    mathReminderLatex:
      '\\text{softmax}(z)_i = \\frac{e^{z_i - m}}{\\sum_j e^{z_j - m}}, \\quad \\mathcal{L}_{\\text{CE}} = -z_y + m + \\log\\sum_j e^{z_j - m}, \\quad D_{\\text{KL}}(P \\| Q) = \\sum_i P_i \\log\\frac{P_i}{Q_i}',
    requirements: [
      'Escrever `stable_softmax(logits)` funcionando em vetores 1D `(C,)` e lotes 2D `(B, C)` ao longo do último eixo, sem overflow.',
      'Escrever `cross_entropy_loss(logits, target_index)` usando Log-Sum-Exp estável, evitando `log(0)` e `inf`.',
      'Escrever `kl_divergence(p, q, eps=1e-12)` calculando a divergência KL em nats (logaritmo natural) e ignorando posições com `p_i = 0` sem gerar `NaN`.',
    ],
    starterCode: `import numpy as np


def stable_softmax(logits: np.ndarray) -> np.ndarray:
    """Softmax numericamente estável ao longo do último eixo (suporta 1D e 2D)."""
    z = np.asarray(logits, dtype=np.float64)
    # TODO: subtraia o máximo por linha (keepdims=True) antes de aplicar np.exp
    return np.zeros_like(z)


def cross_entropy_loss(logits: np.ndarray, target_index: int) -> float:
    """Calcula -log(softmax(logits)[target_index]) usando o truque Log-Sum-Exp."""
    z = np.asarray(logits, dtype=np.float64)
    # TODO: implemente -(z[target_index] - log_sum_exp(z)) de forma estável
    return 0.0


def kl_divergence(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    """Calcula D_KL(P || Q) = sum(p_i * log(p_i / q_i)) em nats, ignorando termos com p_i <= 0."""
    p_arr = np.asarray(p, dtype=np.float64)
    q_arr = np.asarray(q, dtype=np.float64)
    # TODO: proteja q com np.clip(..., eps, None) e some apenas onde p_arr > 0
    return 0.0


# --- Demonstração rápida ---
_extreme_logits = np.array([1000.0, 1001.0, 999.0])
print("Softmax estável:", np.round(stable_softmax(_extreme_logits), 4))
print("Cross-Entropy (alvo=1):", round(cross_entropy_loss(_extreme_logits, 1), 4))
print("KL(P||Q):", round(kl_divergence(np.array([0.7, 0.3]), np.array([0.5, 0.5])), 4))
`,
    solutionCode: `import numpy as np


def stable_softmax(logits: np.ndarray) -> np.ndarray:
    """Softmax numericamente estável ao longo do último eixo (suporta 1D e 2D)."""
    z = np.asarray(logits, dtype=np.float64)
    shifted = z - np.max(z, axis=-1, keepdims=True)
    exps = np.exp(shifted)
    return exps / np.sum(exps, axis=-1, keepdims=True)


def cross_entropy_loss(logits: np.ndarray, target_index: int) -> float:
    """Calcula -log(softmax(logits)[target_index]) usando o truque Log-Sum-Exp."""
    z = np.asarray(logits, dtype=np.float64)
    m = float(np.max(z))
    log_sum_exp = m + float(np.log(np.sum(np.exp(z - m))))
    return float(-(z[target_index] - log_sum_exp))


def kl_divergence(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    """Calcula D_KL(P || Q) = sum(p_i * log(p_i / q_i)) em nats, ignorando termos com p_i <= 0."""
    p_arr = np.asarray(p, dtype=np.float64)
    q_safe = np.clip(np.asarray(q, dtype=np.float64), eps, None)
    mask = p_arr > 0.0
    return float(np.sum(p_arr[mask] * np.log(p_arr[mask] / q_safe[mask])))


# --- Demonstração rápida ---
_extreme_logits = np.array([1000.0, 1001.0, 999.0])
print("Softmax estável:", np.round(stable_softmax(_extreme_logits), 4))
print("Cross-Entropy (alvo=1):", round(cross_entropy_loss(_extreme_logits, 1), 4))
print("KL(P||Q):", round(kl_divergence(np.array([0.7, 0.3]), np.array([0.5, 0.5])), 4))
`,
    testCode: `import math
import numpy as np


def _test_softmax_basic_and_2d():
    z = np.array([1.0, 2.0, 3.0])
    p = stable_softmax(z)
    p_shift = stable_softmax(z + 50.0)
    assert math.isclose(float(np.sum(p)), 1.0, abs_tol=1e-6), (
        f"Softmax deve somar 1.0, mas somou {np.sum(p)}"
    )
    assert np.allclose(p, p_shift, atol=1e-6), (
        f"Softmax deve ser invariante a translação: {p} vs {p_shift}"
    )
    batch = np.array([[0.0, 0.0], [10.0, 0.0]])
    pb = stable_softmax(batch)
    assert pb.shape == (2, 2), f"Shape esperado (2, 2), obtido {pb.shape}"
    assert np.allclose(np.sum(pb, axis=-1), [1.0, 1.0], atol=1e-6), (
        f"Cada linha do batch 2D deve somar 1.0, obtido {np.sum(pb, axis=-1)}"
    )


def _test_softmax_overflow_stability():
    z = np.array([1000.0, 1001.0, 999.0])
    p = stable_softmax(z)
    assert not np.any(np.isnan(p)) and not np.any(np.isinf(p)), (
        f"stable_softmax falhou em logits extremos [1000, 1001, 999]: obtido {p}"
    )
    expected = np.exp([0.0, 1.0, -1.0])
    expected /= expected.sum()
    assert np.allclose(p, expected, atol=1e-6), (
        f"Esperado {expected}, obtido {p}"
    )


def _test_cross_entropy():
    # Uniforme em 4 classes -> perda exata = ln(4)
    ce_unif = cross_entropy_loss(np.zeros(4), 2)
    assert math.isclose(ce_unif, math.log(4), abs_tol=1e-6), (
        f"Cross-Entropy de distribuição uniforme em 4 classes deve ser ln(4)={math.log(4):.6f}, obtido {ce_unif}"
    )
    # Logits extremos
    ce_ext = cross_entropy_loss(np.array([1000.0, 1000.0]), 0)
    assert math.isclose(ce_ext, math.log(2), abs_tol=1e-6), (
        f"Cross-Entropy de [1000, 1000] deve ser ln(2)={math.log(2):.6f}, obtido {ce_ext}"
    )
    # Alta confiança no alvo correto -> perda próxima de 0
    ce_conf = cross_entropy_loss(np.array([20.0, -20.0]), 0)
    assert ce_conf < 1e-6, f"Alta confiança no alvo deve dar perda ~0, obtido {ce_conf}"


def _test_kl_properties():
    p = np.array([0.8, 0.2])
    q = np.array([0.5, 0.5])
    assert math.isclose(kl_divergence(p, p), 0.0, abs_tol=1e-9), (
        f"KL(P || P) deve ser exatamente 0.0, obtido {kl_divergence(p, p)}"
    )
    d_pq = kl_divergence(p, q)
    d_qp = kl_divergence(q, p)
    expected_pq = 0.8 * math.log(0.8 / 0.5) + 0.2 * math.log(0.2 / 0.5)
    assert math.isclose(d_pq, expected_pq, abs_tol=1e-6), (
        f"KL(P||Q) esperado {expected_pq:.6f}, obtido {d_pq:.6f}"
    )
    assert not math.isclose(d_pq, d_qp, abs_tol=1e-3), (
        f"KL deve ser assimétrica: KL(P||Q)={d_pq:.4f} vs KL(Q||P)={d_qp:.4f}"
    )


def _test_kl_zeros():
    p = np.array([1.0, 0.0, 0.0])
    q = np.array([0.5, 0.25, 0.25])
    d = kl_divergence(p, q)
    assert not math.isnan(d) and math.isclose(d, math.log(2.0), abs_tol=1e-6), (
        f"KL com zeros em P deve dar ln(2)={math.log(2.0):.6f} sem NaN, obtido {d}"
    )


VALIDATION_TESTS = [
    ("Softmax 1D/2D: soma 1 e invariância a translação", _test_softmax_basic_and_2d),
    ("Softmax estável sob logits extremos [1000, 1001, 999]", _test_softmax_overflow_stability),
    ("Cross-Entropy com truque Log-Sum-Exp", _test_cross_entropy),
    ("Divergência KL: identidade, valor exato e assimetria", _test_kl_properties),
    ("Divergência KL segura quando P contém zeros", _test_kl_zeros),
]
`,
    hints: [
      'Passe `axis=-1, keepdims=True` em `np.max` e `np.sum` dentro de `stable_softmax` para o mesmo código atender entradas 1D e 2D.',
      'Para o Log-Sum-Exp, faça `m = np.max(z)` e depois `lse = m + np.log(np.sum(np.exp(z - m)))`.',
      'Em `kl_divergence`, filtre os termos com `mask = p_arr > 0` antes do logaritmo; sem isso, `0 * np.log(0)` devolve `NaN`.',
    ],
  },

  // =========================================================================
  // LAB 3 — Semana 3: Cálculo, Gradiente Descendente & Regularização L2
  // =========================================================================
  {
    id: 'lab-w3',
    weekId: 3,
    title: 'Regressão linear com gradiente descendente e L2',
    subtitle: 'Calcule o gradiente do erro quadrático com penalidade L2 e ajuste pesos passo a passo.',
    difficulty: 'Iniciante',
    xp: 180,
    scenario:
      'Ajustar uma reta ou um plano por gradiente descendente mostra o laço de treino na sua forma mais limpa: medir o erro, calcular a derivada e dar um passo na direção oposta. Aqui você junta esse laço com a regularização L2 (Ridge), que segura o tamanho dos pesos para reduzir o overfitting.',
    mathReminderLatex:
      '\\mathcal{L}(\\mathbf{w}, b) = \\frac{1}{N}\\|\\mathbf{X}\\mathbf{w} + b - \\mathbf{y}\\|_2^2 + \\lambda \\|\\mathbf{w}\\|_2^2, \\quad \\nabla_{\\mathbf{w}}\\mathcal{L} = \\frac{2}{N}\\mathbf{X}^\\top(\\hat{\\mathbf{y}} - \\mathbf{y}) + 2\\lambda \\mathbf{w}',
    requirements: [
      'Escrever `mse_ridge_loss(X, y, w, b, l2_lambda=0.0)` aplicando a penalidade L2 só aos pesos `w`, sem penalizar o viés `b`.',
      'Escrever `fit_linear_gd(X, y, lr=0.05, epochs=500, l2_lambda=0.0)` começando com `w` zerado e `b = 0.0`.',
      'Devolver `(w, b, loss_history)`, sendo `loss_history` uma lista com tamanho igual a `epochs`.',
      'Calcular os gradientes analíticos de forma vetorizada para o treino convergir ao mínimo global convexo.',
    ],
    starterCode: `import numpy as np


def mse_ridge_loss(
    X: np.ndarray,
    y: np.ndarray,
    w: np.ndarray,
    b: float,
    l2_lambda: float = 0.0,
) -> float:
    """Calcula MSE + l2_lambda * ||w||_2^2 (sem penalizar o bias b)."""
    # TODO: pred = X @ w + b; retorne mean((pred - y)^2) + l2_lambda * sum(w^2)
    return 0.0


def fit_linear_gd(
    X: np.ndarray,
    y: np.ndarray,
    lr: float = 0.05,
    epochs: int = 500,
    l2_lambda: float = 0.0,
) -> tuple[np.ndarray, float, list[float]]:
    """Treina regressão linear com regularização L2 via Gradiente Descendente."""
    X_arr = np.asarray(X, dtype=np.float64)
    y_arr = np.asarray(y, dtype=np.float64)
    n_samples, n_features = X_arr.shape
    w = np.zeros(n_features, dtype=np.float64)
    b = 0.0
    history: list[float] = []

    # TODO: a cada época, calcule pred, erro, gradientes dw e db, atualize w e b e registre a loss
    return w, float(b), history


# --- Demonstração rápida ---
_rng = np.random.default_rng(7)
_X = _rng.normal(size=(80, 2))
_y = _X @ np.array([2.5, -1.5]) + 4.0
_w, _b, _hist = fit_linear_gd(_X, _y, lr=0.1, epochs=200, l2_lambda=0.0)
print("Pesos aprendidos:", np.round(_w, 3), "| Bias:", round(_b, 3))
print("Loss final:", round(_hist[-1], 6) if _hist else "vazio")
`,
    solutionCode: `import numpy as np


def mse_ridge_loss(
    X: np.ndarray,
    y: np.ndarray,
    w: np.ndarray,
    b: float,
    l2_lambda: float = 0.0,
) -> float:
    """Calcula MSE + l2_lambda * ||w||_2^2 (sem penalizar o bias b)."""
    X_arr = np.asarray(X, dtype=np.float64)
    y_arr = np.asarray(y, dtype=np.float64)
    w_arr = np.asarray(w, dtype=np.float64)
    err = (X_arr @ w_arr + b) - y_arr
    mse = float(np.mean(err ** 2))
    reg = float(l2_lambda * np.sum(w_arr ** 2))
    return mse + reg


def fit_linear_gd(
    X: np.ndarray,
    y: np.ndarray,
    lr: float = 0.05,
    epochs: int = 500,
    l2_lambda: float = 0.0,
) -> tuple[np.ndarray, float, list[float]]:
    """Treina regressão linear com regularização L2 via Gradiente Descendente."""
    X_arr = np.asarray(X, dtype=np.float64)
    y_arr = np.asarray(y, dtype=np.float64)
    n_samples, n_features = X_arr.shape
    w = np.zeros(n_features, dtype=np.float64)
    b = 0.0
    history: list[float] = []

    for _ in range(epochs):
        err = (X_arr @ w + b) - y_arr
        dw = (2.0 / n_samples) * (X_arr.T @ err) + 2.0 * l2_lambda * w
        db = (2.0 / n_samples) * float(np.sum(err))
        w = w - lr * dw
        b = b - lr * db
        history.append(mse_ridge_loss(X_arr, y_arr, w, b, l2_lambda))

    return w, float(b), history


# --- Demonstração rápida ---
_rng = np.random.default_rng(7)
_X = _rng.normal(size=(80, 2))
_y = _X @ np.array([2.5, -1.5]) + 4.0
_w, _b, _hist = fit_linear_gd(_X, _y, lr=0.1, epochs=200, l2_lambda=0.0)
print("Pesos aprendidos:", np.round(_w, 3), "| Bias:", round(_b, 3))
print("Loss final:", round(_hist[-1], 6) if _hist else "vazio")
`,
    testCode: `import math
import numpy as np


def _test_mse_ridge_loss():
    X = np.array([[1.0, 2.0], [3.0, 4.0]])
    y = np.array([5.0, 11.0])
    w = np.array([1.0, 2.0])
    b = 0.0
    # pred = [5, 11] -> MSE = 0.0
    loss0 = mse_ridge_loss(X, y, w, b, l2_lambda=0.0)
    assert math.isclose(loss0, 0.0, abs_tol=1e-9), (
        f"Quando pred == y e l2_lambda=0, loss deve ser 0.0, obtido {loss0}"
    )
    # Com l2_lambda=0.5, penalty = 0.5 * (1^2 + 2^2) = 2.5; bias b=10 ajustado em y não deve ser penalizado
    loss_reg = mse_ridge_loss(X, y + 10.0, w, 10.0, l2_lambda=0.5)
    assert math.isclose(loss_reg, 2.5, abs_tol=1e-6), (
        f"Com l2_lambda=0.5 e bias=10 (não penalizado), loss esperada é 2.5, obtido {loss_reg}"
    )


def _test_gd_recovers_truth():
    rng = np.random.default_rng(42)
    X = rng.normal(size=(120, 3))
    w_true = np.array([3.0, -2.0, 0.5])
    b_true = -1.25
    y = X @ w_true + b_true
    w, b, hist = fit_linear_gd(X, y, lr=0.1, epochs=400, l2_lambda=0.0)
    assert np.allclose(w, w_true, atol=1e-3), (
        f"Pesos deveriam convergir para {w_true}, obtido {w}"
    )
    assert math.isclose(b, b_true, abs_tol=1e-3), (
        f"Bias deveria convergir para {b_true}, obtido {b}"
    )
    assert len(hist) == 400 and hist[-1] < 1e-6, (
        f"Histórico deve ter 400 passos e loss final < 1e-6, obtido len={len(hist)}, final={hist[-1] if hist else None}"
    )


def _test_monotonic_decrease():
    rng = np.random.default_rng(10)
    X = rng.normal(size=(60, 2))
    y = X @ np.array([1.5, -0.8]) + 2.0
    _, _, hist = fit_linear_gd(X, y, lr=0.05, epochs=100, l2_lambda=0.1)
    assert len(hist) == 100, f"Esperado histórico de tamanho 100, obtido {len(hist)}"
    for i in range(1, len(hist)):
        assert hist[i] <= hist[i - 1] + 1e-10, (
            f"Loss deveria decrescer monotonicamente, mas subiu no passo {i}: {hist[i-1]} -> {hist[i]}"
        )


def _test_ridge_shrinks_weights():
    rng = np.random.default_rng(99)
    X = rng.normal(size=(100, 3))
    y = X @ np.array([4.0, -3.0, 2.0]) + 1.0
    w_ols, _, _ = fit_linear_gd(X, y, lr=0.05, epochs=600, l2_lambda=0.0)
    w_ridge, b_ridge, _ = fit_linear_gd(X, y, lr=0.05, epochs=600, l2_lambda=1.5)
    assert np.linalg.norm(w_ridge) < np.linalg.norm(w_ols), (
        f"Regularização L2 deve encolher ||w||: OLS={np.linalg.norm(w_ols):.3f} vs Ridge={np.linalg.norm(w_ridge):.3f}"
    )
    # Verifica contra solução fechada da derivada = 0 em problema centralizado
    Xc = X - X.mean(axis=0)
    yc = y - y.mean()
    n = len(X)
    w_closed = np.linalg.solve((Xc.T @ Xc) / n + 1.5 * np.eye(3), (Xc.T @ yc) / n)
    assert np.allclose(w_ridge, w_closed, atol=1e-2), (
        f"Pesos Ridge via GD {w_ridge} devem bater com a solução analítica {w_closed}"
    )
    assert abs(b_ridge - (y.mean() - X.mean(axis=0) @ w_closed)) < 1e-2, (
        "Bias Ridge não corresponde ao mínimo analítico esperado"
    )


VALIDATION_TESTS = [
    ("MSE + penalidade L2 (sem penalizar o bias)", _test_mse_ridge_loss),
    ("Gradiente descendente recupera pesos e bias exatos", _test_gd_recovers_truth),
    ("Queda monotônica da função de perda", _test_monotonic_decrease),
    ("Regularização L2 encolhe ||w|| e bate com solução fechada", _test_ridge_shrinks_weights),
]
`,
    hints: [
      'A derivada de `(1/N) * sum((Xw + b - y)^2)` em relação a `w` é `(2/N) * X.T @ (pred - y)`.',
      'O termo `l2_lambda * sum(w^2)` acrescenta `2 * l2_lambda * w` ao gradiente de `w`, e nada ao gradiente de `b`.',
      'Guarde a perda calculada em `history` ao final de cada época do laço.',
    ],
  },

  // =========================================================================
  // LAB 4 — Semana 4: Backpropagation & MLP resolvendo XOR
  // =========================================================================
  {
    id: 'lab-w4',
    weekId: 4,
    title: 'Backpropagation e rede MLP para resolver XOR',
    subtitle: 'Escreva ReLU, sigmoide e a regra da cadeia em NumPy para treinar uma rede de duas camadas no problema XOR.',
    difficulty: 'Intermediário',
    xp: 220,
    scenario:
      'Nenhuma linha reta consegue separar as quatro entradas da porta lógica XOR, limitação que travou o perceptron nos anos 1960. Com duas camadas lineares e uma ReLU no meio, o modelo dobra o espaço e resolve o problema. Você vai escrever o forward e o backpropagation dessa rede em NumPy e conferir seus gradientes por diferenças finitas.',
    mathReminderLatex:
      '\\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial \\mathbf{z}_2} = \\frac{1}{N}(\\hat{\\mathbf{y}} - \\mathbf{y}), \\quad \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{z}_1} = \\left(\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{z}_2}\\mathbf{W}_2^\\top\\right) \\odot \\mathbb{I}(\\mathbf{z}_1 > 0)',
    requirements: [
      'Escrever `relu(x)` e `sigmoid(x)`, protegendo a sigmoide contra overflow com `np.clip`.',
      'Escrever `mlp_forward_and_grads(X, y, W1, b1, W2, b2)` devolvendo `(loss, probs, grads)` com as chaves `dW1`, `db1`, `dW2` e `db2`.',
      'Aprovar a checagem numérica de gradientes (diferenças finitas com erro máximo menor que `1e-5`).',
      'Escrever `train_xor_mlp(hidden_dim=8, lr=0.5, epochs=2000, seed=42)` chegando a 100% de acerto no XOR com perda menor que `0.1`.',
    ],
    starterCode: `import numpy as np


def relu(x: np.ndarray) -> np.ndarray:
    """Ativação ReLU: max(0, x)."""
    # TODO: implemente ReLU elemento a elemento
    return np.zeros_like(np.asarray(x, dtype=np.float64))


def sigmoid(x: np.ndarray) -> np.ndarray:
    """Ativação Sigmoid numericamente estável: 1 / (1 + exp(-x))."""
    # TODO: aplique np.clip(x, -500, 500) antes da exponencial
    return np.full_like(np.asarray(x, dtype=np.float64), 0.5)


def mlp_forward_and_grads(
    X: np.ndarray,
    y: np.ndarray,
    W1: np.ndarray,
    b1: np.ndarray,
    W2: np.ndarray,
    b2: np.ndarray,
) -> tuple[float, np.ndarray, dict[str, np.ndarray]]:
    """
    Forward + Backward de MLP 2 camadas:
      z1 = X @ W1 + b1 -> a1 = relu(z1) -> z2 = a1 @ W2 + b2 -> probs = sigmoid(z2)
      loss = Binary Cross-Entropy média sobre N exemplos.
    Retorna (loss, probs, {"dW1": ..., "db1": ..., "dW2": ..., "db2": ...}).
    """
    # TODO: calcule forward, perda BCE e gradientes analíticos via regra da cadeia
    probs = np.full((X.shape[0], 1), 0.5, dtype=np.float64)
    grads = {
        "dW1": np.zeros_like(W1),
        "db1": np.zeros_like(b1),
        "dW2": np.zeros_like(W2),
        "db2": np.zeros_like(b2),
    }
    return 0.6931, probs, grads


def train_xor_mlp(
    hidden_dim: int = 8,
    lr: float = 0.5,
    epochs: int = 2000,
    seed: int = 42,
) -> tuple[np.ndarray, float]:
    """Treina o MLP de 2 camadas na tabela-verdade XOR e retorna (probs_finais, loss_final)."""
    X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
    y = np.array([[0.0], [1.0], [1.0], [0.0]])
    # TODO: inicialize pesos com np.random.default_rng(seed), rode o loop com mlp_forward_and_grads e retorne (probs, loss)
    return np.full((4, 1), 0.5), 0.6931


# --- Demonstração rápida ---
_probs, _loss = train_xor_mlp(hidden_dim=8, lr=0.5, epochs=1500, seed=42)
print("Probabilidades XOR:", np.round(_probs.ravel(), 4))
print("Loss final:", round(_loss, 5))
`,
    solutionCode: `import numpy as np


def relu(x: np.ndarray) -> np.ndarray:
    """Ativação ReLU: max(0, x)."""
    return np.maximum(0.0, np.asarray(x, dtype=np.float64))


def sigmoid(x: np.ndarray) -> np.ndarray:
    """Ativação Sigmoid numericamente estável: 1 / (1 + exp(-x))."""
    z = np.clip(np.asarray(x, dtype=np.float64), -500.0, 500.0)
    return 1.0 / (1.0 + np.exp(-z))


def mlp_forward_and_grads(
    X: np.ndarray,
    y: np.ndarray,
    W1: np.ndarray,
    b1: np.ndarray,
    W2: np.ndarray,
    b2: np.ndarray,
) -> tuple[float, np.ndarray, dict[str, np.ndarray]]:
    """
    Forward + Backward de MLP 2 camadas:
      z1 = X @ W1 + b1 -> a1 = relu(z1) -> z2 = a1 @ W2 + b2 -> probs = sigmoid(z2)
      loss = Binary Cross-Entropy média sobre N exemplos.
    Retorna (loss, probs, {"dW1": ..., "db1": ..., "dW2": ..., "db2": ...}).
    """
    n = X.shape[0]
    z1 = X @ W1 + b1
    a1 = relu(z1)
    z2 = a1 @ W2 + b2
    probs = sigmoid(z2)

    eps = 1e-12
    p_clip = np.clip(probs, eps, 1.0 - eps)
    loss = float(-np.mean(y * np.log(p_clip) + (1.0 - y) * np.log(1.0 - p_clip)))

    dz2 = (probs - y) / n
    dW2 = a1.T @ dz2
    db2 = np.sum(dz2, axis=0, keepdims=True)

    da1 = dz2 @ W2.T
    dz1 = da1 * (z1 > 0.0).astype(np.float64)
    dW1 = X.T @ dz1
    db1 = np.sum(dz1, axis=0, keepdims=True)

    grads = {"dW1": dW1, "db1": db1, "dW2": dW2, "db2": db2}
    return loss, probs, grads


def train_xor_mlp(
    hidden_dim: int = 8,
    lr: float = 0.5,
    epochs: int = 2000,
    seed: int = 42,
) -> tuple[np.ndarray, float]:
    """Treina o MLP de 2 camadas na tabela-verdade XOR e retorna (probs_finais, loss_final)."""
    X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
    y = np.array([[0.0], [1.0], [1.0], [0.0]])

    rng = np.random.default_rng(seed)
    W1 = rng.normal(0.0, np.sqrt(2.0 / 2.0), size=(2, hidden_dim))
    b1 = np.full((1, hidden_dim), 0.1, dtype=np.float64)
    W2 = rng.normal(0.0, np.sqrt(1.0 / hidden_dim), size=(hidden_dim, 1))
    b2 = np.zeros((1, 1), dtype=np.float64)

    loss = 0.0
    probs = np.zeros((4, 1), dtype=np.float64)
    for _ in range(epochs):
        loss, probs, grads = mlp_forward_and_grads(X, y, W1, b1, W2, b2)
        W1 -= lr * grads["dW1"]
        b1 -= lr * grads["db1"]
        W2 -= lr * grads["dW2"]
        b2 -= lr * grads["db2"]

    loss, probs, _ = mlp_forward_and_grads(X, y, W1, b1, W2, b2)
    return probs, loss


# --- Demonstração rápida ---
_probs, _loss = train_xor_mlp(hidden_dim=8, lr=0.5, epochs=1500, seed=42)
print("Probabilidades XOR:", np.round(_probs.ravel(), 4))
print("Loss final:", round(_loss, 5))
`,
    testCode: `import math
import numpy as np


def _test_activations():
    r = relu(np.array([-3.0, 0.0, 2.5]))
    assert np.allclose(r, [0.0, 0.0, 2.5]), f"relu([-3, 0, 2.5]) deveria ser [0, 0, 2.5], obtido {r}"
    s = sigmoid(np.array([-1000.0, 0.0, 1000.0]))
    assert not np.any(np.isnan(s)), f"sigmoid gerou NaN em extremos: {s}"
    assert np.allclose(s, [0.0, 0.5, 1.0], atol=1e-6), f"sigmoid([-1000, 0, 1000]) deveria ser [0, 0.5, 1], obtido {s}"


def _test_gradient_check():
    rng = np.random.default_rng(123)
    X = rng.normal(size=(5, 2))
    y = np.array([[0.0], [1.0], [1.0], [0.0], [1.0]])
    W1 = rng.normal(0.0, 0.5, size=(2, 4))
    b1 = np.full((1, 4), 0.2)
    W2 = rng.normal(0.0, 0.5, size=(4, 1))
    b2 = np.array([[0.1]])

    # Garante que nenhuma pré-ativação z1 fique na dobra exata z1 == 0
    z1 = X @ W1 + b1
    if np.min(np.abs(z1)) < 1e-3:
        b1 = b1 + 0.05

    loss, probs, grads = mlp_forward_and_grads(X, y, W1, b1, W2, b2)
    assert probs.shape == (5, 1), f"probs deve ter shape (5, 1), obtido {probs.shape}"
    assert loss > 0.0, f"Perda BCE deve ser positiva, obtido {loss}"
    assert float(np.linalg.norm(grads["dW2"])) > 1e-4 and float(np.linalg.norm(grads["dW1"])) > 1e-4, (
        "Gradientes dW1/dW2 não podem ser todos zeros para pesos não-triviais"
    )

    eps = 1e-6
    params = [("W1", W1, "dW1"), ("b1", b1, "db1"), ("W2", W2, "dW2"), ("b2", b2, "db2")]
    for pname, arr, gname in params:
        num_grad = np.zeros_like(arr)
        for idx in np.ndindex(arr.shape):
            old = arr[idx]
            arr[idx] = old + eps
            lp, _, _ = mlp_forward_and_grads(X, y, W1, b1, W2, b2)
            arr[idx] = old - eps
            lm, _, _ = mlp_forward_and_grads(X, y, W1, b1, W2, b2)
            arr[idx] = old
            num_grad[idx] = (lp - lm) / (2.0 * eps)
        max_diff = float(np.max(np.abs(grads[gname] - num_grad)))
        assert max_diff < 1e-5, (
            f"Gradient check falhou em {gname}: erro máximo {max_diff:.2e} (esperado < 1e-5)"
        )


def _test_xor_convergence():
    probs, final_loss = train_xor_mlp(hidden_dim=8, lr=0.5, epochs=2000, seed=42)
    assert probs.shape == (4, 1), f"probs deve ter shape (4, 1), obtido {probs.shape}"
    expected = np.array([[0.0], [1.0], [1.0], [0.0]])
    preds = (probs >= 0.5).astype(np.float64)
    acc = float(np.mean(preds == expected))
    assert acc == 1.0, (
        f"MLP não resolveu XOR: acurácia {acc*100:.0f}% (probs={np.round(probs.ravel(), 3)})"
    )
    assert final_loss < 0.1, (
        f"Loss final deveria ser < 0.1 para indicar convergência firme, obtido {final_loss:.4f}"
    )


def _test_xor_margins():
    probs, _ = train_xor_mlp(hidden_dim=8, lr=0.5, epochs=2000, seed=42)
    p = probs.ravel()
    assert p[0] < 0.15 and p[3] < 0.15 and p[1] > 0.85 and p[2] > 0.85, (
        f"Margens de confiança no XOR muito fracas: obtido {np.round(p, 3)} (esperado <0.15 para 0 e >0.85 para 1)"
    )


VALIDATION_TESTS = [
    ("Ativações ReLU e Sigmoid estável", _test_activations),
    ("Gradient Check analítico vs diferenças finitas (dW1, db1, dW2, db2)", _test_gradient_check),
    ("Convergência do MLP em XOR (100% acurácia e loss < 0.1)", _test_xor_convergence),
    ("Margens de probabilidade confiantes nas 4 entradas do XOR", _test_xor_margins),
]
`,
    hints: [
      'Juntar sigmoide com entropia cruzada binária (BCE) cancela vários termos da derivada e deixa `dz2 = (probs - y) / N`.',
      'Na ReLU, a derivada local vale `1` onde `z1 > 0` e `0` no restante; por isso `dz1 = (dz2 @ W2.T) * (z1 > 0)`.',
      'Iniciar `b1` com um valor pequeno e positivo, como `0.1`, reduz a chance de neurônios ReLU ficarem presos em zero logo no começo.',
    ],
  },

  // =========================================================================
  // LAB 5 — Semana 5: CNN & Normalizações (LayerNorm / RMSNorm)
  // =========================================================================
  {
    id: 'lab-w5',
    weekId: 5,
    title: 'Convolução 2D e camadas de normalização',
    subtitle: 'Escreva a convolução 2D sem padding, a LayerNorm e a RMSNorm que seguram a escala das ativações.',
    difficulty: 'Intermediário',
    xp: 220,
    scenario:
      'Para achar bordas e texturas numa imagem, redes convolucionais deslizam filtros pequenos sobre a grade de pixels. Já em redes com muitas camadas, LayerNorm e RMSNorm (usada em modelos como LLaMA, Gemma e DeepSeek) mantêm as ativações numa escala controlada durante o treino.',
    mathReminderLatex:
      '(I * K)[i, j] = \\sum_{u,v} I[i+u, j+v]K[u,v], \\quad \\text{RMSNorm}(\\mathbf{x}) = \\gamma \\odot \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^d x_i^2 + \\varepsilon}}',
    requirements: [
      'Escrever `conv2d_valid(image, kernel)` fazendo a correlação cruzada 2D sem padding, com saída de formato `(H - kH + 1, W - kW + 1)`.',
      'Escrever `layer_norm(x, gamma=None, beta=None, eps=1e-5)` normalizando média e variância ao longo do último eixo.',
      'Escrever `rms_norm(x, gamma=None, eps=1e-6)` normalizando só pela raiz da média dos quadrados, sem subtrair a média.',
    ],
    starterCode: `import numpy as np


def conv2d_valid(image: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    """Convolução 2D (correlação cruzada padrão de Deep Learning) modo valid, sem padding."""
    img = np.asarray(image, dtype=np.float64)
    ker = np.asarray(kernel, dtype=np.float64)
    H, W = img.shape
    kH, kW = ker.shape
    out = np.zeros((H - kH + 1, W - kW + 1), dtype=np.float64)
    # TODO: deslize o kernel sobre cada janela (i:i+kH, j:j+kW) e acumule np.sum(patch * ker)
    return out


def layer_norm(
    x: np.ndarray,
    gamma: np.ndarray | None = None,
    beta: np.ndarray | None = None,
    eps: float = 1e-5,
) -> np.ndarray:
    """LayerNorm ao longo do último eixo: (x - mean) / sqrt(var + eps) * gamma + beta."""
    arr = np.asarray(x, dtype=np.float64)
    # TODO: calcule média e variância em axis=-1 (keepdims=True), normalize e aplique gamma/beta
    return np.zeros_like(arr)


def rms_norm(
    x: np.ndarray,
    gamma: np.ndarray | None = None,
    eps: float = 1e-6,
) -> np.ndarray:
    """RMSNorm ao longo do último eixo: x / sqrt(mean(x^2) + eps) * gamma."""
    arr = np.asarray(x, dtype=np.float64)
    # TODO: calcule RMS em axis=-1 (keepdims=True), normalize e aplique gamma se fornecido
    return np.zeros_like(arr)


# --- Demonstração rápida ---
_img = np.array([[0, 0, 10, 10], [0, 0, 10, 10], [0, 0, 10, 10]], dtype=float)
_edge = np.array([[-1, 1], [-1, 1]], dtype=float)
print("Conv2D detector de borda vertical:", conv2d_valid(_img, _edge).tolist())
_x = np.array([[1.0, 2.0, 3.0, 4.0]])
print("LayerNorm:", np.round(layer_norm(_x), 3))
print("RMSNorm:  ", np.round(rms_norm(_x), 3))
`,
    solutionCode: `import numpy as np


def conv2d_valid(image: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    """Convolução 2D (correlação cruzada padrão de Deep Learning) modo valid, sem padding."""
    img = np.asarray(image, dtype=np.float64)
    ker = np.asarray(kernel, dtype=np.float64)
    H, W = img.shape
    kH, kW = ker.shape
    out_h, out_w = H - kH + 1, W - kW + 1
    out = np.zeros((out_h, out_w), dtype=np.float64)
    for i in range(out_h):
        for j in range(out_w):
            out[i, j] = np.sum(img[i : i + kH, j : j + kW] * ker)
    return out


def layer_norm(
    x: np.ndarray,
    gamma: np.ndarray | None = None,
    beta: np.ndarray | None = None,
    eps: float = 1e-5,
) -> np.ndarray:
    """LayerNorm ao longo do último eixo: (x - mean) / sqrt(var + eps) * gamma + beta."""
    arr = np.asarray(x, dtype=np.float64)
    mean = np.mean(arr, axis=-1, keepdims=True)
    var = np.mean((arr - mean) ** 2, axis=-1, keepdims=True)
    normed = (arr - mean) / np.sqrt(var + eps)
    if gamma is not None:
        normed = normed * np.asarray(gamma, dtype=np.float64)
    if beta is not None:
        normed = normed + np.asarray(beta, dtype=np.float64)
    return normed


def rms_norm(
    x: np.ndarray,
    gamma: np.ndarray | None = None,
    eps: float = 1e-6,
) -> np.ndarray:
    """RMSNorm ao longo do último eixo: x / sqrt(mean(x^2) + eps) * gamma."""
    arr = np.asarray(x, dtype=np.float64)
    rms = np.sqrt(np.mean(arr ** 2, axis=-1, keepdims=True) + eps)
    normed = arr / rms
    if gamma is not None:
        normed = normed * np.asarray(gamma, dtype=np.float64)
    return normed


# --- Demonstração rápida ---
_img = np.array([[0, 0, 10, 10], [0, 0, 10, 10], [0, 0, 10, 10]], dtype=float)
_edge = np.array([[-1, 1], [-1, 1]], dtype=float)
print("Conv2D detector de borda vertical:", conv2d_valid(_img, _edge).tolist())
_x = np.array([[1.0, 2.0, 3.0, 4.0]])
print("LayerNorm:", np.round(layer_norm(_x), 3))
print("RMSNorm:  ", np.round(rms_norm(_x), 3))
`,
    testCode: `import numpy as np


def _test_conv2d_edge_and_rect():
    img = np.array([
        [0.0, 0.0, 10.0, 10.0],
        [0.0, 0.0, 10.0, 10.0],
        [0.0, 0.0, 10.0, 10.0],
    ])
    ker = np.array([[-1.0, 1.0], [-1.0, 1.0]])
    out = conv2d_valid(img, ker)
    expected = np.array([[0.0, 20.0, 0.0], [0.0, 20.0, 0.0]])
    assert out.shape == (2, 3), f"Shape esperado (2, 3), obtido {out.shape}"
    assert np.allclose(out, expected), f"Detector de borda esperado {expected.tolist()}, obtido {out.tolist()}"

    # Kernel retangular (2, 3)
    img2 = np.arange(1, 17, dtype=float).reshape(4, 4)
    ker2 = np.ones((2, 3))
    out2 = conv2d_valid(img2, ker2)
    assert out2.shape == (3, 2), f"Para imagem (4,4) e kernel (2,3), shape deve ser (3,2), obtido {out2.shape}"
    assert np.isclose(out2[0, 0], 1 + 2 + 3 + 5 + 6 + 7), f"Valor [0,0] esperado 24, obtido {out2[0,0]}"


def _test_layer_norm():
    rng = np.random.default_rng(5)
    x = rng.normal(loc=10.0, scale=4.0, size=(2, 3, 8))
    y = layer_norm(x)
    assert y.shape == x.shape, f"Shape alterado: {y.shape}"
    assert np.allclose(np.mean(y, axis=-1), 0.0, atol=1e-5), (
        f"LayerNorm deve ter média 0 no último eixo, obtido {np.mean(y, axis=-1)}"
    )
    assert np.allclose(np.var(y, axis=-1), 1.0, atol=1e-3), (
        f"LayerNorm deve ter variância ~1 no último eixo, obtido {np.var(y, axis=-1)}"
    )
    gamma = np.full(8, 2.0)
    beta = np.full(8, 3.0)
    y_aff = layer_norm(x, gamma=gamma, beta=beta)
    assert np.allclose(y_aff, y * 2.0 + 3.0, atol=1e-6), "Parâmetros afins gamma/beta não foram aplicados corretamente"


def _test_rms_norm():
    rng = np.random.default_rng(11)
    x = rng.normal(loc=5.0, scale=2.0, size=(3, 6))
    y = rms_norm(x, eps=1e-8)
    mean_sq = np.mean(y ** 2, axis=-1)
    assert np.allclose(mean_sq, 1.0, atol=1e-4), (
        f"RMSNorm deve garantir mean(y^2) ≈ 1, obtido {mean_sq}"
    )
    # Invariância a escala positiva
    y_scaled = rms_norm(7.5 * x, eps=1e-8)
    assert np.allclose(y, y_scaled, atol=1e-4), (
        "RMSNorm deve ser invariante a multiplicação por escalar positivo"
    )
    gamma = np.arange(1.0, 7.0)
    assert np.allclose(rms_norm(x, gamma=gamma, eps=1e-8), y * gamma, atol=1e-6), (
        "Escala gamma em RMSNorm não foi aplicada corretamente"
    )


def _test_ln_vs_rms_constant():
    v = np.array([5.0, 5.0, 5.0, 5.0])
    ln_v = layer_norm(v)
    rms_v = rms_norm(v)
    assert np.allclose(ln_v, np.zeros(4), atol=1e-5), (
        f"LayerNorm de vetor constante [5,5,5,5] deve ser zeros, obtido {ln_v}"
    )
    assert np.allclose(rms_v, np.ones(4), atol=1e-5), (
        f"RMSNorm de vetor constante [5,5,5,5] (sem centrar média!) deve ser [1,1,1,1], obtido {rms_v}"
    )


VALIDATION_TESTS = [
    ("Conv2D valid: detector de bordas e kernel retangular", _test_conv2d_edge_and_rect),
    ("LayerNorm 3D: média 0, variância 1 e gamma/beta", _test_layer_norm),
    ("RMSNorm: mean(y^2)=1, invariância de escala e gamma", _test_rms_norm),
    ("Diferença conceitual LayerNorm vs RMSNorm em vetor constante", _test_ln_vs_rms_constant),
]
`,
    hints: [
      'Em `conv2d_valid`, a saída tem dimensões `(H - kH + 1, W - kW + 1)` e cada posição recebe `np.sum(img[i:i+kH, j:j+kW] * ker)`.',
      'LayerNorm primeiro subtrai a média (`x - mean`) e depois divide pelo desvio padrão; RMSNorm pula a centralização e divide direto por `sqrt(mean(x**2) + eps)`.',
      'Usar `axis=-1, keepdims=True` faz as duas normalizações funcionarem sem mudança para entradas 1D, 2D ou 3D `[Batch, Seq, Dim]`.',
    ],
  },

  // =========================================================================
  // LAB 6 — Semana 6: Tokenização BPE (Byte-Pair Encoding)
  // =========================================================================
  {
    id: 'lab-w6',
    weekId: 6,
    title: 'Tokenizador de subpalavras com BPE',
    subtitle: 'Escreva o treino do Byte-Pair Encoding, algoritmo que agrupa pares frequentes de texto em subpalavras.',
    difficulty: 'Intermediário',
    xp: 240,
    scenario:
      'Modelos de linguagem evitam tanto ler letra por letra quanto manter um vocabulário gigante de palavras inteiras. No meio do caminho fica o BPE (Byte-Pair Encoding), que junta repetidamente os dois pedaços vizinhos que mais aparecem no corpus. Aqui você escreve esse laço de treino passo a passo.',
    mathReminderLatex:
      '(a^*, b^*) = \\arg\\max_{(a, b) \\in \\mathcal{V}^2} \\sum_{s \\in \\mathcal{D}} \\text{count}_s(a, b), \\quad \\mathcal{V}_{t+1} = \\mathcal{V}_t \\cup \\{a^*b^*\\}',
    requirements: [
      'Escrever `get_pair_stats(token_seqs)` contando todos os pares adjacentes `(seq[i], seq[i+1])`.',
      'Escrever `merge_pair(token_seqs, pair)` juntando ocorrências não sobrepostas da esquerda para a direita, sem alterar a lista de entrada.',
      'Escrever `train_bpe(corpus, num_merges)` iniciando cada palavra como `list(word) + ["</w>"]` e escolhendo o par mais frequente (em empate, ganha o menor em ordem alfabética).',
      'Devolver `(merges, final_seqs)` e encerrar o laço antes de `num_merges` se não restarem pares para juntar.',
    ],
    starterCode: `from collections import Counter


def get_pair_stats(token_seqs: list[list[str]]) -> dict[tuple[str, str], int]:
    """Conta a frequência de cada par adjacente (tok_i, tok_{i+1}) em todas as sequências."""
    # TODO: percorra cada sequência e conte os pares consecutivos
    return {}


def merge_pair(token_seqs: list[list[str]], pair: tuple[str, str]) -> list[list[str]]:
    """Funde ocorrências adjacentes (esquerda -> direita, sem sobreposição) do par em pair[0] + pair[1]."""
    # TODO: crie novas listas substituindo (pair[0], pair[1]) por pair[0] + pair[1]
    return [list(seq) for seq in token_seqs]


def train_bpe(corpus: list[str], num_merges: int) -> tuple[list[tuple[str, str]], list[list[str]]]:
    """
    Treina BPE a partir de uma lista de palavras.
    Cada palavra inicia como list(word) + ["</w>"].
    Em caso de empate de frequência, escolhe o menor par em ordem alfabética.
    Retorna (lista_de_merges, sequencias_tokenizadas).
    """
    seqs = [list(word) + ["</w>"] for word in corpus]
    merges: list[tuple[str, str]] = []
    # TODO: repita num_merges vezes: calcule stats, escolha melhor par, registre e aplique merge_pair
    return merges, seqs


# --- Demonstração rápida ---
_corpus = ["low"] * 5 + ["lower"] * 2 + ["newest"] * 6 + ["widest"] * 3
_merges, _seqs = train_bpe(_corpus, num_merges=6)
print("Merges aprendidos:", _merges)
print("Exemplo newest:", _seqs[7])
`,
    solutionCode: `from collections import Counter


def get_pair_stats(token_seqs: list[list[str]]) -> dict[tuple[str, str], int]:
    """Conta a frequência de cada par adjacente (tok_i, tok_{i+1}) em todas as sequências."""
    counts: Counter[tuple[str, str]] = Counter()
    for seq in token_seqs:
        for i in range(len(seq) - 1):
            counts[(seq[i], seq[i + 1])] += 1
    return dict(counts)


def merge_pair(token_seqs: list[list[str]], pair: tuple[str, str]) -> list[list[str]]:
    """Funde ocorrências adjacentes (esquerda -> direita, sem sobreposição) do par em pair[0] + pair[1]."""
    a, b = pair
    merged_tok = a + b
    new_seqs: list[list[str]] = []
    for seq in token_seqs:
        out: list[str] = []
        i = 0
        n = len(seq)
        while i < n:
            if i + 1 < n and seq[i] == a and seq[i + 1] == b:
                out.append(merged_tok)
                i += 2
            else:
                out.append(seq[i])
                i += 1
        new_seqs.append(out)
    return new_seqs


def train_bpe(corpus: list[str], num_merges: int) -> tuple[list[tuple[str, str]], list[list[str]]]:
    """
    Treina BPE a partir de uma lista de palavras.
    Cada palavra inicia como list(word) + ["</w>"].
    Em caso de empate de frequência, escolhe o menor par em ordem alfabética.
    Retorna (lista_de_merges, sequencias_tokenizadas).
    """
    seqs = [list(word) + ["</w>"] for word in corpus]
    merges: list[tuple[str, str]] = []
    for _ in range(num_merges):
        stats = get_pair_stats(seqs)
        if not stats:
            break
        best_pair = min(stats.items(), key=lambda kv: (-kv[1], kv[0]))[0]
        merges.append(best_pair)
        seqs = merge_pair(seqs, best_pair)
    return merges, seqs


# --- Demonstração rápida ---
_corpus = ["low"] * 5 + ["lower"] * 2 + ["newest"] * 6 + ["widest"] * 3
_merges, _seqs = train_bpe(_corpus, num_merges=6)
print("Merges aprendidos:", _merges)
print("Exemplo newest:", _seqs[7])
`,
    testCode: `def _test_pair_stats():
    seqs = [["a", "b", "a", "b"], ["b", "a"]]
    stats = get_pair_stats(seqs)
    assert stats.get(("a", "b")) == 2, f"Esperado ('a','b'): 2, obtido {stats}"
    assert stats.get(("b", "a")) == 2, f"Esperado ('b','a'): 2, obtido {stats}"
    assert len(stats) == 2, f"Esperado exatamente 2 pares distintos, obtido {stats}"


def _test_merge_overlap_and_immutability():
    orig = [["a", "a", "a", "b"], ["a", "a", "a", "a"]]
    snapshot = [list(s) for s in orig]
    merged = merge_pair(orig, ("a", "a"))
    assert orig == snapshot, "merge_pair não deve mutar as listas originais"
    assert merged == [["aa", "a", "b"], ["aa", "aa"]], (
        f"Fusão esquerda->direita esperada [['aa','a','b'], ['aa','aa']], obtido {merged}"
    )


def _test_sennrich_classic_bpe():
    corpus = ["low"] * 5 + ["lower"] * 2 + ["newest"] * 6 + ["widest"] * 3
    merges, seqs = train_bpe(corpus, num_merges=5)
    expected_merges = [
        ("e", "s"),
        ("es", "t"),
        ("est", "</w>"),
        ("l", "o"),
        ("lo", "w"),
    ]
    assert merges == expected_merges, (
        f"Os 5 primeiros merges no corpus clássico devem ser {expected_merges}, obtido {merges}"
    )
    # "newest" deve ter sido comprimido para ['n', 'e', 'w', 'est</w>']
    assert seqs[7] == ["n", "e", "w", "est</w>"], (
        f"Tokenização esperada para 'newest': ['n','e','w','est</w>'], obtido {seqs[7]}"
    )


def _test_compression_and_early_stop():
    corpus = ["hi", "hi"]
    merges, seqs = train_bpe(corpus, num_merges=20)
    # 'h', 'i', '</w>' -> no máximo 2 merges até virar 1 token ['hi</w>']
    assert len(merges) == 2, f"Deveria parar após 2 merges (sem pares restantes), obtido {len(merges)}"
    assert seqs == [["hi</w>"], ["hi</w>"]], f"Esperado [['hi</w>'], ['hi</w>']], obtido {seqs}"


def _test_deterministic_tiebreak():
    corpus = ["ab", "cd"]
    merges, _ = train_bpe(corpus, num_merges=1)
    assert merges == [("a", "b")], (
        f"Em empate de frequência (1 cada), desempate alfabético deve escolher ('a', 'b'), obtido {merges}"
    )


VALIDATION_TESTS = [
    ("Contagem de pares adjacentes (get_pair_stats)", _test_pair_stats),
    ("Fusão esquerda->direita sem sobreposição e sem mutação", _test_merge_overlap_and_immutability),
    ("Corpus clássico BPE (Sennrich): aprende sufixo 'est</w>' e raiz 'low'", _test_sennrich_classic_bpe),
    ("Compressão total e parada antecipada quando não restam pares", _test_compression_and_early_stop),
    ("Desempate determinístico por ordem alfabética", _test_deterministic_tiebreak),
]
`,
    hints: [
      'Em `merge_pair`, percorra a sequência com `while i < len(seq):`, avançando `i += 2` quando achar o par e `i += 1` nos demais casos.',
      'Para desempatar sempre do mesmo jeito (maior contagem primeiro, depois menor par em ordem alfabética), use `min(stats.items(), key=lambda kv: (-kv[1], kv[0]))[0]`.',
      'Coloque `if not stats: break` no começo de cada rodada de `train_bpe` para sair se todas as palavras já tiverem virado um token só.',
    ],
  },

  // =========================================================================
  // LAB 7 — Semana 7: Transformer Attention & RoPE 2D
  // =========================================================================
  {
    id: 'lab-w7',
    weekId: 7,
    title: 'Atenção escalada com máscara causal e RoPE',
    subtitle: 'Escreva a atenção por produto escalar escalado, o bloqueio de tokens futuros e a rotação posicional RoPE.',
    difficulty: 'Avançado',
    xp: 280,
    scenario:
      'Num LLM autoregressivo, cada token só pode olhar para trás na frase, nunca para o que ainda vai ser gerado. Além disso, o modelo precisa saber a distância entre palavras. Você vai escrever a máscara causal, a atenção escalada por $\\sqrt{d_k}$ e o RoPE (Rotary Position Embedding), que gira pares de coordenadas para que o produto entre consulta e chave dependa só da distância relativa $m - n$.',
    mathReminderLatex:
      '\\text{Attn}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}} + M\\right)V, \\quad R_{\\theta, m}\\begin{bmatrix}x_0\\\\x_1\\end{bmatrix} = \\begin{bmatrix}\\cos(m\\theta) & -\\sin(m\\theta)\\\\\\sin(m\\theta) & \\cos(m\\theta)\\end{bmatrix}\\begin{bmatrix}x_0\\\\x_1\\end{bmatrix}',
    requirements: [
      'Escrever `causal_mask(seq_len)` devolvendo matriz `(T, T)` com `0.0` na diagonal e abaixo dela, e `-np.inf` acima da diagonal.',
      'Escrever `scaled_dot_product_attention(Q, K, V, mask=None)` devolvendo `(output, attn_weights)`.',
      'Escrever `apply_rope_2d(x, positions, base=10000.0)` girando cada par consecutivo `(2i, 2i+1)` com frequência $\\theta_i = \\text{base}^{-2i/D}$.',
      'Preservar a norma L2 dos vetores no RoPE e manter o produto escalar invariante a deslocamentos iguais nas posições.',
    ],
    starterCode: `import math
import numpy as np


def causal_mask(seq_len: int) -> np.ndarray:
    """Retorna máscara aditiva (seq_len, seq_len): 0.0 para j <= i e -np.inf para j > i."""
    # TODO: construa a matriz triangular superior estrita com -np.inf e o restante 0.0
    return np.zeros((seq_len, seq_len), dtype=np.float64)


def scaled_dot_product_attention(
    Q: np.ndarray,
    K: np.ndarray,
    V: np.ndarray,
    mask: np.ndarray | None = None,
) -> tuple[np.ndarray, np.ndarray]:
    """
    Calcula Attention(Q, K, V) = softmax((Q @ K.T) / sqrt(d_k) + mask) @ V.
    Retorna (output, attn_weights).
    """
    Q_arr = np.asarray(Q, dtype=np.float64)
    K_arr = np.asarray(K, dtype=np.float64)
    V_arr = np.asarray(V, dtype=np.float64)
    # TODO: calcule scores escalados, aplique mask (se houver), softmax estável por linha e multiplique por V
    T_q = Q_arr.shape[0]
    T_k = K_arr.shape[0]
    d_v = V_arr.shape[1]
    return np.zeros((T_q, d_v)), np.zeros((T_q, T_k))


def apply_rope_2d(x: np.ndarray, positions: np.ndarray, base: float = 10000.0) -> np.ndarray:
    """
    Aplica Rotary Position Embedding (RoPE) em pares (2i, 2i+1) para x de shape (T, D) (D par).
    Frequência do par i: theta_i = base ** (-2*i / D), ângulo = pos * theta_i.
    """
    x_arr = np.asarray(x, dtype=np.float64)
    # TODO: gire cada par (x[..., 2i], x[..., 2i+1]) por cos/sin(pos * theta_i)
    return np.zeros_like(x_arr)


# --- Demonstração rápida ---
_Q = np.array([[1.0, 0.0, 1.0, 0.0], [0.0, 1.0, 0.0, 1.0], [1.0, 1.0, 0.0, 0.0]])
_m = causal_mask(3)
_out, _w = scaled_dot_product_attention(_Q, _Q, _Q, mask=_m)
print("Pesos de atenção causal:", np.round(_w, 3).tolist())
_rope = apply_rope_2d(_Q, np.array([0, 1, 2]))
print("Normas preservadas após RoPE:", np.allclose(np.linalg.norm(_Q, axis=-1), np.linalg.norm(_rope, axis=-1)))
`,
    solutionCode: `import math
import numpy as np


def causal_mask(seq_len: int) -> np.ndarray:
    """Retorna máscara aditiva (seq_len, seq_len): 0.0 para j <= i e -np.inf para j > i."""
    upper = np.triu(np.ones((seq_len, seq_len), dtype=bool), k=1)
    return np.where(upper, -np.inf, 0.0)


def scaled_dot_product_attention(
    Q: np.ndarray,
    K: np.ndarray,
    V: np.ndarray,
    mask: np.ndarray | None = None,
) -> tuple[np.ndarray, np.ndarray]:
    """
    Calcula Attention(Q, K, V) = softmax((Q @ K.T) / sqrt(d_k) + mask) @ V.
    Retorna (output, attn_weights).
    """
    Q_arr = np.asarray(Q, dtype=np.float64)
    K_arr = np.asarray(K, dtype=np.float64)
    V_arr = np.asarray(V, dtype=np.float64)
    d_k = Q_arr.shape[-1]
    scores = (Q_arr @ K_arr.T) / math.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    shifted = scores - np.max(scores, axis=-1, keepdims=True)
    exps = np.exp(shifted)
    attn_weights = exps / np.sum(exps, axis=-1, keepdims=True)
    output = attn_weights @ V_arr
    return output, attn_weights


def apply_rope_2d(x: np.ndarray, positions: np.ndarray, base: float = 10000.0) -> np.ndarray:
    """
    Aplica Rotary Position Embedding (RoPE) em pares (2i, 2i+1) para x de shape (T, D) (D par).
    Frequência do par i: theta_i = base ** (-2*i / D), ângulo = pos * theta_i.
    """
    x_arr = np.asarray(x, dtype=np.float64)
    pos = np.asarray(positions, dtype=np.float64)[:, None]
    D = x_arr.shape[-1]
    pair_idx = np.arange(0, D, 2, dtype=np.float64)
    inv_freq = base ** (-pair_idx / D)
    angles = pos * inv_freq[None, :]

    cos_a = np.cos(angles)
    sin_a = np.sin(angles)

    x_even = x_arr[:, 0::2]
    x_odd = x_arr[:, 1::2]

    out = np.empty_like(x_arr)
    out[:, 0::2] = x_even * cos_a - x_odd * sin_a
    out[:, 1::2] = x_even * sin_a + x_odd * cos_a
    return out


# --- Demonstração rápida ---
_Q = np.array([[1.0, 0.0, 1.0, 0.0], [0.0, 1.0, 0.0, 1.0], [1.0, 1.0, 0.0, 0.0]])
_m = causal_mask(3)
_out, _w = scaled_dot_product_attention(_Q, _Q, _Q, mask=_m)
print("Pesos de atenção causal:", np.round(_w, 3).tolist())
_rope = apply_rope_2d(_Q, np.array([0, 1, 2]))
print("Normas preservadas após RoPE:", np.allclose(np.linalg.norm(_Q, axis=-1), np.linalg.norm(_rope, axis=-1)))
`,
    testCode: `import math
import numpy as np


def _test_causal_mask():
    m = causal_mask(4)
    assert m.shape == (4, 4), f"Shape esperado (4, 4), obtido {m.shape}"
    for i in range(4):
        for j in range(4):
            if j <= i:
                assert m[i, j] == 0.0, f"Entrada ({i},{j}) deveria ser 0.0, obtido {m[i, j]}"
            else:
                assert np.isneginf(m[i, j]) or m[i, j] <= -1e8, (
                    f"Entrada futura ({i},{j}) deve ser -inf (ou <= -1e8), obtido {m[i, j]}"
                )


def _test_attention_scaling():
    Q = np.array([[2.0, 0.0, 0.0, 0.0]])
    K = np.array([[2.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0]])
    V = np.array([[10.0, 0.0], [0.0, 10.0]])
    out, w = scaled_dot_product_attention(Q, K, V)
    # d_k = 4 -> sqrt(4) = 2 -> scores = [4/2, 0/2] = [2.0, 0.0]
    w0 = math.exp(2.0) / (math.exp(2.0) + 1.0)
    assert math.isclose(float(w[0, 0]), w0, abs_tol=1e-6), (
        f"Peso de atenção sem escala correta por 1/sqrt(d_k): esperado {w0:.5f}, obtido {w[0, 0]:.5f}"
    )
    assert np.allclose(out[0], [10.0 * w0, 10.0 * (1.0 - w0)], atol=1e-5), (
        f"Output da atenção incorreto: obtido {out[0]}"
    )


def _test_causal_no_future_leak():
    rng = np.random.default_rng(7)
    Q = rng.normal(size=(5, 4))
    K = rng.normal(size=(5, 4))
    V = rng.normal(size=(5, 3))
    mask = causal_mask(5)
    out, w = scaled_dot_product_attention(Q, K, V, mask=mask)
    assert np.allclose(np.sum(w, axis=-1), 1.0, atol=1e-6), "Cada linha de atenção deve somar 1.0"
    upper_sum = float(np.sum(np.abs(np.triu(w, k=1))))
    assert upper_sum < 1e-9, (
        f"Vazamento causal detectado! Soma no triângulo superior = {upper_sum}"
    )
    assert np.allclose(out[0], V[0], atol=1e-6), (
        f"O token 0 só pode atender a si mesmo (output[0] == V[0]), obtido {out[0]} vs {V[0]}"
    )


def _test_rope_norm_and_pos0():
    rng = np.random.default_rng(21)
    x = rng.normal(size=(4, 8))
    y0 = apply_rope_2d(x, np.zeros(4))
    assert np.allclose(y0, x, atol=1e-6), "Na posição 0, RoPE deve ser a transformação identidade"
    y = apply_rope_2d(x, np.array([0, 3, 7, 15]))
    assert np.allclose(np.linalg.norm(y, axis=-1), np.linalg.norm(x, axis=-1), atol=1e-6), (
        "RoPE é uma rotação ortogonal e deve preservar a norma L2 de cada vetor"
    )


def _test_rope_relative_invariance():
    rng = np.random.default_rng(33)
    q = rng.normal(size=(1, 8))
    k = rng.normal(size=(1, 8))
    q_m = apply_rope_2d(q, np.array([4]))
    k_n = apply_rope_2d(k, np.array([11]))
    q_m_shift = apply_rope_2d(q, np.array([4 + 17]))
    k_n_shift = apply_rope_2d(k, np.array([11 + 17]))
    dot1 = float(np.sum(q_m * k_n))
    dot2 = float(np.sum(q_m_shift * k_n_shift))
    assert not np.allclose(q_m, 0.0) and not np.allclose(q_m, q), (
        "apply_rope_2d deve efetivamente rotacionar vetores não-nulos em posições > 0"
    )
    assert math.isclose(dot1, dot2, abs_tol=1e-6), (
        f"Propriedade relativa do RoPE violada: dot(4,11)={dot1:.6f} != dot(21,28)={dot2:.6f}"
    )


VALIDATION_TESTS = [
    ("Máscara causal bloqueia estritamente posições futuras (j > i)", _test_causal_mask),
    ("Scaled Dot-Product Attention com fator 1/sqrt(d_k)", _test_attention_scaling),
    ("Zero vazamento de futuro na atenção causal", _test_causal_no_future_leak),
    ("RoPE 2D: identidade em pos=0 e preservação da norma L2", _test_rope_norm_and_pos0),
    ("Teorema RoPE: produto escalar depende apenas da distância relativa (m - n)", _test_rope_relative_invariance),
]
`,
    hints: [
      'Em `causal_mask`, `np.triu(np.ones((seq_len, seq_len), dtype=bool), k=1)` marca exatamente as posições futuras ($j > i$).',
      'Para separar as coordenadas pares e ímpares no RoPE, fatie o array com `x[:, 0::2]` e `x[:, 1::2]`.',
      'Você pode calcular as frequências inversas em uma linha: `base ** (-np.arange(0, D, 2) / D)`.',
    ],
  },

  // =========================================================================
  // LAB 8 — Semana 8: Amostragem de LLM & Quantização INT8
  // =========================================================================
  {
    id: 'lab-w8',
    weekId: 8,
    title: 'Amostragem de texto e quantização INT8',
    subtitle: 'Escreva os filtros de temperatura, top-k e top-p e comprima matrizes de pesos em inteiros de 8 bits.',
    difficulty: 'Avançado',
    xp: 280,
    scenario:
      'Na hora de servir um LLM em produção, duas etapas pesam direto na resposta e na conta de GPU. A amostragem (temperatura, top-k e top-p) escolhe o próximo token sem deixar o texto rígido nem solto demais, enquanto a quantização para INT8 reduz em até 4 vezes a memória ocupada pelos pesos em FP32.',
    mathReminderLatex:
      'p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}, \\quad s = \\frac{\\max |W|}{127}, \\quad W_q = \\text{clip}\\!\\left(\\text{round}\\!\\left(\\frac{W}{s}\\right), -127, 127\\right)',
    requirements: [
      'Escrever `sample_probs_top_k_top_p(logits, temperature=1.0, top_k=0, top_p=1.0)` aplicando temperatura, corte top-k, corte top-p (nucleus) e renormalização.',
      'Manter pelo menos o token mais provável na distribuição mesmo quando `top_p` for muito pequeno.',
      'Escrever `quantize_int8_symmetric(weights)` devolvendo `(q_int8, scale)` com tipo `np.int8`, sem falhar se o tensor for todo zero.',
      'Escrever `dequantize_int8(q_weights, scale)` reconstruindo os pesos aproximados em ponto flutuante.',
    ],
    starterCode: `import numpy as np


def sample_probs_top_k_top_p(
    logits: np.ndarray,
    temperature: float = 1.0,
    top_k: int = 0,
    top_p: float = 1.0,
) -> np.ndarray:
    """
    Aplica Temperature -> Top-k -> Softmax -> Top-p (Nucleus) e retorna distribuição normalizada.
    """
    z = np.asarray(logits, dtype=np.float64)
    # TODO: escale por 1/temperature, filtre top_k (>0), calcule softmax, filtre núcleo top_p (<1) e renormalize
    return np.zeros_like(z)


def quantize_int8_symmetric(weights: np.ndarray) -> tuple[np.ndarray, float]:
    """Quantização simétrica por tensor para INT8 no intervalo [-127, 127]."""
    w = np.asarray(weights, dtype=np.float64)
    # TODO: scale = max(|w|) / 127 (ou 1.0 se max==0); quantize com round, clip e astype(np.int8)
    return np.zeros(w.shape, dtype=np.int8), 1.0


def dequantize_int8(q_weights: np.ndarray, scale: float) -> np.ndarray:
    """Reconstrói pesos aproximados em float64 a partir dos inteiros INT8 e do fator de escala."""
    # TODO: multiplique q_weights convertido para float pelo scale
    return np.zeros_like(q_weights, dtype=np.float64)


# --- Demonstração rápida ---
_logits = np.array([3.2, 2.5, 1.0, 0.2, -1.5])
print("Probs (T=0.7, top_k=3, top_p=0.9):", np.round(sample_probs_top_k_top_p(_logits, 0.7, 3, 0.9), 4))
_W = np.array([[0.85, -1.27], [0.12, 0.44]])
_q, _s = quantize_int8_symmetric(_W)
print("INT8:", _q.tolist(), "| erro max:", round(float(np.max(np.abs(_W - dequantize_int8(_q, _s)))), 5))
`,
    solutionCode: `import numpy as np


def sample_probs_top_k_top_p(
    logits: np.ndarray,
    temperature: float = 1.0,
    top_k: int = 0,
    top_p: float = 1.0,
) -> np.ndarray:
    """
    Aplica Temperature -> Top-k -> Softmax -> Top-p (Nucleus) e retorna distribuição normalizada.
    """
    if temperature <= 0.0:
        raise ValueError("temperature deve ser > 0")
    z = np.asarray(logits, dtype=np.float64) / float(temperature)

    if 0 < top_k < z.size:
        kth_indices = np.argsort(z)[-top_k:]
        filtered = np.full_like(z, -np.inf)
        filtered[kth_indices] = z[kth_indices]
        z = filtered

    shifted = z - np.max(z)
    exps = np.exp(shifted)
    probs = exps / np.sum(exps)

    if 0.0 < top_p < 1.0:
        order = np.argsort(probs)[::-1]
        sorted_probs = probs[order]
        cum_probs = np.cumsum(sorted_probs)
        # Mantém sempre o token #1 e todos cuja soma acumulada ANTERIOR seja < top_p
        keep_sorted = np.ones_like(sorted_probs, dtype=bool)
        keep_sorted[1:] = cum_probs[:-1] < top_p
        keep_mask = np.zeros_like(probs, dtype=bool)
        keep_mask[order[keep_sorted]] = True
        probs = np.where(keep_mask, probs, 0.0)
        probs = probs / np.sum(probs)

    return probs


def quantize_int8_symmetric(weights: np.ndarray) -> tuple[np.ndarray, float]:
    """Quantização simétrica por tensor para INT8 no intervalo [-127, 127]."""
    w = np.asarray(weights, dtype=np.float64)
    max_abs = float(np.max(np.abs(w))) if w.size > 0 else 0.0
    scale = max_abs / 127.0 if max_abs > 0.0 else 1.0
    q = np.clip(np.round(w / scale), -127, 127).astype(np.int8)
    return q, scale


def dequantize_int8(q_weights: np.ndarray, scale: float) -> np.ndarray:
    """Reconstrói pesos aproximados em float64 a partir dos inteiros INT8 e do fator de escala."""
    return np.asarray(q_weights, dtype=np.float64) * float(scale)


# --- Demonstração rápida ---
_logits = np.array([3.2, 2.5, 1.0, 0.2, -1.5])
print("Probs (T=0.7, top_k=3, top_p=0.9):", np.round(sample_probs_top_k_top_p(_logits, 0.7, 3, 0.9), 4))
_W = np.array([[0.85, -1.27], [0.12, 0.44]])
_q, _s = quantize_int8_symmetric(_W)
print("INT8:", _q.tolist(), "| erro max:", round(float(np.max(np.abs(_W - dequantize_int8(_q, _s)))), 5))
`,
    testCode: `import math
import numpy as np


def _test_temperature_effect():
    logits = np.array([2.0, 1.0, 0.0])
    p_cold = sample_probs_top_k_top_p(logits, temperature=0.5)
    p_mid = sample_probs_top_k_top_p(logits, temperature=1.0)
    p_hot = sample_probs_top_k_top_p(logits, temperature=2.0)
    assert math.isclose(float(p_cold.sum()), 1.0, abs_tol=1e-6), "Probabilidades devem somar 1.0"
    assert p_cold[0] > p_mid[0] > p_hot[0], (
        f"Temperatura menor deve concentrar mais massa no argmax: T=0.5 ({p_cold[0]:.3f}) > T=1 ({p_mid[0]:.3f}) > T=2 ({p_hot[0]:.3f})"
    )


def _test_top_k():
    logits = np.array([0.1, 4.0, -2.0, 3.0, 1.5])
    p = sample_probs_top_k_top_p(logits, temperature=1.0, top_k=2, top_p=1.0)
    nonzero = np.where(p > 0)[0]
    assert set(nonzero.tolist()) == {1, 3}, (
        f"Top-k=2 deveria manter apenas índices {{1, 3}}, manteve {set(nonzero.tolist())}"
    )
    assert math.isclose(float(p.sum()), 1.0, abs_tol=1e-6), f"Soma após top-k deve ser 1.0, obtido {p.sum()}"


def _test_top_p_nucleus():
    # Probabilidades exatas ~ [0.5, 0.3, 0.15, 0.05]
    raw = np.array([0.50, 0.30, 0.15, 0.05])
    logits = np.log(raw)
    # top_p = 0.75 -> precisa de 0.50 + 0.30 = 0.80 (2 tokens)
    p = sample_probs_top_k_top_p(logits, temperature=1.0, top_k=0, top_p=0.75)
    assert p[0] > 0 and p[1] > 0 and p[2] == 0.0 and p[3] == 0.0, (
        f"Com top_p=0.75 sobre [0.5, 0.3, 0.15, 0.05], deve manter exatamente índices 0 e 1, obtido {p}"
    )
    assert np.allclose(p[:2], [0.5 / 0.8, 0.3 / 0.8], atol=1e-6), (
        f"Renormalização incorreta após top-p: obtido {p[:2]}"
    )
    # top_p muito baixo (0.1) ainda mantém o token mais provável
    p_tiny = sample_probs_top_k_top_p(logits, temperature=1.0, top_k=0, top_p=0.1)
    assert math.isclose(float(p_tiny[0]), 1.0, abs_tol=1e-6), (
        f"Mesmo com top_p=0.1 < p_max, o token mais provável deve sobreviver com prob 1.0, obtido {p_tiny}"
    )


def _test_quantize_int8_properties():
    w = np.array([[1.27, -0.635], [0.0, 0.5]])
    q, scale = quantize_int8_symmetric(w)
    assert q.dtype == np.int8, f"dtype deve ser np.int8, obtido {q.dtype}"
    assert int(q.min()) >= -127 and int(q.max()) <= 127, f"Valores fora de [-127, 127]: {q}"
    assert math.isclose(scale, 0.01, abs_tol=1e-6), f"scale esperado 0.01, obtido {scale}"
    assert int(q[0, 0]) == 127, f"Máximo deveria mapear para 127, obtido {q[0, 0]}"

    # Tensor nulo não gera divisão por zero
    qz, sz = quantize_int8_symmetric(np.zeros((2, 2)))
    assert sz > 0 and np.all(qz == 0), f"Tensor zero falhou na quantização: q={qz}, scale={sz}"


def _test_quant_roundtrip_error():
    rng = np.random.default_rng(88)
    w = rng.normal(0.0, 0.8, size=(32, 32))
    q, scale = quantize_int8_symmetric(w)
    w_hat = dequantize_int8(q, scale)
    max_err = float(np.max(np.abs(w - w_hat)))
    bound = scale * 0.5 + 1e-6
    assert max_err <= bound, (
        f"Erro máximo de quantização {max_err:.6f} excedeu limite teórico scale/2 = {bound:.6f}"
    )


VALIDATION_TESTS = [
    ("Temperatura controla nitidez da distribuição", _test_temperature_effect),
    ("Filtro Top-k mantém exatamente k maiores logits", _test_top_k),
    ("Filtro Top-p (Nucleus) + proteção do token mais provável", _test_top_p_nucleus),
    ("Quantização INT8 simétrica (dtype, intervalo e tensor zero)", _test_quantize_int8_properties),
    ("Erro máximo de reconstrução <= scale / 2", _test_quant_roundtrip_error),
]
`,
    hints: [
      'No corte top-p, ordene do maior para o menor (`order = np.argsort(probs)[::-1]`), calcule a soma acumulada `cum = np.cumsum(probs[order])` e mantenha o índice `0` junto com os itens em que `cum[:-1] < top_p`.',
      'Usar `scale = max(|W|) / 127.0` na quantização simétrica coloca o maior peso em módulo exatamente em `-127` ou `+127`.',
      'Num quantizador uniforme com arredondamento ao inteiro mais próximo, o erro máximo de reconstrução nunca passa de `scale / 2`.',
    ],
  },

  // =========================================================================
  // LAB 9 — Semana 9: Pós-Treinamento (LoRA, DPO & GRPO)
  // =========================================================================
  {
    id: 'lab-w9',
    weekId: 9,
    title: 'Ajuste fino eficiente, alinhamento e RL em grupo',
    subtitle: 'Escreva a camada linear com adaptador LoRA, a perda de preferências DPO e a normalização de grupo do GRPO.',
    difficulty: 'Avançado',
    xp: 300,
    scenario:
      'Um modelo pré-treinado sabe completar textos, mas ainda não segue instruções nem revisa o próprio raciocínio. O pós-treinamento resolve isso com três peças que você vai codificar aqui: LoRA adapta camadas congeladas treinando uma fração pequena dos pesos, DPO usa pares de respostas preferidas e rejeitadas sem um modelo de recompensa separado, e GRPO compara respostas dentro do mesmo grupo sem precisar de rede crítica.',
    mathReminderLatex:
      'h = xW + \\frac{\\alpha}{r}(xA)B, \\quad \\mathcal{L}_{\\text{DPO}} = \\mathbb{E}\\!\\left[\\log\\left(1 + e^{-\\beta\\Delta}\\right)\\right], \\quad A_i = \\frac{r_i - \\mu_G}{\\sigma_G + \\varepsilon}',
    requirements: [
      'Escrever `lora_linear(x, W, A, B, alpha)` calculando `x @ W + (alpha / r) * ((x @ A) @ B)`, com `r = A.shape[1]`.',
      'Escrever `dpo_loss(policy_chosen_logps, policy_rejected_logps, ref_chosen_logps, ref_rejected_logps, beta=0.1)` usando `np.logaddexp` para manter estabilidade numérica.',
      'Escrever `grpo_group_advantages(rewards, eps=1e-8)` funcionando tanto para um grupo 1D `(G,)` quanto para lotes 2D `(B, G)` ao longo do último eixo.',
    ],
    starterCode: `import numpy as np


def lora_linear(
    x: np.ndarray,
    W: np.ndarray,
    A: np.ndarray,
    B: np.ndarray,
    alpha: float,
) -> np.ndarray:
    """
    Camada linear com adaptador LoRA:
      h = x @ W + (alpha / r) * ((x @ A) @ B)
    Shapes: x (..., d_in), W (d_in, d_out), A (d_in, r), B (r, d_out).
    """
    # TODO: calcule o ramo congelado x @ W somado ao ramo low-rank escalado por alpha / r
    return np.zeros((x.shape[0], W.shape[1]), dtype=np.float64)


def dpo_loss(
    policy_chosen_logps: np.ndarray,
    policy_rejected_logps: np.ndarray,
    ref_chosen_logps: np.ndarray,
    ref_rejected_logps: np.ndarray,
    beta: float = 0.1,
) -> float:
    """
    Direct Preference Optimization loss média:
      margin = (pi_chosen - ref_chosen) - (pi_rejected - ref_rejected)
      loss = mean(log(1 + exp(-beta * margin)))  [via np.logaddexp(0, -beta * margin)]
    """
    # TODO: calcule a margem implícita de recompensa e retorne a média de logaddexp(0, -beta * margin)
    return 0.0


def grpo_group_advantages(rewards: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    """
    Normalização de vantagens por grupo no GRPO (ao longo do último eixo):
      A_i = (r_i - mean(r)) / (std(r) + eps)
    """
    r = np.asarray(rewards, dtype=np.float64)
    # TODO: calcule média e desvio padrão em axis=-1 (keepdims=True) e normalize
    return np.zeros_like(r)


# --- Demonstração rápida ---
_x = np.ones((2, 4))
_W = np.eye(4)
_A = np.ones((4, 2)) * 0.5
_B = np.zeros((2, 4))
print("LoRA com B=0 igual à base:", np.allclose(lora_linear(_x, _W, _A, _B, alpha=4.0), _x @ _W))
print("DPO loss (policy == ref):", round(dpo_loss(np.array([-2.0]), np.array([-3.0]), np.array([-2.0]), np.array([-3.0])), 5))
print("GRPO advantages:", np.round(grpo_group_advantages(np.array([0.0, 1.0, 1.0, 0.0])), 3))
`,
    solutionCode: `import numpy as np


def lora_linear(
    x: np.ndarray,
    W: np.ndarray,
    A: np.ndarray,
    B: np.ndarray,
    alpha: float,
) -> np.ndarray:
    """
    Camada linear com adaptador LoRA:
      h = x @ W + (alpha / r) * ((x @ A) @ B)
    Shapes: x (..., d_in), W (d_in, d_out), A (d_in, r), B (r, d_out).
    """
    x_arr = np.asarray(x, dtype=np.float64)
    W_arr = np.asarray(W, dtype=np.float64)
    A_arr = np.asarray(A, dtype=np.float64)
    B_arr = np.asarray(B, dtype=np.float64)
    r = A_arr.shape[1]
    base_out = x_arr @ W_arr
    lora_out = (x_arr @ A_arr) @ B_arr
    return base_out + (float(alpha) / float(r)) * lora_out


def dpo_loss(
    policy_chosen_logps: np.ndarray,
    policy_rejected_logps: np.ndarray,
    ref_chosen_logps: np.ndarray,
    ref_rejected_logps: np.ndarray,
    beta: float = 0.1,
) -> float:
    """
    Direct Preference Optimization loss média:
      margin = (pi_chosen - ref_chosen) - (pi_rejected - ref_rejected)
      loss = mean(log(1 + exp(-beta * margin)))  [via np.logaddexp(0, -beta * margin)]
    """
    pi_w = np.asarray(policy_chosen_logps, dtype=np.float64)
    pi_l = np.asarray(policy_rejected_logps, dtype=np.float64)
    ref_w = np.asarray(ref_chosen_logps, dtype=np.float64)
    ref_l = np.asarray(ref_rejected_logps, dtype=np.float64)
    margin = (pi_w - ref_w) - (pi_l - ref_l)
    losses = np.logaddexp(0.0, -float(beta) * margin)
    return float(np.mean(losses))


def grpo_group_advantages(rewards: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    """
    Normalização de vantagens por grupo no GRPO (ao longo do último eixo):
      A_i = (r_i - mean(r)) / (std(r) + eps)
    """
    r = np.asarray(rewards, dtype=np.float64)
    mean = np.mean(r, axis=-1, keepdims=True)
    std = np.std(r, axis=-1, keepdims=True)
    return (r - mean) / (std + eps)


# --- Demonstração rápida ---
_x = np.ones((2, 4))
_W = np.eye(4)
_A = np.ones((4, 2)) * 0.5
_B = np.zeros((2, 4))
print("LoRA com B=0 igual à base:", np.allclose(lora_linear(_x, _W, _A, _B, alpha=4.0), _x @ _W))
print("DPO loss (policy == ref):", round(dpo_loss(np.array([-2.0]), np.array([-3.0]), np.array([-2.0]), np.array([-3.0])), 5))
print("GRPO advantages:", np.round(grpo_group_advantages(np.array([0.0, 1.0, 1.0, 0.0])), 3))
`,
    testCode: `import math
import numpy as np


def _test_lora_forward_and_merge():
    rng = np.random.default_rng(14)
    x = rng.normal(size=(3, 8))
    W = rng.normal(size=(8, 6))
    A = rng.normal(size=(8, 2))
    B_zero = np.zeros((2, 6))
    out0 = lora_linear(x, W, A, B_zero, alpha=8.0)
    assert np.allclose(out0, x @ W, atol=1e-6), (
        "Quando B=0 (inicialização LoRA), a saída deve ser idêntica à camada base x @ W"
    )
    B = rng.normal(size=(2, 6))
    out = lora_linear(x, W, A, B, alpha=8.0)
    W_merged = W + (8.0 / 2.0) * (A @ B)
    assert np.allclose(out, x @ W_merged, atol=1e-6), (
        "Saída LoRA deve equivaler exatamente a x @ (W + (alpha/r) * A @ B)"
    )


def _test_dpo_neutral_point():
    ref_w = np.array([-10.0, -5.0])
    ref_l = np.array([-12.0, -6.0])
    loss = dpo_loss(ref_w, ref_l, ref_w, ref_l, beta=0.1)
    assert math.isclose(loss, math.log(2.0), abs_tol=1e-6), (
        f"Quando policy == ref, a DPO loss deve ser exatamente ln(2)={math.log(2.0):.6f}, obtido {loss:.6f}"
    )


def _test_dpo_direction_and_stability():
    ref_w = np.array([-10.0])
    ref_l = np.array([-10.0])
    good_loss = dpo_loss(np.array([-5.0]), np.array([-15.0]), ref_w, ref_l, beta=0.2)
    bad_loss = dpo_loss(np.array([-15.0]), np.array([-5.0]), ref_w, ref_l, beta=0.2)
    assert good_loss < math.log(2.0) < bad_loss, (
        f"DPO loss deve cair quando chosen é favorecido ({good_loss:.4f} < 0.693 < {bad_loss:.4f})"
    )
    # Estabilidade numérica em margens extremas
    ext_loss = dpo_loss(np.array([-10000.0]), np.array([0.0]), np.array([0.0]), np.array([0.0]), beta=1.0)
    assert math.isfinite(ext_loss) and math.isclose(ext_loss, 10000.0, rel_tol=1e-4), (
        f"DPO loss deve usar logaddexp para não estourar inf em margens extremas, obtido {ext_loss}"
    )


def _test_grpo_advantages_1d():
    r = np.array([0.0, 0.0, 1.0, 1.0])
    adv = grpo_group_advantages(r)
    assert np.allclose(adv, [-1.0, -1.0, 1.0, 1.0], atol=1e-5), (
        f"Para recompensas [0,0,1,1], vantagens esperadas [-1,-1,1,1], obtido {adv}"
    )


def _test_grpo_degenerate_and_batch():
    # Todas respostas com mesma recompensa -> vantagens 0 sem NaN
    r_same = np.array([1.0, 1.0, 1.0, 1.0])
    adv_same = grpo_group_advantages(r_same)
    assert not np.any(np.isnan(adv_same)) and np.allclose(adv_same, 0.0), (
        f"Recompensas idênticas devem gerar vantagens zero sem NaN, obtido {adv_same}"
    )
    # Batch 2D (2 prompts, 4 amostras cada)
    batch = np.array([[0.0, 1.0, 2.0, 3.0], [10.0, 10.0, 10.0, 10.0]])
    adv_b = grpo_group_advantages(batch)
    assert adv_b.shape == (2, 4), f"Shape esperado (2, 4), obtido {adv_b.shape}"
    assert math.isclose(float(np.mean(adv_b[0])), 0.0, abs_tol=1e-6), "Cada grupo do batch deve ter média 0"
    assert math.isclose(float(np.std(adv_b[0])), 1.0, abs_tol=1e-4), (
        f"Grupo não-constante no batch deve ter desvio padrão ~1.0, obtido {np.std(adv_b[0]):.4f}"
    )
    assert np.allclose(adv_b[1], 0.0), "Grupo constante no batch deve resultar em zeros"


VALIDATION_TESTS = [
    ("LoRA: inicialização B=0 idêntica à base e equivalência com W_merged", _test_lora_forward_and_merge),
    ("DPO Loss: policy == ref resulta exatamente em ln(2)", _test_dpo_neutral_point),
    ("DPO Loss: direção de preferência e estabilidade numérica", _test_dpo_direction_and_stability),
    ("GRPO Advantages: normalização exata em grupo 1D", _test_grpo_advantages_1d),
    ("GRPO Advantages: grupo constante (sem NaN) e suporte a batch 2D", _test_grpo_degenerate_and_batch),
]
`,
    hints: [
      'No LoRA, o posto (rank) vem de `r = A.shape[1]`. Multiplique `(x @ A) @ B` nessa ordem para manter o custo proporcional a `r`.',
      'Troque `log(1 + exp(-beta * margin))` por `np.logaddexp(0.0, -beta * margin)` para evitar overflow quando a margem for grande.',
      'Em `grpo_group_advantages`, passe `axis=-1, keepdims=True` em `np.mean` e `np.std`.',
    ],
  },

  // =========================================================================
  // LAB 10 — Semana 10: Difusão DDPM, CFG & Flow Matching
  // =========================================================================
  {
    id: 'lab-w10',
    weekId: 10,
    title: 'Difusão, guia por prompt e passo de Euler',
    subtitle: 'Escreva a adição de ruído do DDPM, a combinação condicional CFG e o passo de Euler do Flow Matching.',
    difficulty: 'Fronteira',
    xp: 320,
    scenario:
      'Geradores de imagem e vídeo como FLUX, SD3, Sora e Veo saíram da difusão clássica (DDPM) para o Flow Matching, que liga ruído e dado por trajetórias retas. Nos dois casos, o Classifier-Free Guidance (CFG) reforça a fidelidade ao texto do pedido. Neste laboratório, você escreve as três equações que movem esse processo.',
    mathReminderLatex:
      'x_t = \\sqrt{\\bar{\\alpha}_t}\\,x_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\varepsilon, \\quad \\hat{v}_{\\text{CFG}} = v_\\emptyset + w(v_c - v_\\emptyset), \\quad x_{t+\\Delta t} = x_t + \\Delta t \\cdot v_\\theta(x_t, t)',
    requirements: [
      'Escrever `ddpm_forward_sample(x0, noise, alpha_bar_t)` com a fórmula fechada que preserva a variância do sinal.',
      'Escrever `cfg_combine(pred_uncond, pred_cond, guidance_scale)` extrapolando da previsão sem prompt na direção da previsão condicionada.',
      'Escrever `flow_matching_euler_step(x_t, velocity, dt)` avançando o estado latente ao longo do campo de velocidade sem alterar `x_t` no lugar.',
    ],
    starterCode: `import math
import numpy as np


def ddpm_forward_sample(
    x0: np.ndarray,
    noise: np.ndarray,
    alpha_bar_t: float,
) -> np.ndarray:
    """Corrompe x0 para o instante t em um único salto: sqrt(alpha_bar_t)*x0 + sqrt(1 - alpha_bar_t)*noise."""
    # TODO: implemente a fórmula fechada do processo forward DDPM
    return np.zeros_like(np.asarray(x0, dtype=np.float64))


def cfg_combine(
    pred_uncond: np.ndarray,
    pred_cond: np.ndarray,
    guidance_scale: float,
) -> np.ndarray:
    """Classifier-Free Guidance: pred_uncond + guidance_scale * (pred_cond - pred_uncond)."""
    # TODO: combine as predições incondicional e condicional
    return np.zeros_like(np.asarray(pred_cond, dtype=np.float64))


def flow_matching_euler_step(
    x_t: np.ndarray,
    velocity: np.ndarray,
    dt: float,
) -> np.ndarray:
    """Passo de integração de Euler para Flow Matching: x_{t + dt} = x_t + dt * velocity."""
    # TODO: integre um passo de Euler sem mutar x_t
    return np.zeros_like(np.asarray(x_t, dtype=np.float64))


# --- Demonstração rápida ---
_x0 = np.array([1.0, -1.0])
_eps = np.array([0.5, 0.5])
print("DDPM t com alpha_bar=0.25:", np.round(ddpm_forward_sample(_x0, _eps, 0.25), 3))
print("CFG (w=7.5):", cfg_combine(np.array([0.0, 0.0]), np.array([1.0, -0.5]), 7.5))
print("Euler step (dt=0.2):", flow_matching_euler_step(np.array([0.0, 0.0]), np.array([5.0, -5.0]), 0.2))
`,
    solutionCode: `import math
import numpy as np


def ddpm_forward_sample(
    x0: np.ndarray,
    noise: np.ndarray,
    alpha_bar_t: float,
) -> np.ndarray:
    """Corrompe x0 para o instante t em um único salto: sqrt(alpha_bar_t)*x0 + sqrt(1 - alpha_bar_t)*noise."""
    x0_arr = np.asarray(x0, dtype=np.float64)
    eps_arr = np.asarray(noise, dtype=np.float64)
    ab = float(np.clip(alpha_bar_t, 0.0, 1.0))
    return math.sqrt(ab) * x0_arr + math.sqrt(1.0 - ab) * eps_arr


def cfg_combine(
    pred_uncond: np.ndarray,
    pred_cond: np.ndarray,
    guidance_scale: float,
) -> np.ndarray:
    """Classifier-Free Guidance: pred_uncond + guidance_scale * (pred_cond - pred_uncond)."""
    u = np.asarray(pred_uncond, dtype=np.float64)
    c = np.asarray(pred_cond, dtype=np.float64)
    return u + float(guidance_scale) * (c - u)


def flow_matching_euler_step(
    x_t: np.ndarray,
    velocity: np.ndarray,
    dt: float,
) -> np.ndarray:
    """Passo de integração de Euler para Flow Matching: x_{t + dt} = x_t + dt * velocity."""
    return np.asarray(x_t, dtype=np.float64) + float(dt) * np.asarray(velocity, dtype=np.float64)


# --- Demonstração rápida ---
_x0 = np.array([1.0, -1.0])
_eps = np.array([0.5, 0.5])
print("DDPM t com alpha_bar=0.25:", np.round(ddpm_forward_sample(_x0, _eps, 0.25), 3))
print("CFG (w=7.5):", cfg_combine(np.array([0.0, 0.0]), np.array([1.0, -0.5]), 7.5))
print("Euler step (dt=0.2):", flow_matching_euler_step(np.array([0.0, 0.0]), np.array([5.0, -5.0]), 0.2))
`,
    testCode: `import math
import numpy as np


def _test_ddpm_forward_and_variance():
    x0 = np.array([2.0, -4.0])
    eps = np.array([1.0, 1.0])
    assert np.allclose(ddpm_forward_sample(x0, eps, 1.0), x0), "Com alpha_bar=1.0, x_t deve ser x0"
    assert np.allclose(ddpm_forward_sample(x0, eps, 0.0), eps), "Com alpha_bar=0.0, x_t deve ser puro ruído"
    mid = ddpm_forward_sample(x0, eps, 0.25)
    expected = 0.5 * x0 + math.sqrt(0.75) * eps
    assert np.allclose(mid, expected, atol=1e-6), f"Para alpha_bar=0.25, esperado {expected}, obtido {mid}"

    # Preservação de variância (Variance-Preserving SDE)
    rng = np.random.default_rng(101)
    big_x0 = rng.normal(0.0, 1.0, size=50000)
    big_eps = rng.normal(0.0, 1.0, size=50000)
    xt = ddpm_forward_sample(big_x0, big_eps, 0.37)
    var_xt = float(np.var(xt))
    assert abs(var_xt - 1.0) < 0.03, (
        f"DDPM preserva variância ~1.0 para sinais unitários independentes, obtido Var={var_xt:.4f}"
    )


def _test_cfg_combine():
    u = np.array([1.0, -2.0, 0.5])
    c = np.array([3.0, 0.0, -0.5])
    assert np.allclose(cfg_combine(u, c, 0.0), u), "CFG com scale=0 deve retornar pred_uncond"
    assert np.allclose(cfg_combine(u, c, 1.0), c), "CFG com scale=1 deve retornar pred_cond"
    guided = cfg_combine(u, c, 4.0)
    expected = u + 4.0 * (c - u)
    assert np.allclose(guided, expected, atol=1e-6), f"CFG (w=4) esperado {expected}, obtido {guided}"


def _test_euler_single_step():
    x_t = np.array([[1.0, 2.0], [3.0, 4.0]])
    x_copy = x_t.copy()
    v = np.array([[0.5, -1.0], [2.0, 0.0]])
    x_next = flow_matching_euler_step(x_t, v, dt=0.25)
    assert np.allclose(x_t, x_copy), "flow_matching_euler_step não deve mutar x_t in-place"
    assert np.allclose(x_next, x_t + 0.25 * v, atol=1e-6), f"Passo Euler incorreto: {x_next}"


def _test_rectified_flow_trajectory():
    rng = np.random.default_rng(77)
    x_noise = rng.normal(size=(4, 4))
    x_data = rng.normal(loc=3.0, scale=0.5, size=(4, 4))
    v_target = x_data - x_noise  # Campo de velocidade reto u_t = x_1 - x_0
    x = x_noise.copy()
    steps = 10
    for _ in range(steps):
        x = flow_matching_euler_step(x, v_target, dt=1.0 / steps)
    assert np.allclose(x, x_data, atol=1e-6), (
        "Integração Euler de um fluxo retificado constante (v = x1 - x0) de t=0 a t=1 deve pousar exatamente em x1"
    )


VALIDATION_TESTS = [
    ("DDPM Forward: forma fechada e preservação de variância", _test_ddpm_forward_and_variance),
    ("Classifier-Free Guidance (scale=0, scale=1 e extrapolação)", _test_cfg_combine),
    ("Passo de Euler em tensores N-D sem mutação", _test_euler_single_step),
    ("Trajetória Flow Matching transporta ruído exatamente até o dado alvo", _test_rectified_flow_trajectory),
]
`,
    hints: [
      'Os coeficientes do DDPM satisfazem `alpha_bar_t + (1 - alpha_bar_t) = 1`, razão pela qual a variância total continua igual a `1` quando sinal e ruído têm variância unitária.',
      'A fórmula do CFG cabe em uma linha: `pred_uncond + guidance_scale * (pred_cond - pred_uncond)`.',
      'Devolva um novo array `x_t + dt * velocity` no passo de Euler em vez de alterar o original com `x_t += ...`.',
    ],
  },

  // =========================================================================
  // LAB 11 — Semana 11: DSP de Áudio & Banco de Filtros Mel
  // =========================================================================
  {
    id: 'lab-w11',
    weekId: 11,
    title: 'Espectro de potência e banco de filtros Mel',
    subtitle: 'Converta frequências entre Hz e Mel, calcule o espectro por FFT e projete o áudio em filtros triangulares.',
    difficulty: 'Fronteira',
    xp: 320,
    scenario:
      'Nossa audição distingue melhor diferenças entre sons graves do que entre sons agudos, seguindo uma curva próxima da logarítmica em vez da escala linear em Hertz. Por isso, sistemas como o Whisper calculam primeiro o espectro de potência com FFT e depois agrupam as frequências em filtros triangulares na escala Mel. Você vai montar essas três etapas em NumPy.',
    mathReminderLatex:
      'm(f) = 2595 \\log_{10}\\!\\left(1 + \\frac{f}{700}\\right), \\quad f(m) = 700\\left(10^{m/2595} - 1\\right), \\quad P[k] = \\frac{|\\text{RFFT}(x)[k]|^2}{N_{\\text{fft}}}',
    requirements: [
      'Escrever `hz_to_mel(hz)` e `mel_to_hz(mel)` usando a fórmula HTK padrão, aceitando tanto um número quanto um array NumPy.',
      'Escrever `compute_power_spectrum(signal, n_fft)` com `np.fft.rfft(signal, n=n_fft)` devolvendo `|X[k]|^2 / n_fft`.',
      'Escrever `mel_filterbank_energies(power_spec, sample_rate, n_fft, n_mels, fmin=0.0, fmax=None)` montando `n_mels` filtros triangulares em Hz e projetando o espectro de potência.',
    ],
    starterCode: `import numpy as np


def hz_to_mel(hz: float | np.ndarray) -> float | np.ndarray:
    """Converte frequência em Hertz para escala Mel (HTK): 2595 * log10(1 + hz / 700)."""
    # TODO: implemente a conversão Hz -> Mel
    return 0.0 * hz


def mel_to_hz(mel: float | np.ndarray) -> float | np.ndarray:
    """Converte escala Mel (HTK) de volta para Hertz: 700 * (10**(mel / 2595) - 1)."""
    # TODO: implemente a inversa Mel -> Hz
    return 0.0 * mel


def compute_power_spectrum(signal: np.ndarray, n_fft: int) -> np.ndarray:
    """Calcula o espectro de potência P[k] = |rfft(signal, n=n_fft)[k]|^2 / n_fft."""
    # TODO: use np.fft.rfft e retorne (np.abs(spec) ** 2) / n_fft
    return np.zeros(n_fft // 2 + 1, dtype=np.float64)


def mel_filterbank_energies(
    power_spec: np.ndarray,
    sample_rate: int,
    n_fft: int,
    n_mels: int,
    fmin: float = 0.0,
    fmax: float | None = None,
) -> np.ndarray:
    """
    Constrói banco de n_mels filtros triangulares entre [fmin, fmax] (padrão sr/2)
    usando frequências contínuas freqs = np.fft.rfftfreq(n_fft, d=1.0/sample_rate)
    e retorna vetor de energias (n_mels,) = filterbank @ power_spec.
    """
    # TODO: crie n_mels + 2 pontos uniformes em Mel, converta para Hz, monte triângulos e multiplique por power_spec
    return np.zeros(n_mels, dtype=np.float64)


# --- Demonstração rápida ---
_sr, _nfft = 16000, 1024
_t = np.arange(_nfft) / _sr
_sine_440 = np.sin(2.0 * np.pi * 440.0 * _t)
_ps = compute_power_spectrum(_sine_440, _nfft)
_mels = mel_filterbank_energies(_ps, _sr, _nfft, n_mels=26)
print("440 Hz em Mel:", round(float(hz_to_mel(440.0)), 2))
print("Banco Mel dominante para 440 Hz:", int(np.argmax(_mels)))
`,
    solutionCode: `import numpy as np


def hz_to_mel(hz: float | np.ndarray) -> float | np.ndarray:
    """Converte frequência em Hertz para escala Mel (HTK): 2595 * log10(1 + hz / 700)."""
    return 2595.0 * np.log10(1.0 + np.asarray(hz, dtype=np.float64) / 700.0)


def mel_to_hz(mel: float | np.ndarray) -> float | np.ndarray:
    """Converte escala Mel (HTK) de volta para Hertz: 700 * (10**(mel / 2595) - 1)."""
    return 700.0 * (10.0 ** (np.asarray(mel, dtype=np.float64) / 2595.0) - 1.0)


def compute_power_spectrum(signal: np.ndarray, n_fft: int) -> np.ndarray:
    """Calcula o espectro de potência P[k] = |rfft(signal, n=n_fft)[k]|^2 / n_fft."""
    x = np.asarray(signal, dtype=np.float64)
    spec = np.fft.rfft(x, n=n_fft)
    return (np.abs(spec) ** 2) / float(n_fft)


def mel_filterbank_energies(
    power_spec: np.ndarray,
    sample_rate: int,
    n_fft: int,
    n_mels: int,
    fmin: float = 0.0,
    fmax: float | None = None,
) -> np.ndarray:
    """
    Constrói banco de n_mels filtros triangulares entre [fmin, fmax] (padrão sr/2)
    usando frequências contínuas freqs = np.fft.rfftfreq(n_fft, d=1.0/sample_rate)
    e retorna vetor de energias (n_mels,) = filterbank @ power_spec.
    """
    hi_freq = float(sample_rate) / 2.0 if fmax is None else float(fmax)
    mel_min = float(hz_to_mel(fmin))
    mel_max = float(hz_to_mel(hi_freq))
    mel_points = np.linspace(mel_min, mel_max, n_mels + 2)
    hz_points = np.asarray(mel_to_hz(mel_points), dtype=np.float64)

    freqs = np.fft.rfftfreq(n_fft, d=1.0 / float(sample_rate))
    fb = np.zeros((n_mels, freqs.size), dtype=np.float64)

    for m in range(n_mels):
        f_left, f_center, f_right = hz_points[m], hz_points[m + 1], hz_points[m + 2]
        left_slope = (freqs - f_left) / max(f_center - f_left, 1e-12)
        right_slope = (f_right - freqs) / max(f_right - f_center, 1e-12)
        fb[m] = np.maximum(0.0, np.minimum(left_slope, right_slope))

    return fb @ np.asarray(power_spec, dtype=np.float64)


# --- Demonstração rápida ---
_sr, _nfft = 16000, 1024
_t = np.arange(_nfft) / _sr
_sine_440 = np.sin(2.0 * np.pi * 440.0 * _t)
_ps = compute_power_spectrum(_sine_440, _nfft)
_mels = mel_filterbank_energies(_ps, _sr, _nfft, n_mels=26)
print("440 Hz em Mel:", round(float(hz_to_mel(440.0)), 2))
print("Banco Mel dominante para 440 Hz:", int(np.argmax(_mels)))
`,
    testCode: `import math
import numpy as np


def _test_hz_mel_conversion():
    assert math.isclose(float(hz_to_mel(0.0)), 0.0, abs_tol=1e-9), "0 Hz deve mapear para 0 Mel"
    expected_700 = 2595.0 * math.log10(2.0)
    assert math.isclose(float(hz_to_mel(700.0)), expected_700, abs_tol=1e-5), (
        f"hz_to_mel(700) esperado {expected_700:.4f}, obtido {hz_to_mel(700.0)}"
    )
    freqs = np.array([0.0, 220.0, 1000.0, 4000.0, 8000.0])
    reconstructed = mel_to_hz(hz_to_mel(freqs))
    assert np.allclose(reconstructed, freqs, atol=1e-5), (
        f"mel_to_hz(hz_to_mel(f)) deve recuperar f exatamente, obtido {reconstructed}"
    )


def _test_power_spectrum_peak():
    sr = 16000
    n_fft = 1024
    t = np.arange(n_fft) / sr
    # Tom puro em 1000 Hz (bin exato 64: 64 * 16000 / 1024 = 1000 Hz)
    sig = np.sin(2.0 * np.pi * 1000.0 * t)
    ps = compute_power_spectrum(sig, n_fft)
    assert ps.shape == (n_fft // 2 + 1,), f"Shape esperado ({n_fft // 2 + 1},), obtido {ps.shape}"
    assert np.all(ps >= 0.0), "Espectro de potência nunca pode ser negativo"
    peak_bin = int(np.argmax(ps))
    peak_hz = peak_bin * sr / n_fft
    assert abs(peak_hz - 1000.0) < 1e-6, (
        f"Pico de frequência esperado em 1000 Hz, obtido {peak_hz} Hz (bin {peak_bin})"
    )


def _test_mel_filterbank_frequency_separation():
    sr = 16000
    n_fft = 1024
    t = np.arange(n_fft) / sr
    low_sig = np.sin(2.0 * np.pi * 300.0 * t)
    high_sig = np.sin(2.0 * np.pi * 4500.0 * t)
    m_low = mel_filterbank_energies(compute_power_spectrum(low_sig, n_fft), sr, n_fft, n_mels=40)
    m_high = mel_filterbank_energies(compute_power_spectrum(high_sig, n_fft), sr, n_fft, n_mels=40)
    assert m_low.shape == (40,) and m_high.shape == (40,), f"Shape esperado (40,), obtido {m_low.shape}"
    assert np.all(m_low >= 0.0) and np.all(m_high >= 0.0), "Energias Mel devem ser não-negativas"
    assert float(np.sum(m_low)) > 0.0 and float(np.sum(m_high)) > 0.0, "Energias Mel de senoides devem ser > 0"
    idx_low = int(np.argmax(m_low))
    idx_high = int(np.argmax(m_high))
    assert idx_low < 10 and idx_high > 25, (
        f"Sinal grave (300 Hz) deve ativar filtros baixos (idx={idx_low}) e agudo (4500 Hz) filtros altos (idx={idx_high})"
    )


def _test_energy_quadratic_scaling():
    sr = 16000
    n_fft = 512
    t = np.arange(n_fft) / sr
    sig = np.sin(2.0 * np.pi * 625.0 * t)
    e1 = mel_filterbank_energies(compute_power_spectrum(sig, n_fft), sr, n_fft, n_mels=20)
    e2 = mel_filterbank_energies(compute_power_spectrum(2.0 * sig, n_fft), sr, n_fft, n_mels=20)
    assert float(np.sum(e1)) > 1e-3, f"Energia Mel de uma senoide deve ser estritamente > 0, obtido {np.sum(e1)}"
    assert np.allclose(e2, 4.0 * e1, rtol=1e-5, atol=1e-9), (
        "Dobrar a amplitude do áudio deve quadruplicar (2^2 = 4x) as energias do espectro de potência Mel"
    )
    e_sil = mel_filterbank_energies(compute_power_spectrum(np.zeros(n_fft), n_fft), sr, n_fft, n_mels=20)
    assert np.allclose(e_sil, 0.0), "Silêncio absoluto deve produzir energias Mel iguais a 0"


VALIDATION_TESTS = [
    ("Conversão exata Hz <-> Mel (fórmula HTK)", _test_hz_mel_conversion),
    ("FFT Power Spectrum localiza pico de 1000 Hz", _test_power_spectrum_peak),
    ("Banco de filtros Mel separa tons graves (300 Hz) e agudos (4500 Hz)", _test_mel_filterbank_frequency_separation),
    ("Lei quadrática de energia (2x amplitude -> 4x potência) e silêncio", _test_energy_quadratic_scaling),
]
`,
    hints: [
      'Invertendo `m = 2595 * log10(1 + f / 700)` você obtém `f = 700 * (10**(m / 2595) - 1)`.',
      'Cada filtro triangular com centro `f_center` e base `[f_left, f_right]` sai com `np.maximum(0.0, np.minimum((freqs - f_left)/(f_center - f_left), (f_right - freqs)/(f_right - f_center)))`.',
      'Com a matriz de filtros `fb` montada, a projeção inteira se resolve com o produto matricial `fb @ power_spec`.',
    ],
  },

  // =========================================================================
  // LAB 12 — Semana 12: Busca Híbrida (RRF) & Agente Verificador com Tools
  // =========================================================================
  {
    id: 'lab-w12',
    weekId: 12,
    title: 'Busca híbrida e laço de agente com ferramentas',
    subtitle: 'Junte listas de busca com Reciprocal Rank Fusion e escreva um laço de agente com limite de passos e tratamento de falhas.',
    difficulty: 'Fronteira',
    xp: 350,
    scenario:
      'Quando um assistente consulta documentos e chama ferramentas externas, dois problemas aparecem rápido: a busca vetorial sozinha perde siglas exatas, e um erro de ferramenta pode prender o programa em repetição infinita. Você vai combinar buscas lexicais e semânticas com RRF e escrever um laço de controle com teto de passos e registro de falhas.',
    mathReminderLatex:
      '\\text{RRF}(d) = \\sum_{r \\in \\mathcal{R}} \\frac{1}{k + \\text{rank}_r(d)}, \\quad k = 60, \\quad \\text{rank}_r(d) \\in \\{1, 2, \\dots\\}',
    requirements: [
      'Escrever `reciprocal_rank_fusion(rankings, k=60)` somando `1 / (k + rank)` (contando `rank` a partir de 1 e considerando só a primeira ocorrência por lista) e ordenando por `(-score, doc_id)`.',
      'Escrever `run_tool_agent(question, planner_fn, tools, max_steps=5)` executando ações `{"action": "tool", "tool_name": ..., "args": ...}` até receber `{"action": "final", "answer": ...}`.',
      'Respeitar o limite `max_steps`, devolvendo `status="max_steps_exceeded"` caso o agente não termine dentro do orçamento.',
      'Tratar ferramentas desconhecidas ou exceções gravando `{"tool": ..., "args": ..., "error": ...}` em `history` sem interromper o laço.',
    ],
    starterCode: `from typing import Any, Callable


def reciprocal_rank_fusion(
    rankings: list[list[str]],
    k: int = 60,
) -> list[tuple[str, float]]:
    """
    Combina múltiplas listas ranqueadas de doc_ids via Reciprocal Rank Fusion:
      score(d) = sum(1 / (k + rank)) com rank iniciando em 1 (primeira ocorrência por lista).
    Retorna lista de (doc_id, score) ordenada por (-score, doc_id).
    """
    # TODO: acumule scores de cada ranking e ordene decrescente por score (desempate alfabético)
    return []


def run_tool_agent(
    question: str,
    planner_fn: Callable[[str, list[dict[str, Any]]], dict[str, Any]],
    tools: dict[str, Callable[..., Any]],
    max_steps: int = 5,
) -> dict[str, Any]:
    """
    Executa um loop de agente com ferramentas e teto de segurança max_steps.
    Retorna dict com chaves: "status" ("completed" | "max_steps_exceeded"), "answer", "steps", "history".
    """
    history: list[dict[str, Any]] = []
    # TODO: chame planner_fn(question, history) em até max_steps passos, trate tools, erros e finalização
    return {"status": "max_steps_exceeded", "answer": None, "steps": 0, "history": history}


# --- Demonstração rápida ---
_bm25 = ["doc_a", "doc_b", "doc_c"]
_dense = ["doc_b", "doc_d", "doc_a"]
print("RRF Top-3:", [(d, round(s, 5)) for d, s in reciprocal_rank_fusion([_bm25, _dense])[:3]])
`,
    solutionCode: `from typing import Any, Callable


def reciprocal_rank_fusion(
    rankings: list[list[str]],
    k: int = 60,
) -> list[tuple[str, float]]:
    """
    Combina múltiplas listas ranqueadas de doc_ids via Reciprocal Rank Fusion:
      score(d) = sum(1 / (k + rank)) com rank iniciando em 1 (primeira ocorrência por lista).
    Retorna lista de (doc_id, score) ordenada por (-score, doc_id).
    """
    scores: dict[str, float] = {}
    for ranking in rankings:
        seen: set[str] = set()
        for idx, doc_id in enumerate(ranking, start=1):
            if doc_id in seen:
                continue
            seen.add(doc_id)
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + idx)
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))


def run_tool_agent(
    question: str,
    planner_fn: Callable[[str, list[dict[str, Any]]], dict[str, Any]],
    tools: dict[str, Callable[..., Any]],
    max_steps: int = 5,
) -> dict[str, Any]:
    """
    Executa um loop de agente com ferramentas e teto de segurança max_steps.
    Retorna dict com chaves: "status" ("completed" | "max_steps_exceeded"), "answer", "steps", "history".
    """
    history: list[dict[str, Any]] = []
    for _ in range(max_steps):
        decision = planner_fn(question, history)
        action = decision.get("action")
        if action == "final":
            return {
                "status": "completed",
                "answer": decision.get("answer"),
                "steps": len(history),
                "history": history,
            }
        if action == "tool":
            tool_name = str(decision.get("tool_name", ""))
            args = decision.get("args") or {}
            if tool_name not in tools:
                history.append({
                    "tool": tool_name,
                    "args": args,
                    "error": f"Ferramenta '{tool_name}' não encontrada.",
                })
                continue
            try:
                output = tools[tool_name](**args)
                history.append({"tool": tool_name, "args": args, "output": output})
            except Exception as exc:
                history.append({"tool": tool_name, "args": args, "error": str(exc)})
        else:
            history.append({"tool": None, "args": {}, "error": f"Ação inválida: {action}"})

    return {
        "status": "max_steps_exceeded",
        "answer": None,
        "steps": max_steps,
        "history": history,
    }


# --- Demonstração rápida ---
_bm25 = ["doc_a", "doc_b", "doc_c"]
_dense = ["doc_b", "doc_d", "doc_a"]
print("RRF Top-3:", [(d, round(s, 5)) for d, s in reciprocal_rank_fusion([_bm25, _dense])[:3]])
`,
    testCode: `import math


def _test_rrf_consensus_and_exact_score():
    bm25 = ["doc_x", "doc_shared", "doc_y"]
    dense = ["doc_z", "doc_shared", "doc_w"]
    res = reciprocal_rank_fusion([bm25, dense], k=60)
    assert res[0][0] == "doc_shared", (
        f"Documento em consenso (#2 em ambas as listas) deveria vencer #1 isolado, obtido {res[0]}"
    )
    expected_shared = 2.0 / (60 + 2)
    assert math.isclose(res[0][1], expected_shared, abs_tol=1e-9), (
        f"Score RRF esperado para doc_shared: {expected_shared:.8f}, obtido {res[0][1]:.8f}"
    )


def _test_rrf_tiebreak_and_dedup():
    res = reciprocal_rank_fusion([["b", "b", "a"], ["a"]], k=10)
    # 'a': rank 3 na lista 1 (1/13) + rank 1 na lista 2 (1/11); 'b': apenas 1ª ocorrência rank 1 (1/11)
    score_map = dict(res)
    assert math.isclose(score_map["b"], 1.0 / 11.0, abs_tol=1e-9), (
        f"Duplicata na mesma lista não deve inflar score: esperado {1/11:.6f}, obtido {score_map['b']}"
    )
    assert res[0][0] == "a", f"'a' deveria ficar em 1º lugar, obtido {res}"

    tie = reciprocal_rank_fusion([["z"], ["a"]], k=60)
    assert [d for d, _ in tie] == ["a", "z"], (
        f"Desempate de score igual deve seguir ordem alfabética crescente: esperado ['a', 'z'], obtido {tie}"
    )


def _test_agent_multi_step_success():
    tools = {
        "lookup": lambda key: {"gpu": "H100", "vram_gb": 80}[key],
        "multiply": lambda a, b: a * b,
    }

    def planner(q, hist):
        if len(hist) == 0:
            return {"action": "tool", "tool_name": "lookup", "args": {"key": "vram_gb"}}
        if len(hist) == 1:
            vram = hist[0]["output"]
            return {"action": "tool", "tool_name": "multiply", "args": {"a": vram, "b": 4}}
        return {"action": "final", "answer": f"Total: {hist[1]['output']} GB"}

    res = run_tool_agent("Quanta VRAM têm 4 H100?", planner, tools, max_steps=5)
    assert res["status"] == "completed", f"Esperado status='completed', obtido {res}"
    assert res["answer"] == "Total: 320 GB", f"Resposta esperada 'Total: 320 GB', obtido {res['answer']}"
    assert res["steps"] == 2 and len(res["history"]) == 2, (
        f"Esperado 2 chamadas de ferramenta no histórico, obtido steps={res['steps']}"
    )


def _test_agent_max_steps_guardrail():
    tools = {"ping": lambda: "pong"}
    loop_planner = lambda q, hist: {"action": "tool", "tool_name": "ping", "args": {}}
    res = run_tool_agent("Loop infinito", loop_planner, tools, max_steps=3)
    assert res["status"] == "max_steps_exceeded", (
        f"Guardrail deveria interromper com 'max_steps_exceeded', obtido {res['status']}"
    )
    assert res["steps"] == 3 and res["answer"] is None, (
        f"Deveria executar exatamente 3 passos e retornar answer=None, obtido {res}"
    )


def _test_agent_error_recovery():
    def risky_div(a, b):
        return a / b

    tools = {"div": risky_div}

    def recovering_planner(q, hist):
        if len(hist) == 0:
            return {"action": "tool", "tool_name": "inexistente", "args": {}}
        if len(hist) == 1:
            return {"action": "tool", "tool_name": "div", "args": {"a": 10, "b": 0}}
        return {"action": "final", "answer": "Recuperado após 2 erros"}

    res = run_tool_agent("Teste resiliência", recovering_planner, tools, max_steps=5)
    assert res["status"] == "completed", f"Agente deveria se recuperar sem crash, obtido {res}"
    assert "error" in res["history"][0] and "error" in res["history"][1], (
        f"Erros de tool inexistente e ZeroDivisionError devem ser registrados em history, obtido {res['history']}"
    )
    assert res["answer"] == "Recuperado após 2 erros", f"Resposta inesperada: {res['answer']}"


VALIDATION_TESTS = [
    ("RRF: consenso entre listas vence posição isolada e calcula 1/(k+rank)", _test_rrf_consensus_and_exact_score),
    ("RRF: deduplicação por lista e desempate alfabético", _test_rrf_tiebreak_and_dedup),
    ("Agente Tool-Use multi-step encadeando observações", _test_agent_multi_step_success),
    ("Guardrail max_steps bloqueia loop infinito", _test_agent_max_steps_guardrail),
    ("Resiliência a ferramenta inexistente e exceção em runtime", _test_agent_error_recovery),
]
`,
    hints: [
      'No RRF, percorra cada ranking com `enumerate(ranking, start=1)` para começar a posição em 1 e use um `set` para ignorar documentos repetidos na mesma lista.',
      'No laço do agente, envolva `tools[tool_name](**args)` num bloco `try/except Exception as exc:` e salve `{"tool": ..., "args": ..., "error": str(exc)}` em `history`.',
      'Devolva `"completed"` apenas quando `decision.get("action") == "final"`; se o laço `for _ in range(max_steps):` acabar antes disso, devolva `"max_steps_exceeded"`.',
    ],
  },
];
