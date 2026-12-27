import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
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
  Search,
  Database,
  Loader2,
} from 'lucide-react';
import type { AppTab, PlaygroundId } from './types/course';
import { useCourseProgress, getRankForXp } from './hooks/useCourseProgress';
import {
  parseHashRoute,
  buildHashRoute,
  setWindowHash,
  type StudySubTab,
  type VmSubTab,
} from './hooks/useHashRoute';
import {
  loadWeeksBundle,
  loadPythonLabs,
  loadClusterVms,
  loadStudyBundle,
  loadExamQuestions,
  useAsyncData,
} from './hooks/useCourseData';

const HomeDashboard = lazy(() =>
  import('./components/HomeDashboard').then((m) => ({ default: m.HomeDashboard }))
);
const CurriculumView = lazy(() =>
  import('./components/CurriculumView').then((m) => ({ default: m.CurriculumView }))
);
const PlaygroundsHub = lazy(() =>
  import('./components/PlaygroundsHub').then((m) => ({ default: m.PlaygroundsHub }))
);
const VmLabHub = lazy(() =>
  import('./components/VmLabHub').then((m) => ({ default: m.VmLabHub }))
);
const StudyHub = lazy(() =>
  import('./components/StudyHub').then((m) => ({ default: m.StudyHub }))
);
const ExamCertificate = lazy(() =>
  import('./components/ExamCertificate').then((m) => ({ default: m.ExamCertificate }))
);
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const ProgressManagerModal = lazy(() =>
  import('./components/ProgressManagerModal').then((m) => ({ default: m.ProgressManagerModal }))
);

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Início', mobileLabel: 'Início', icon: Home },
  { id: 'curriculum', label: 'Trilha', mobileLabel: 'Trilha de Aulas', icon: BookOpen },
  { id: 'playgrounds', label: 'Playgrounds', mobileLabel: 'Playgrounds Visuais', icon: Cpu },
  { id: 'vm', label: 'Labs', mobileLabel: 'Labs Python & Simuladores', icon: Terminal },
  { id: 'study', label: 'Estudo', mobileLabel: 'Flashcards, Fórmulas & Glossário', icon: Brain },
  { id: 'exam', label: 'Exame', mobileLabel: 'Exame & Certificado', icon: GraduationCap },
];

