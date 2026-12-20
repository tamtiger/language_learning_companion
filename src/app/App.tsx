import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, ChartNoAxesColumnIncreasing, CheckCircle2, Settings as SettingsIcon } from 'lucide-react'
import type { LessonEntry } from '../domain/progress/progress'
import { handleStorageEvent, useAppStore } from '../shared/hooks/useAppStore'
import { requestPersistentStorage } from '../infrastructure/storage/storageHealth'
import { confirmLeave } from '../shared/hooks/useUnsavedWork'
import { useStudyTimer } from '../shared/hooks/useStudyTimer'
import { ErrorBoundary } from './ErrorBoundary'
import { ExportReminder } from './ExportReminder'
import { PersistenceBanner } from './PersistenceBanner'
import { CatalogPage } from '../features/catalog/CatalogPage'
import { TodayPage } from '../features/today/TodayPage'

// Heavier views load on demand so the entry chunk stays small.
const ProgressPage = lazy(() => import('../features/progress/ProgressPage').then((module) => ({ default: module.ProgressPage })))
const LessonFlow = lazy(() => import('../features/lesson/LessonFlow').then((module) => ({ default: module.LessonFlow })))
const Settings = lazy(() => import('../features/settings/Settings').then((module) => ({ default: module.Settings })))
const GuidedShadowing = lazy(() => import('../features/practice/spoken/GuidedShadowing').then((module) => ({ default: module.GuidedShadowing })))
const SrsReviewSession = lazy(() => import('../features/practice/deck/SrsReviewSession').then((module) => ({ default: module.SrsReviewSession })))
const FluencyDrillSession = lazy(() => import('../features/practice/fluency/FluencyDrillSession').then((module) => ({ default: module.FluencyDrillSession })))
const InterviewMockSession = lazy(() => import('../features/practice/spoken/InterviewMockSession').then((module) => ({ default: module.InterviewMockSession })))
const CustomMaterialSession = lazy(() => import('../features/practice/deck/CustomMaterialSession').then((module) => ({ default: module.CustomMaterialSession })))

type Page = 'today' | 'catalog' | 'progress' | 'settings'

const NAV_ITEMS: Array<{ id: Page; label: string; icon: typeof BookOpen }> = [
  { id: 'today', label: 'Today', icon: CalendarCheck },
  { id: 'catalog', label: 'Catalog', icon: BookOpen },
  { id: 'progress', label: 'Tiến bộ', icon: ChartNoAxesColumnIncreasing },
  { id: 'settings', label: 'Cài đặt', icon: SettingsIcon }
]

