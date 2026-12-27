export type AppTab =
  | 'home'
  | 'curriculum'
  | 'playgrounds'
  | 'vm'
  | 'study'
  | 'exam';

export type PlaygroundId =
  | 'math-gradient'
  | 'neural-net'
  | 'transformer-xray'
  | 'audio-studio'
  | 'diffusion-flow'
  | 'scaling-kv';

export type CoursePhase =
  | 'Nivelamento'
  | 'Fundações'
  | 'Deep Learning'
  | 'LLMs & Transformers'
  | 'Multimodal, Áudio & Fronteira'
  | 'Aplicações & Produção';

export type Difficulty = 'Iniciante' | 'Intermediário' | 'Avançado' | 'Fronteira';

export type AccentColor = 'indigo' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';

export interface LessonCallout {
  type: 'tip' | 'math' | 'warning' | 'fun';
  title: string;
  content: string;
}

export interface LessonSection {
  title: string;
  body: string; // Supports **bold**, `code`, $inline$, $$display$$, bullet lists
  callout?: LessonCallout;
}

export interface SymbolItem {
  symbol: string; // LaTeX string without $ delimiters, e.g. "\\nabla L(\\theta)"
  meaning: string;
  intuition: string;
}

export interface MathDeepDive {
  title: string;
  formulaLatex: string; // Display LaTeX formula (no $$ delimiters)
  explanation: string;
  symbolGlossary: SymbolItem[];
  workedExample: {
    title: string;
    steps: string[]; // Supports $inline$ math
    conclusion: string;
  };
}

export interface CodeExample {
  title: string;
  language: 'python' | 'bash';
  description: string;
  code: string;
  expectedOutput: string;
  /** 'local' = exige pacote/hardware fora do navegador (ex.: PyTorch); padrão 'pyodide'. */
  runtime?: 'pyodide' | 'local';
}

export interface LessonReference {
  title: string;
  url: string;
  kind: 'paper' | 'docs' | 'livro' | 'curso' | 'artigo';
}

export interface LessonExercise {
  prompt: string; // aceita $math$ e markdown inline
  hint?: string;
  solution: string;
}

export interface CapstoneCriterion {
  id: string;
  title: string;
  description: string;
  maxPoints: number; // a soma dos critérios deve ser 100
  levels: { points: number; description: string }[];
}

export interface MiniQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  weekId: number;
  number: string; // e.g. "1.1"
  title: string;
  tagline: string;
  durationMin: number;
  intuition: {
    hook: string;
    analogyTitle: string;
    analogyBody: string;
    keyTakeaways: string[];
  };
  sections: LessonSection[];
  mathDeepDive: MathDeepDive;
  codeExample: CodeExample;
  commonPitfalls: {
    myth: string;
    reality: string;
  }[];
  miniQuiz: MiniQuizItem[];
  references?: LessonReference[];
  exercises?: LessonExercise[];
}

export interface Week {
  id: number;
  slug: string;
  phase: CoursePhase;
  title: string;
  subtitle: string;
  estimatedHours: string;
  difficulty: Difficulty;
  accent: AccentColor;
  mathPrereq: string;
  learningGoals: string[];
  recommendedPlaygroundId?: PlaygroundId;
  pythonLabId: string;
  clusterVmId?: string;
  lessons: Lesson[];
}

export interface PythonLab {
  id: string;
  weekId: number;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  xp: number;
  scenario: string;
  mathReminderLatex: string;
  requirements: string[];
  starterCode: string;
  solutionCode: string;
  /**
   * Python code executed AFTER user code in Pyodide VM.
   * Must define `VALIDATION_TESTS`: list of `(test_name: str, test_fn: Callable[[], None])`.
   * Each test_fn raises AssertionError with an explanatory message if it fails.
   */
  testCode: string;
  hints: string[];
}

export interface VmObjective {
  id: string;
  description: string;
  hint: string;
}

export interface VmGpuInfo {
  index: number;
  name: string;
  memoryTotalMiB: number;
  memoryUsedMiB: number;
  utilizationPct: number;
  tempC: number;
  processes: string[];
}

export interface VmPatch {
  id: string;
  targetFile: string;
  description: string;
  newContent: string;
  resolvesObjectiveId: string;
  effectLog: string;
  updatedGpuMemUsedMiB?: number;
  updatedGpuUtilPct?: number;
}

export interface VmScriptOutput {
  beforeFix: string;
  afterFix: string;
  requiresPatchId?: string;
  resolvesObjectiveId?: string;
}

export interface VmInspectTrigger {
  pattern: string; // case-insensitive substring match on command line
  resolvesObjectiveId: string;
  feedback: string;
}

export interface ClusterVm {
  id: string;
  hostname: string;
  ip: string;
  os: string;
  gpuSummary: string;
  role: string;
  weekRange: string;
  difficulty: Difficulty;
  xp: number;
  briefing: string;
  objectives: VmObjective[];
  initialFiles: Record<string, string>;
  gpus: VmGpuInfo[];
  patches: Record<string, VmPatch>;
  scripts: Record<string, VmScriptOutput>;
  inspectTriggers: VmInspectTrigger[];
  suggestedCommands: string[];
}

export interface Flashcard {
  id: string;
  weekId: number;
  category: string;
  front: string; // supports $math$
  back: string; // supports $math$
  formulaLatex?: string;
}

export interface FormulaItem {
  id: string;
  category:
    | 'Álgebra Linear'
    | 'Cálculo & Otimização'
    | 'Probabilidade & Informação'
    | 'Deep Learning'
    | 'Transformers & LLMs'
    | 'Difusão & Flow Matching'
    | 'Áudio & DSP'
    | 'Alinhamento & RL';
  name: string;
  weekId: number;
  latex: string;
  meaning: string;
  whenUsed: string;
}

export interface ExamQuestion {
  id: string;
  weekId: number;
  topic: string;
  difficulty: Difficulty;
  question: string; // supports $math$
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category: string;
  weekId: number;
  definition: string; // supports $math$ and inline markdown
}

export interface FlashcardSm2Entry {
  repetitions: number;
  interval: number;
  easeFactor: number;
  nextReview: number;
  lastXpDate?: string; // YYYY-MM-DD local date of last XP award
}

export interface UserProgress {
  completedLessons: string[];
  passedQuizzes: Record<string, number>; // lessonId -> score
  passedPythonLabs: string[];
  completedVmObjectives: Record<string, string[]>; // vmId -> objectiveIds[]
  validatedClusterVms: string[];
  visitedPlaygrounds: PlaygroundId[];
  flashcardSm2: Record<string, FlashcardSm2Entry>;
  examBestScore: number | null;
  examPassed: boolean;
  capstoneScores?: Record<string, number>; // criterionId -> pontos
  certificateIssuedAt?: string; // ISO timestamp da primeira emissão válida
  lastWeekId?: number;
  lastLessonId?: string;
  labCodeDrafts?: Record<string, string>; // labId -> código salvo no navegador
  learnerName: string;
  xp: number;
}
