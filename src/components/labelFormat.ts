/**
 * Formata nomes de categorias e tópicos para exibição na interface
 * (caixa de frase e "e" no lugar de "&"), sem alterar os dados originais.
 */

const CATEGORY_DISPLAY_MAP: Record<string, string> = {
  Todas: 'Todas',
  Nivelamento: 'Nivelamento',
  Fundações: 'Fundações',
  'Álgebra Linear': 'Álgebra linear',
  'Cálculo & Otimização': 'Cálculo e otimização',
  'Cálculo & Probabilidade': 'Cálculo e probabilidade',
  'Probabilidade & Informação': 'Probabilidade e informação',
  'Teoria da Informação': 'Teoria da informação',
  'Python & NumPy': 'Python e NumPy',
  'Notação Matemática': 'Notação matemática',
  'Funções & Logaritmo': 'Funções e logaritmo',
  'Ambiente & Fluxo': 'Ambiente e fluxo',
  'Machine Learning': 'Machine learning',
  'ML Clássico & Regularização': 'ML clássico e regularização',
  'Aprendizado Não Supervisionado': 'Aprendizado não supervisionado',
  'Não Supervisionado': 'Não supervisionado',
  Avaliação: 'Avaliação',
  'Avaliação de Modelos': 'Avaliação de modelos',
  'ML Tabular': 'ML tabular',
  'Deep Learning': 'Deep learning',
  'Visão Computacional': 'Visão computacional',
  'NLP & Sequências': 'NLP e sequências',
  Transformers: 'Transformers',
  'Transformers & LLMs': 'Transformers e LLMs',
  'Sistemas & Inferência': 'Sistemas e inferência',
  'Inferência & Escala': 'Inferência e escala',
  'Precisão Numérica & Escala': 'Precisão numérica e escala',
  'Alinhamento & RL': 'Alinhamento e RL',
  'Difusão & Flow Matching': 'Difusão e Flow Matching',
  'Modelos Generativos': 'Modelos generativos',
  'Áudio & DSP': 'Áudio e DSP',
  'Áudio IA': 'Áudio IA',
  Multimodal: 'Multimodal',
  'Multimodal & Produção': 'Multimodal e produção',
  'Multimodal, Áudio & Fronteira': 'Multimodal, áudio e fronteira',
  'RAG & Agentes': 'RAG e agentes',
  'RAG & Avaliação': 'RAG e avaliação',
  Segurança: 'Segurança',
  'Engenharia de Contexto': 'Engenharia de contexto',
  'Agentes & MCP': 'Agentes e MCP',
  'Aplicações LLM': 'Aplicações LLM',
  'Aplicações & Produção': 'Aplicações e produção',
  Produção: 'Produção',
  'Produção & IA Responsável': 'Produção e IA responsável',
  'IA Responsável': 'IA responsável',
};

const PRESERVE_INITIAL_CAPS = [
  'Python',
  'NumPy',
  'ML',
  'NLP',
  'LLMs',
  'LLM',
  'RL',
  'DSP',
  'RAG',
  'MCP',
  'IA',
  'Transformers',
  'Transformer',
  'Cross-Entropy',
  'Vision Transformer',
  'TF-IDF',
  'Scaled Dot-Product Attention',
  'RoPE',
  'FlashAttention',
  'Mini-GPT',
  'DPO',
  'VAE',
  'ELBO',
  'DDPM',
  'CFG',
  'FID',
  'CLIPScore',
  'ControlNet',
  'Rectified Flow',
  'Flow Matching',
  'Nyquist-Shannon',
  'STFT',
  'RVQ',
  'PSI',
  'IoU',
  'BPE',
  'LSTM',
  'BERT',
  'GPT',
  'T5',
  'GQA',
  'KV',
  'DDP',
  'FSDP',
  'LoRA',
  'REINFORCE',
  'PyTorch',
  'Adam',
  'Kaiming',
  'ReLU',
  'FP16',
  'BF16',
  'SHAP',
  'LGPD',
];

function startsWithProperTerm(text: string): boolean {
  for (const term of PRESERVE_INITIAL_CAPS) {
    if (
      text === term ||
      text.startsWith(`${term} `) ||
      text.startsWith(`${term},`) ||
      text.startsWith(`${term}-`) ||
      text.startsWith(`${term}/`)
    ) {
      return true;
    }
  }
  // Siglas de 2+ letras em maiúsculas no início (ex.: "API", "GPU")
  return /^[A-ZÁÉÍÓÚÂÊÔÃÕ]{2,}\b/.test(text);
}

function fallbackNormalizeLabel(raw: string): string {
  const withE = raw.trim().replace(/\s*&\s*/g, ' e ');
  if (!withE) return '';
  return withE
    .split(' ')
    .map((word, index) => {
      if (index === 0) return word;
      if (startsWithProperTerm(word)) return word;
      return word.toLocaleLowerCase('pt-BR');
    })
    .join(' ');
}

function toInlineCase(label: string): string {
  if (!label) return '';
  if (startsWithProperTerm(label)) return label;
  return label.charAt(0).toLocaleLowerCase('pt-BR') + label.slice(1);
}

/**
 * Exibição isolada (ex.: botão ou opção de filtro): caixa de frase com "e".
 */
export function formatCategoryLabel(raw: string): string {
  const mapped = CATEGORY_DISPLAY_MAP[raw.trim()];
  if (mapped) return mapped;
  return fallbackNormalizeLabel(raw);
}

/**
 * Exibição no meio de uma frase (ex.: "Semana 0, nivelamento", "semana 1 (álgebra linear)").
 */
export function formatCategoryInline(raw: string): string {
  return toInlineCase(formatCategoryLabel(raw));
}

/**
 * Exibição de tópico de questão no meio de uma linha de metadados.
 */
export function formatTopicInline(raw: string): string {
  const mapped = CATEGORY_DISPLAY_MAP[raw.trim()];
  const normalized = mapped ?? raw.trim().replace(/\s*&\s*/g, ' e ');
  return toInlineCase(normalized);
}
