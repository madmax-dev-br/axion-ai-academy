import { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { Search, Sun, Moon, Menu, X } from 'lucide-react';
import type { AppTab, PlaygroundId } from './types/course';
import { useCourseProgress } from './hooks/useCourseProgress';
import { useConta } from './conta/useConta';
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

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'curriculum', label: 'Aulas' },
  { id: 'vm', label: 'Exercícios' },
  { id: 'playgrounds', label: 'Simuladores' },
  { id: 'study', label: 'Revisão' },
  { id: 'exam', label: 'Prova final' },
];

const ViewLoader = ({ message }: { message: string }) => (
  <div className="larg py-14 text-[17px] text-[var(--grafite)]" role="status" aria-live="polite">
    {message}
  </div>
);

function scrollToTop() {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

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
    setProgress,
  } = useCourseProgress();
  const conta = useConta(progress, setProgress);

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

  const screenKey =
    activeTab === 'curriculum'
      ? `curriculum:${selectedLessonId}`
      : activeTab === 'vm'
      ? `vm:${vmSubTab}`
      : activeTab === 'study'
      ? `study:${studySubTab}`
      : activeTab === 'exam'
      ? `exam:${examShowCert ? 'certificate' : 'exam'}`
      : activeTab === 'playgrounds'
      ? `playgrounds:${activePlayground}`
      : 'home';

  // Toda troca de tela começa no topo da página
  useEffect(() => {
    scrollToTop();
  }, [screenKey]);

  // Sync dark theme class and browser theme-color meta tag
  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#12362c' : '#ffffff');
    }
  }, [theme]);

  // Lazy-loaded data bundles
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

  // Resolve initial/hash lessonId or weekId once weeks finish loading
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

    const currentWeekExists = allWeeks.find((w) => w.id === selectedWeekId);
    const currentLessonExists = currentWeekExists?.lessons.find(
      (l) => l.id === selectedLessonId
    );
    if (!currentWeekExists || !currentLessonExists) {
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

  // Listen for browser Back/Forward and manual hash edits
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

      scrollToTop();
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [allWeeks, setLastOpenedLesson]);

  // Global Cmd/Ctrl+K shortcut for search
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
      scrollToTop();
    },
    [allWeeks, setLastOpenedLesson]
  );

  const handleLaunchPlayground = useCallback((pgId: PlaygroundId) => {
    setActivePlayground(pgId);
    setActiveTab('playgrounds');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'playgrounds', playgroundId: pgId }));
    scrollToTop();
  }, []);

  const handleLaunchPythonLab = useCallback((labId: string) => {
    setActivePythonLabId(labId);
    setVmSubTab('python');
    setActiveTab('vm');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'vm', vmSubTab: 'python', pythonLabId: labId }));
    scrollToTop();
  }, []);

  const handleLaunchClusterVm = useCallback((vmId: string) => {
    setActiveClusterVmId(vmId);
    setVmSubTab('cluster');
    setActiveTab('vm');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'vm', vmSubTab: 'cluster', clusterVmId: vmId }));
    scrollToTop();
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

      scrollToTop();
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
    scrollToTop();
  }, []);

  const handleOpenCertificate = useCallback(() => {
    setExamShowCert(true);
    setActiveTab('exam');
    setMobileNavOpen(false);
    setWindowHash(buildHashRoute({ tab: 'exam', examMode: 'certificate' }));
    scrollToTop();
  }, []);

  const headerContainerClass =
    activeTab === 'curriculum'
      ? 'mx-auto w-full max-w-[1260px] px-4 sm:px-6'
      : 'larg';

  const mainClassName =
    activeTab === 'home'
      ? 'w-full flex-1'
      : activeTab === 'curriculum'
      ? 'mx-auto w-full max-w-[1260px] flex-1 px-4 sm:px-6 py-8 sm:py-10'
      : 'larg w-full flex-1 py-8 sm:py-10';

  return (
    <div className="min-h-screen bg-[var(--papel)] text-[var(--tinta)] flex flex-col overflow-x-clip">
      <header className="no-print border-b border-[var(--linha)] bg-[var(--papel)]">
        <div className={`${headerContainerClass} flex items-center gap-4 sm:gap-6 py-3.5`}>
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="mr-auto text-[22px] font-extrabold leading-none tracking-[-0.01em] text-[var(--tinta)] no-underline hover:underline underline-offset-4 whitespace-nowrap"
          >
            Axion IA
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-baseline gap-5 lg:gap-7 text-[17px]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`cursor-pointer whitespace-nowrap bg-transparent border-0 p-0 text-[var(--tinta)] ${
                    isActive
                      ? 'font-bold underline decoration-2 underline-offset-[6px]'
                      : 'hover:underline underline-offset-[6px]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar no curso (Ctrl+K)"
              title="Buscar no curso (Ctrl+K)"
              className="flex h-10 w-10 items-center justify-center rounded-[4px] text-[var(--grafite)] hover:text-[var(--tinta)] hover:bg-[var(--papel-suave)] cursor-pointer"
            >
              <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setProgressModalOpen(true)}
              title="Conta e progresso"
              className="flex h-10 items-center rounded-[4px] px-2.5 text-[16px] font-semibold text-[var(--tinta)] hover:bg-[var(--papel-suave)] cursor-pointer"
            >
              {conta.usuario ? 'Conta' : 'Entrar'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'
              }
              title={
                theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'
              }
              className="flex h-10 w-10 items-center justify-center rounded-[4px] text-[var(--grafite)] hover:text-[var(--tinta)] hover:bg-[var(--papel-suave)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-[19px] w-[19px]" aria-hidden="true" />
              ) : (
                <Moon className="h-[19px] w-[19px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label={mobileNavOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="menu-navegacao-celular"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-[4px] text-[var(--tinta)] hover:bg-[var(--papel-suave)] cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            id="menu-navegacao-celular"
            aria-label="Navegação principal"
            className="md:hidden border-t border-[var(--linha)] bg-[var(--papel)]"
          >
            <div className={`${headerContainerClass} py-3 flex flex-wrap gap-x-5 gap-y-2 text-[17px]`}>
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                    className={`py-1 cursor-pointer bg-transparent border-0 text-[var(--tinta)] ${
                      isActive
                        ? 'font-bold underline decoration-2 underline-offset-[5px]'
                        : 'hover:underline underline-offset-[5px]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      <main className={mainClassName}>
        {weeksQuery.error && (
          <div
            role="alert"
            className="larg my-6"
          >
            <div className="rounded-[4px] border-2 border-[var(--corretor)] bg-[var(--erro-bg)] p-4 text-[16px] text-[var(--tinta)]">
              Erro ao carregar o conteúdo do curso: {weeksQuery.error}
            </div>
          </div>
        )}

        <Suspense fallback={<ViewLoader message="Carregando..." />}>
          {activeTab === 'home' &&
            (weeksQuery.loading || !weeksQuery.data ? (
              <ViewLoader message="Carregando índice do curso..." />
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
              <ViewLoader message="Carregando revisão..." />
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
              <ViewLoader message="Carregando prova final..." />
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

      <footer className="no-print border-t border-[var(--linha)] py-6 mt-12">
        <div className="larg text-[15px] text-[var(--grafite)]">
          Axion IA é um curso aberto de Inteligência Artificial em português, com código rodando direto no navegador.
        </div>
      </footer>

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
            conta={conta}
            onImportJson={importProgressJson}
            onResetProgress={resetProgress}
          />
        </Suspense>
      )}
    </div>
  );
}
