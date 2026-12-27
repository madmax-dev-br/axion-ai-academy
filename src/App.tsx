import React, { useState } from 'react';
import {
  Sparkles,
  Home,
  BookOpen,
  Cpu,
  Terminal,
  Brain,
  GraduationCap,
  Sun,
  Moon,
  Flame,
  Menu,
  X,
} from 'lucide-react';
import type { AppTab, PlaygroundId } from './types/course';
import {
  allWeeks,
  totalLessonsCount,
  pythonLabs,
  clusterVms,
  flashcards,
  formulaSheet,
  examQuestions,
} from './data';
import { useCourseProgress, getRankForXp } from './hooks/useCourseProgress';
import { HomeDashboard } from './components/HomeDashboard';
import { CurriculumView } from './components/CurriculumView';
import { PlaygroundsHub } from './components/PlaygroundsHub';
import { VmLabHub } from './components/VmLabHub';
import { StudyHub } from './components/StudyHub';
import { ExamCertificate } from './components/ExamCertificate';

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'curriculum', label: '12 Semanas', icon: BookOpen },
  { id: 'playgrounds', label: 'Playgrounds', icon: Cpu },
  { id: 'vm', label: 'Máquinas VM', icon: Terminal },
  { id: 'study', label: 'Flashcards & Fórmulas', icon: Brain },
  { id: 'exam', label: 'Exame & Certificado', icon: GraduationCap },
];

export default function App() {
  const {
    progress,
    theme,
    toggleTheme,
    toggleLessonComplete,
    recordQuizScore,
    markPythonLabPassed,
    markVmObjective,
    markPlaygroundVisited,
    reviewFlashcard,
    recordExamResult,
    setLearnerName,
  } = useCourseProgress();

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedWeekId, setSelectedWeekId] = useState<number>(1);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    allWeeks[0]?.lessons[0]?.id || 'w1-l1'
  );
  const [activePlayground, setActivePlayground] = useState<PlaygroundId>('math-gradient');
  const [vmSubTab, setVmSubTab] = useState<'python' | 'cluster' | 'docker'>('python');
  const [activePythonLabId, setActivePythonLabId] = useState<string>('lab-w1');
  const [activeClusterVmId, setActiveClusterVmId] = useState<string>('vm-math-01');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const rank = getRankForXp(progress.xp);

  const handleOpenWeek = (weekId: number, lessonId?: string) => {
    const wk = allWeeks.find((w) => w.id === weekId) || allWeeks[0];
    setSelectedWeekId(wk.id);
    setSelectedLessonId(lessonId || wk.lessons[0]?.id || 'w1-l1');
    setActiveTab('curriculum');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchPlayground = (pgId: PlaygroundId) => {
    setActivePlayground(pgId);
    setActiveTab('playgrounds');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchPythonLab = (labId: string) => {
    setActivePythonLabId(labId);
    setVmSubTab('python');
    setActiveTab('vm');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchClusterVm = (vmId: string) => {
    setActiveClusterVmId(vmId);
    setVmSubTab('cluster');
    setActiveTab('vm');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (tab: AppTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-canvas text-primary flex flex-col">
      {/* Top Sticky Header */}
      <header className="no-print sticky top-0 z-40 border-b border-subtle bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 h-16">
          {/* Brand */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-primary leading-none">
                AXION <span className="text-indigo-400">IA</span>
              </div>
              <div className="text-[10px] font-mono text-muted leading-none mt-1">
                DO ZERO À FRONTEIRA
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-2xl bg-surface p-1 border border-subtle">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-secondary hover:text-primary hover:bg-elevated'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Status: XP + Theme + Mobile Menu */}
          <div className="flex items-center gap-2">
            <div
              className="hidden sm:flex items-center gap-2 whitespace-nowrap rounded-xl bg-surface px-3 py-1.5 border border-subtle text-xs"
              title={`Patente: ${rank.title}`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span className="font-mono font-bold text-primary">{progress.xp} XP</span>
              <span className="hidden 2xl:inline text-[11px] text-muted border-l border-subtle pl-2">
                {rank.title}
              </span>
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Alternar tema claro/escuro"
              title={theme === 'dark' ? 'Mudar para Modo Caderno (Claro)' : 'Mudar para Modo Estúdio (Escuro)'}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface hover:bg-elevated border border-subtle text-secondary hover:text-primary transition"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl bg-surface border border-subtle text-primary"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-subtle bg-surface px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-secondary hover:bg-elevated hover:text-primary'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && (
          <HomeDashboard
            weeks={allWeeks}
            progress={progress}
            totalLessons={totalLessonsCount}
            totalPythonLabs={pythonLabs.length}
            totalClusterVms={clusterVms.length}
            onOpenWeek={handleOpenWeek}
            onNavigate={setActiveTab}
            onLaunchPlayground={handleLaunchPlayground}
            onLaunchPythonLab={handleLaunchPythonLab}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumView
            weeks={allWeeks}
            selectedWeekId={selectedWeekId}
            selectedLessonId={selectedLessonId}
            progress={progress}
            onSelectWeekLesson={(wId, lId) => {
              setSelectedWeekId(wId);
              setSelectedLessonId(lId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleLessonComplete={toggleLessonComplete}
            onRecordQuizScore={recordQuizScore}
            onLaunchPlayground={handleLaunchPlayground}
            onLaunchPythonLab={handleLaunchPythonLab}
            onLaunchClusterVm={handleLaunchClusterVm}
          />
        )}

        {activeTab === 'playgrounds' && (
          <PlaygroundsHub
            initialPlayground={activePlayground}
            onVisitPlayground={markPlaygroundVisited}
          />
        )}

        {activeTab === 'vm' && (
          <VmLabHub
            pythonLabs={pythonLabs}
            clusterVms={clusterVms}
            initialSubTab={vmSubTab}
            initialPythonLabId={activePythonLabId}
            initialClusterVmId={activeClusterVmId}
            passedPythonLabs={progress.passedPythonLabs}
            completedVmObjectives={progress.completedVmObjectives}
            validatedClusterVms={progress.validatedClusterVms}
            onPythonLabPassed={markPythonLabPassed}
            onVmObjectiveResolved={markVmObjective}
          />
        )}

        {activeTab === 'study' && (
          <StudyHub
            flashcards={flashcards}
            formulas={formulaSheet}
            progress={progress}
            onReviewCard={reviewFlashcard}
          />
        )}

        {activeTab === 'exam' && (
          <ExamCertificate
            questions={examQuestions}
            progress={progress}
            totalLessons={totalLessonsCount}
            totalPythonLabs={pythonLabs.length}
            totalClusterVms={clusterVms.length}
            onRecordExamResult={recordExamResult}
            onSetLearnerName={setLearnerName}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-subtle bg-surface/50 py-6 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <div>
            <strong className="text-primary">AXION IA</strong> — Curso Completo de Inteligência Artificial (12 Semanas · 36 Aulas · 18 VMs · 6 Playgrounds).
          </div>
          <div className="font-mono text-[11px]">
            Pyodide WebAssembly + KaTeX + Web Audio API + Docker Lab
          </div>
        </div>
      </footer>
    </div>
  );
}