const ViewLoader = ({ message }: { message: string }) => (
  <div className="rounded-3xl bg-surface border border-subtle p-12 flex items-center justify-center gap-3 text-sm text-secondary">
    <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
    <span>{message}</span>
  </div>
);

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
    setCapstoneScore,
    ensureCertificateIssued,
    setLastOpenedLesson,
    saveLabCodeDraft,
    clearLabCodeDraft,
    setLearnerName,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useCourseProgress();

  const initialRoute = parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '');

  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [selectedWeekId, setSelectedWeekId] = useState<number>(
    initialRoute.weekId !== undefined
      ? initialRoute.weekId
      : progress.lastWeekId !== undefined
      ? progress.lastWeekId
      : 0
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialRoute.lessonId ?? progress.lastLessonId ?? ''
  );
  const [pendingRouteLessonId, setPendingRouteLessonId] = useState<string | undefined>(
    initialRoute.lessonId
  );
  const [pendingRouteWeekId, setPendingRouteWeekId] = useState<number | undefined>(
    initialRoute.weekId
  );
  const [activePlayground, setActivePlayground] = useState<PlaygroundId>(
    initialRoute.playgroundId ?? 'math-gradient'
  );
  const [vmSubTab, setVmSubTab] = useState<VmSubTab>(initialRoute.vmSubTab ?? 'python');
  const [activePythonLabId, setActivePythonLabId] = useState<string | undefined>(
    initialRoute.pythonLabId
  );
  const [activeClusterVmId, setActiveClusterVmId] = useState<string | undefined>(
    initialRoute.clusterVmId
  );
  const [studySubTab, setStudySubTab] = useState<StudySubTab>(
    initialRoute.studySubTab ?? 'flashcards'
  );
  const [examShowCert, setExamShowCert] = useState<boolean>(
    initialRoute.examMode === 'certificate'
  );

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [progressModalOpen, setProgressModalOpen] = useState(false);

  // Lazy-loaded data bundles (A14)
  const weeksQuery = useAsyncData(loadWeeksBundle, true);
  const pythonLabsQuery = useAsyncData(
    loadPythonLabs,
    activeTab === 'vm' && vmSubTab === 'python'
  );
  const clusterVmsQuery = useAsyncData(
    loadClusterVms,
    activeTab === 'vm' && vmSubTab === 'cluster'
  );
  const studyQuery = useAsyncData(loadStudyBundle, activeTab === 'study');
  const examQuery = useAsyncData(loadExamQuestions, activeTab === 'exam');

  const allWeeks = weeksQuery.data?.weeks ?? [];
  const totalLessonsCount = weeksQuery.data?.totalLessons ?? 0;
  const capstoneRubric = weeksQuery.data?.capstoneRubric ?? [];
  const totalPythonLabsCount =
    pythonLabsQuery.data?.length ?? allWeeks.filter((w) => Boolean(w.pythonLabId)).length;
  const totalClusterVmsCount =
    clusterVmsQuery.data?.length ?? weeksQuery.data?.totalClusterVmsEstimate ?? 0;

  // Resolve initial/hash lessonId or weekId once weeks finish loading (handling weekId === 0 safely)
  useEffect(() => {
    if (allWeeks.length === 0) return;

    if (pendingRouteLessonId) {
      for (const w of allWeeks) {
        const found = w.lessons.find((l) => l.id === pendingRouteLessonId);
        if (found) {
          setSelectedWeekId(w.id);
          setSelectedLessonId(found.id);
          setLastOpenedLesson(w.id, found.id);
          setPendingRouteLessonId(undefined);
          return;
        }
      }
      setPendingRouteLessonId(undefined);
    }

    if (pendingRouteWeekId !== undefined) {
      const wk = allWeeks.find((w) => w.id === pendingRouteWeekId) ?? allWeeks[0];
      if (wk && wk.lessons[0]) {
        setSelectedWeekId(wk.id);
        setSelectedLessonId(wk.lessons[0].id);
        setLastOpenedLesson(wk.id, wk.lessons[0].id);
      }
      setPendingRouteWeekId(undefined);
      return;
    }

    // Ensure currently selected week/lesson actually exists in loaded weeks
    const currentWeekExists = allWeeks.find((w) => w.id === selectedWeekId);
    const currentLessonExists = currentWeekExists?.lessons.find(
      (l) => l.id === selectedLessonId
    );
    if (!currentWeekExists || !currentLessonExists) {
      // Try lastLessonId saved in localStorage first
      if (progress.lastLessonId) {
        for (const w of allWeeks) {
          const found = w.lessons.find((l) => l.id === progress.lastLessonId);
          if (found) {
            setSelectedWeekId(w.id);
            setSelectedLessonId(found.id);
            return;
          }
        }
      }
      const fallbackWeek = allWeeks[0];
      if (fallbackWeek && fallbackWeek.lessons[0]) {
        setSelectedWeekId(fallbackWeek.id);
        setSelectedLessonId(fallbackWeek.lessons[0].id);
      }
    }
  }, [
    allWeeks,
    pendingRouteLessonId,
    pendingRouteWeekId,
    selectedWeekId,
    selectedLessonId,
    progress.lastLessonId,
    setLastOpenedLesson,
  ]);

  // Listen for browser Back/Forward and manual hash edits (A2)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setActiveTab(parsed.tab);
      setMobileNavOpen(false);

      if (parsed.tab === 'curriculum') {
        if (parsed.lessonId) {
          const matchWeek = allWeeks.find((w) =>
            w.lessons.some((l) => l.id === parsed.lessonId)
          );
          if (matchWeek) {
            setSelectedWeekId(matchWeek.id);
            setSelectedLessonId(parsed.lessonId);
            setLastOpenedLesson(matchWeek.id, parsed.lessonId);
          } else {
            setPendingRouteLessonId(parsed.lessonId);
          }
        } else if (parsed.weekId !== undefined) {
          const matchWeek = allWeeks.find((w) => w.id === parsed.weekId);
          if (matchWeek && matchWeek.lessons[0]) {
            setSelectedWeekId(matchWeek.id);
            setSelectedLessonId(matchWeek.lessons[0].id);
            setLastOpenedLesson(matchWeek.id, matchWeek.lessons[0].id);
          } else {
            setPendingRouteWeekId(parsed.weekId);
          }
        }
      } else if (parsed.tab === 'playgrounds' && parsed.playgroundId) {
        setActivePlayground(parsed.playgroundId);
      } else if (parsed.tab === 'vm') {
        if (parsed.vmSubTab) setVmSubTab(parsed.vmSubTab);
        if (parsed.pythonLabId) setActivePythonLabId(parsed.pythonLabId);
        if (parsed.clusterVmId) setActiveClusterVmId(parsed.clusterVmId);
      } else if (parsed.tab === 'study' && parsed.studySubTab) {
        setStudySubTab(parsed.studySubTab);
      } else if (parsed.tab === 'exam') {
        setExamShowCert(parsed.examMode === 'certificate');
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [allWeeks, setLastOpenedLesson]);

  // Global Cmd/Ctrl+K shortcut for search (A16)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const rank = getRankForXp(progress.xp);

  const handleOpenWeek = useCallback(
    (weekId: number, lessonId?: string) => {
      const wk = allWeeks.find((w) => w.id === weekId) ?? allWeeks[0];
      const targetWeekId = wk ? wk.id : weekId;
      const targetLessonId = lessonId ?? wk?.lessons[0]?.id ?? '';
      setSelectedWeekId(targetWeekId);
      if (targetLessonId) {
        setSelectedLessonId(targetLessonId);
        setLastOpenedLesson(targetWeekId, targetLessonId);
      }
      setActiveTab('curriculum');
      setMobileNavOpen(false);
      setWindowHash(
        targetLessonId
          ? buildHashRoute({ tab: 'curriculum', lessonId: targetLessonId })
          : buildHashRoute({ tab: 'curriculum', weekId: targetWeekId })
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [allWeeks, setLastOpenedLesson]
  );

  const handleLaunchPlayground = useCallback((pgId: PlaygroundId) => {
    setActivePlayground(pgId);
    setActiveTab('playgrounds');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'playgrounds', playgroundId: pgId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLaunchPythonLab = useCallback((labId: string) => {
    setActivePythonLabId(labId);
    setVmSubTab('python');
    setActiveTab('vm');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'vm', vmSubTab: 'python', pythonLabId: labId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLaunchClusterVm = useCallback((vmId: string) => {
    setActiveClusterVmId(vmId);
    setVmSubTab('cluster');
    setActiveTab('vm');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'vm', vmSubTab: 'cluster', clusterVmId: vmId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavClick = useCallback(
    (tab: AppTab) => {
      setActiveTab(tab);
      setMobileNavOpen(false);

      if (tab === 'curriculum') {
        const targetLesson =
          selectedLessonId ||
          progress.lastLessonId ||
          allWeeks[0]?.lessons[0]?.id ||
          '';
        setWindowHash(
          targetLesson
            ? buildHashRoute({ tab: 'curriculum', lessonId: targetLesson })
            : buildHashRoute({ tab: 'curriculum' })
        );
      } else if (tab === 'playgrounds') {
        setWindowHash(buildHashRoute({ tab: 'playgrounds', playgroundId: activePlayground }));
      } else if (tab === 'vm') {
        setWindowHash(
          buildHashRoute({
            tab: 'vm',
            vmSubTab,
            pythonLabId: vmSubTab === 'python' ? activePythonLabId : undefined,
            clusterVmId: vmSubTab === 'cluster' ? activeClusterVmId : undefined,
          })
        );
      } else if (tab === 'study') {
        setWindowHash(buildHashRoute({ tab: 'study', studySubTab }));
      } else if (tab === 'exam') {
        setWindowHash(
          buildHashRoute({ tab: 'exam', examMode: examShowCert ? 'certificate' : 'exam' })
        );
      } else {
        setWindowHash(buildHashRoute({ tab: 'home' }));
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [
      selectedLessonId,
      progress.lastLessonId,
      allWeeks,
      activePlayground,
      vmSubTab,
      activePythonLabId,
      activeClusterVmId,
      studySubTab,
      examShowCert,
    ]
  );

  const handleOpenStudySubTab = useCallback((sub: StudySubTab) => {
    setStudySubTab(sub);
    setActiveTab('study');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'study', studySubTab: sub }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCertificate = useCallback(() => {
    setExamShowCert(true);
    setActiveTab('exam');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'exam', examMode: 'certificate' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-primary flex flex-col overflow-x-clip">
      {/* Top Sticky Header — compact layout avoids horizontal overflow at ~1016px (A12) */}
      <header className="no-print sticky top-0 z-40 border-b border-subtle bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 h-16 min-w-0">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-left group shrink-0"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-primary leading-none whitespace-nowrap">
                AXION <span className="text-indigo-400">IA</span>
              </div>
              <div className="hidden xl:block text-[10px] font-mono text-muted leading-none mt-1 whitespace-nowrap">
                DO ZERO À PRODUÇÃO
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-0.5 rounded-2xl bg-surface p-1 border border-subtle min-w-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 xl:px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-secondary hover:text-primary hover:bg-elevated'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status: Search + Progress + XP + Theme + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar aulas, conceitos e glossário (Ctrl+K)"
              title="Buscar no curso (Ctrl+K)"
              className="flex h-9 items-center gap-1.5 rounded-xl bg-surface hover:bg-elevated px-2.5 border border-subtle text-xs text-secondary hover:text-primary transition"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline font-medium">Buscar</span>
              <kbd className="hidden 2xl:inline rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted border border-subtle">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setProgressModalOpen(true)}
              aria-label="Gerenciar progresso local (exportar, importar, zerar)"
              title="Backup e gerenciamento do progresso"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface hover:bg-elevated border border-subtle text-secondary hover:text-primary transition"
            >
              <Database className="h-4 w-4" />
            </button>

            <div
              className="hidden md:flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-surface px-2.5 py-1.5 border border-subtle text-xs"
              title={`Patente: ${rank.title}`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span className="font-mono font-bold text-primary">{progress.xp} XP</span>
              <span className="hidden 2xl:inline text-[11px] text-muted border-l border-subtle pl-2">
                {rank.title}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Alternar tema claro/escuro"
              title={
                theme === 'dark'
                  ? 'Mudar para Modo Caderno (Claro)'
                  : 'Mudar para Modo Estúdio (Escuro)'
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface hover:bg-elevated border border-subtle text-secondary hover:text-primary transition"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label={mobileNavOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileNavOpen}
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
                  type="button"
                  key={item.id}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-secondary hover:bg-elevated hover:text-primary'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.mobileLabel}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {weeksQuery.error && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-500/40 p-5 text-sm text-rose-200">
            Erro ao carregar o conteúdo do curso: {weeksQuery.error}
          </div>
        )}

        <Suspense fallback={<ViewLoader message="Carregando módulo..." />}>
          {activeTab === 'home' &&
            (weeksQuery.loading || !weeksQuery.data ? (
              <ViewLoader message="Carregando trilha do curso..." />
            ) : (
              <HomeDashboard
                weeks={allWeeks}
                progress={progress}
                totalLessons={totalLessonsCount}
                totalPythonLabs={totalPythonLabsCount}
                totalClusterVms={totalClusterVmsCount}
                onOpenWeek={handleOpenWeek}
                onNavigate={handleNavClick}
                onLaunchPlayground={handleLaunchPlayground}
                onLaunchPythonLab={handleLaunchPythonLab}
                onOpenProgressManager={() => setProgressModalOpen(true)}
              />
            ))}

          {activeTab === 'curriculum' &&
            (weeksQuery.loading || !weeksQuery.data ? (
              <ViewLoader message="Carregando aulas..." />
            ) : (
              <CurriculumView
                weeks={allWeeks}
                selectedWeekId={selectedWeekId}
                selectedLessonId={selectedLessonId}
                progress={progress}
                capstoneRubric={capstoneRubric}
                onSelectWeekLesson={(wId, lId) => handleOpenWeek(wId, lId)}
                onToggleLessonComplete={toggleLessonComplete}
                onRecordQuizScore={recordQuizScore}
                onSetCapstoneScore={setCapstoneScore}
                onLaunchPlayground={handleLaunchPlayground}
                onLaunchPythonLab={handleLaunchPythonLab}
                onLaunchClusterVm={handleLaunchClusterVm}
                onOpenCertificate={handleOpenCertificate}
              />
            ))}

          {activeTab === 'playgrounds' && (
            <PlaygroundsHub
              initialPlayground={activePlayground}
              onSelectPlayground={(pgId) => {
                setActivePlayground(pgId);
                setWindowHash(buildHashRoute({ tab: 'playgrounds', playgroundId: pgId }));
              }}
              onVisitPlayground={markPlaygroundVisited}
            />
          )}

          {activeTab === 'vm' && (
            <VmLabHub
              pythonLabs={pythonLabsQuery.data}
              clusterVms={clusterVmsQuery.data}
              loadingPythonLabs={pythonLabsQuery.loading}
              loadingClusterVms={clusterVmsQuery.loading}
              totalPythonLabsHint={totalPythonLabsCount}
              totalClusterVmsHint={totalClusterVmsCount}
              initialSubTab={vmSubTab}
              initialPythonLabId={activePythonLabId}
              initialClusterVmId={activeClusterVmId}
              passedPythonLabs={progress.passedPythonLabs}
              savedCodeDrafts={progress.labCodeDrafts}
              completedVmObjectives={progress.completedVmObjectives}
              validatedClusterVms={progress.validatedClusterVms}
              onSubTabChange={(sub) => {
                setVmSubTab(sub);
                setWindowHash(
                  buildHashRoute({
                    tab: 'vm',
                    vmSubTab: sub,
                    pythonLabId: sub === 'python' ? activePythonLabId : undefined,
                    clusterVmId: sub === 'cluster' ? activeClusterVmId : undefined,
                  })
                );
              }}
              onSelectPythonLab={(labId) => {
                setActivePythonLabId(labId);
                setWindowHash(
                  buildHashRoute({ tab: 'vm', vmSubTab: 'python', pythonLabId: labId })
                );
              }}
              onSelectClusterVm={(vmId) => {
                setActiveClusterVmId(vmId);
                setWindowHash(
                  buildHashRoute({ tab: 'vm', vmSubTab: 'cluster', clusterVmId: vmId })
                );
              }}
              onSaveLabCodeDraft={saveLabCodeDraft}
              onClearLabCodeDraft={clearLabCodeDraft}
              onPythonLabPassed={markPythonLabPassed}
              onVmObjectiveResolved={markVmObjective}
            />
          )}

          {activeTab === 'study' &&
            (studyQuery.loading || !studyQuery.data ? (
              <ViewLoader message="Carregando flashcards, fórmulas e glossário..." />
            ) : (
              <StudyHub
                flashcards={studyQuery.data.flashcards}
                formulas={studyQuery.data.formulaSheet}
                glossary={studyQuery.data.glossary}
                progress={progress}
                initialSubTab={studySubTab}
                onSubTabChange={(sub) => {
                  setStudySubTab(sub);
                  setWindowHash(buildHashRoute({ tab: 'study', studySubTab: sub }));
                }}
                onReviewCard={reviewFlashcard}
                onOpenWeek={(weekId) => handleOpenWeek(weekId)}
              />
            ))}

          {activeTab === 'exam' &&
            (examQuery.loading || !examQuery.data || weeksQuery.loading || !weeksQuery.data ? (
              <ViewLoader message="Carregando exame e requisitos de certificação..." />
            ) : (
              <ExamCertificate
                questions={examQuery.data}
                weeks={allWeeks}
                capstoneRubric={capstoneRubric}
                progress={progress}
                totalLessons={totalLessonsCount}
                totalPythonLabs={totalPythonLabsCount}
                totalClusterVms={totalClusterVmsCount}
                initialShowCert={examShowCert}
                onModeChange={(mode) => {
                  setExamShowCert(mode === 'certificate');
                  setWindowHash(buildHashRoute({ tab: 'exam', examMode: mode }));
                }}
                onRecordExamResult={recordExamResult}
                onSetLearnerName={setLearnerName}
                onEnsureCertificateIssued={ensureCertificateIssued}
                onOpenWeek={handleOpenWeek}
              />
            ))}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-subtle bg-surface/50 py-6 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <div>
            <strong className="text-primary">AXION IA</strong> — Curso de Inteligência Artificial (
            {allWeeks.length} Semanas · {totalLessonsCount} Aulas · {totalPythonLabsCount} Labs Python ·{' '}
            {totalClusterVmsCount} Simuladores Guiados · 6 Playgrounds).
          </div>
          <div className="font-mono text-[11px]">
            Pyodide WebAssembly + KaTeX + Web Audio API + Docker Lab
          </div>
        </div>
      </footer>

      {/* Lazy Modals */}
      {searchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            open={searchOpen}
            weeks={allWeeks}
            onClose={() => setSearchOpen(false)}
            onSelectLesson={(wId, lId) => handleOpenWeek(wId, lId)}
            onSelectGlossary={() => handleOpenStudySubTab('glossary')}
            onSelectFormula={() => handleOpenStudySubTab('formulas')}
            onSelectPythonLab={handleLaunchPythonLab}
          />
        </Suspense>
      )}

      {progressModalOpen && (
        <Suspense fallback={null}>
          <ProgressManagerModal
            open={progressModalOpen}
            progress={progress}
            onClose={() => setProgressModalOpen(false)}
            onExportJson={exportProgressJson}
            onImportJson={importProgressJson}
            onResetProgress={resetProgress}
          />
        </Suspense>
      )}
    </div>
  );
}