export default function App() {
  const [page, setPage] = useState<Page>('today')
  // Pressing Today while already on Today bumps this counter, which closes any open Today panel.
  const [todayResetKey, setTodayResetKey] = useState(0)
  const [quickPracticeLessonId, setQuickPracticeLessonId] = useState<string | null>(null)
  const [quickPracticeDone, setQuickPracticeDone] = useState(false)
  const [srsReviewOpen, setSrsReviewOpen] = useState(false)
  const [fluencyDrillOpen, setFluencyDrillOpen] = useState(false)
  const [fluencyLessonId, setFluencyLessonId] = useState<string | undefined>(undefined)
  const [customMaterialOpen, setCustomMaterialOpen] = useState(false)
  const [mockOpen, setMockOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const lessons = useAppStore((state) => state.lessons)
  const activeLessonId = useAppStore((state) => state.activeLessonId)
  const setActiveLessonId = useAppStore((state) => state.setActiveLessonId)
  const recordDailyStudyActivity = useAppStore((state) => state.recordDailyStudyActivity)
  const contentErrors = useAppStore((state) => state.contentErrors)
  const persistence = useAppStore((state) => state.persistence)
  const [lessonEntry, setLessonEntry] = useState<LessonEntry | undefined>(undefined)
  const activeLesson = lessons.find((lesson) => lesson.lessonId === activeLessonId)
  const quickLesson = lessons.find((lesson) => lesson.lessonId === quickPracticeLessonId)
  const quickLoop = quickLesson?.performanceTask?.mode === 'spoken'
    ? quickLesson.performanceTask.learningLoop
    : undefined
  const navigationKey = `${page}:${activeLessonId ?? ''}:${quickPracticeLessonId ?? ''}:${srsReviewOpen ? 'srs' : ''}:${fluencyDrillOpen ? 'fluency' : ''}:${customMaterialOpen ? 'material' : ''}:${mockOpen ? 'mock' : ''}`
  const previousNavigationKey = useRef(navigationKey)

  useEffect(() => {
    // Ask once, quietly: the browser may then keep this site's data when space runs low.
    void requestPersistentStorage()
  }, [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => { void handleStorageEvent(event) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (previousNavigationKey.current === navigationKey) return
    previousNavigationKey.current = navigationKey
    if (import.meta.env.MODE !== 'test') window.scrollTo?.({ top: 0, behavior: 'auto' })
    mainRef.current?.scrollTo?.({ top: 0, behavior: 'auto' })
    mainRef.current?.focus({ preventScroll: true })
    document.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView?.({
      block: 'nearest',
      inline: 'nearest'
    })
  }, [navigationKey])

  const navigate = (nextPage: Page) => {
    if (!confirmLeave()) return
    setActiveLessonId(null)
    setQuickPracticeLessonId(null)
    setQuickPracticeDone(false)
    setSrsReviewOpen(false)
    setFluencyDrillOpen(false)
    setCustomMaterialOpen(false)
    setMockOpen(false)
    if (nextPage === 'today' && page === 'today') setTodayResetKey((key) => key + 1)
    setPage(nextPage)
  }

  const startFullLesson = (lessonId: string, entry?: LessonEntry) => {
    setLessonEntry(entry)
    setQuickPracticeLessonId(null)
    setQuickPracticeDone(false)
    setSrsReviewOpen(false)
    setFluencyDrillOpen(false)
    setCustomMaterialOpen(false)
    setMockOpen(false)
    setActiveLessonId(lessonId)
  }

  const startQuickPractice = (lessonId: string) => {
    setActiveLessonId(null)
    setSrsReviewOpen(false)
    setFluencyDrillOpen(false)
    setCustomMaterialOpen(false)
    setMockOpen(false)
    setQuickPracticeDone(false)
    setQuickPracticeLessonId(lessonId)
  }

  const startSrsReview = () => {
    setActiveLessonId(null)
    setQuickPracticeLessonId(null)
    setQuickPracticeDone(false)
    setFluencyDrillOpen(false)
    setCustomMaterialOpen(false)
    setMockOpen(false)
    setSrsReviewOpen(true)
  }

  const startFluencyDrill = (lessonId?: string) => {
    setActiveLessonId(null)
    setQuickPracticeLessonId(null)
    setQuickPracticeDone(false)
    setSrsReviewOpen(false)
    setCustomMaterialOpen(false)
    setMockOpen(false)
    setFluencyLessonId(lessonId)
    setFluencyDrillOpen(true)
  }

  const startCustomMaterial = () => {
    setActiveLessonId(null)
    setQuickPracticeLessonId(null)
    setQuickPracticeDone(false)
    setSrsReviewOpen(false)
    setFluencyDrillOpen(false)
    setMockOpen(false)
    setCustomMaterialOpen(true)
  }

  const startMock = () => {
    setActiveLessonId(null)
    setQuickPracticeLessonId(null)
    setQuickPracticeDone(false)
    setSrsReviewOpen(false)
    setFluencyDrillOpen(false)
    setCustomMaterialOpen(false)
    setMockOpen(true)
  }

  const inFocusedFlow = Boolean(activeLesson || (quickLesson && quickLoop) || srsReviewOpen || fluencyDrillOpen || customMaterialOpen || mockOpen)
  useStudyTimer(inFocusedFlow)

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:m-3 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-zinc-950">
        Bỏ qua điều hướng
      </a>
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:py-3">
          <button type="button" onClick={() => navigate('today')} className="flex w-fit items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 font-black">E</span>
            <span className="text-left">
              <span className="block font-bold">English Companion</span>
              <span className="block text-xs text-zinc-400">Luyện phản xạ thực tế · Lưu cục bộ</span>
            </span>
          </button>
          <nav aria-label="Điều hướng chính" className="no-scrollbar grid w-full grid-cols-4 gap-1 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/70 p-1 sm:flex sm:w-auto">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isCurrent = !inFocusedFlow && page === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => navigate(id)}
                  className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold sm:shrink-0 sm:gap-2 sm:px-3 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400 ${isCurrent ? 'bg-purple-700 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">{label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main id="main-content" ref={mainRef} tabIndex={-1} className={`mx-auto w-full max-w-6xl flex-1 px-4 focus:outline-none ${inFocusedFlow ? 'py-4 sm:py-6' : 'py-6 sm:py-8'}`}>
        <PersistenceBanner status={persistence.status} onOpenSettings={() => navigate('settings')} />
        {page !== 'settings' && <ExportReminder onOpenSettings={() => navigate('settings')} />}
        {contentErrors.length > 0 && (
          <div role="alert" className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            Có {contentErrors.length} content file không hợp lệ. Catalog vẫn mở các lesson an toàn.
          </div>
        )}
        <ErrorBoundary onReset={() => { setActiveLessonId(null); setPage('today') }}>
          <Suspense fallback={<p role="status" className="text-zinc-400">Đang tải…</p>}>
            {activeLesson ? (
              <LessonFlow lesson={activeLesson} entry={lessonEntry} onBack={() => { if (confirmLeave()) setActiveLessonId(null) }} />
            ) : srsReviewOpen ? (
              <SrsReviewSession onBack={() => setSrsReviewOpen(false)} />
            ) : fluencyDrillOpen ? (
              <FluencyDrillSession initialLessonId={fluencyLessonId} onBack={() => setFluencyDrillOpen(false)} />
            ) : mockOpen ? (
              <InterviewMockSession onBack={() => setMockOpen(false)} />
            ) : customMaterialOpen ? (
              <CustomMaterialSession onBack={() => setCustomMaterialOpen(false)} />
            ) : quickLesson && quickLoop ? (
              <article className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setQuickPracticeLessonId(null)
                    setQuickPracticeDone(false)
                  }}
                  className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />Quay lại Today
                </button>
                <header className="border-b border-zinc-800 pb-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">3–5 phút · Vào nói ngay</p>
                  <h1 className="mt-1 text-2xl font-black sm:text-3xl">Phiên nhanh 3–5 phút: {quickLesson.title}</h1>
                  <p className="mt-1 text-sm text-zinc-300">Luyện trực tiếp cụm câu chức năng mà không qua các bước thủ tục dài.</p>
                </header>
                {quickPracticeDone ? (
                  <section role="status" className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6 text-center">
                    <CheckCircle2 aria-hidden="true" className="mx-auto h-9 w-9 text-green-400" />
                    <h2 className="mt-3 text-xl font-black">Đã hoàn thành phiên nhanh 3–5 phút</h2>
                    <p className="mt-2 text-sm text-zinc-300">Bạn có thể vào tình huống đầy đủ để luyện phản xạ tự lập hoặc quay về Today.</p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => startFullLesson(quickLesson.lessonId)}
                        className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 font-bold text-zinc-950 hover:bg-cyan-300"
                      >
                        Vào tình huống đầy đủ <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickPracticeLessonId(null)
                          setQuickPracticeDone(false)
                        }}
                        className="rounded-xl border border-zinc-700 px-4 py-2.5 font-semibold text-zinc-200 hover:bg-zinc-800"
                      >
                        Quay lại Today
                      </button>
                    </div>
                  </section>
                ) : (
                  <GuidedShadowing
                    lessonId={quickLesson.lessonId}
                    chunks={quickLoop.chunks}
                    steps={quickLoop.shadowingSteps}
                    onComplete={() => {
                      recordDailyStudyActivity()
                      setQuickPracticeDone(true)
                    }}
                  />
                )}
              </article>
            ) : page === 'today' ? (
              <TodayPage
                closePanelsSignal={todayResetKey}
                onStartLesson={startFullLesson}
                onStartQuickPractice={startQuickPractice}
                onStartSrsReview={startSrsReview}
                onStartFluencyDrill={startFluencyDrill}
                onStartCustomMaterial={startCustomMaterial}
                onStartInterviewMock={startMock}
                onOpenSettings={() => navigate('settings')}
              />
            ) : page === 'catalog' ? (
              <CatalogPage onStartLesson={startFullLesson} />
            ) : page === 'progress' ? (
              <ProgressPage />
            ) : (
              <Settings />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="border-t border-zinc-900 px-4 py-6 text-center text-xs text-zinc-400">
        Dữ liệu học tập được giữ local. Audio và nội dung trả lời không được persist hoặc upload.
      </footer>
    </div>
  )
}
