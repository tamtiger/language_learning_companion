import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Search } from 'lucide-react'
import type { CanonicalLesson } from '../../content/schema'
import type { LessonEntry } from '../../domain/progress/progress'
import { useAppStore } from '../../shared/hooks/useAppStore'
import { CapabilityTask } from '../practice/task/CapabilityTask'
import { PhraseLookupPanel } from '../practice/coach/PhraseLookupPanel'
import { SectionRenderer } from './SectionRenderer'

export function LessonFlow({ lesson, entry, onBack }: { lesson: CanonicalLesson; entry?: LessonEntry; onBack: () => void }) {
  const storedProgress = useAppStore((state) => state.lessonProgress[lesson.lessonId])
  const storedSection = storedProgress?.currentSectionId
  const setCurrentSection = useAppStore((state) => state.setCurrentSection)
  const markComplete = useAppStore((state) => state.markLessonComplete)
  const restartLesson = useAppStore((state) => state.restartLesson)
  const initialIndex = Math.max(0, lesson.sections.findIndex((section) => section.id === storedSection))
  const [sectionIndex, setSectionIndex] = useState(initialIndex)
  const [lookupOpen, setLookupOpen] = useState(false)
  const section = lesson.sections[sectionIndex]
  const requiredExerciseIds = lesson.sections.flatMap((item) => item.type === 'auto-check'
    ? item.exercises.map((exercise) => exercise.id)
    : [])
  const completedExerciseIds = storedProgress?.completedExerciseIds ?? []
  const allExercisesCorrect = requiredExerciseIds.length > 0
    && requiredExerciseIds.every((id) => completedExerciseIds.includes(id))
  const legacyComplete = storedProgress?.status === 'completed'

  const move = (index: number) => {
    const bounded = Math.max(0, Math.min(index, lesson.sections.length - 1))
    setSectionIndex(bounded); setCurrentSection(lesson.lessonId, lesson.sections[bounded].id)
  }
  const finishLegacy = () => {
    if (!allExercisesCorrect) return
    markComplete(lesson.lessonId, true)
    setCurrentSection(lesson.lessonId, null)
  }
  const restartLegacy = () => {
    restartLesson(lesson.lessonId)
    setSectionIndex(0)
    setCurrentSection(lesson.lessonId, lesson.sections[0]?.id ?? null)
  }

  return (
    <article className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />Quay lại
        </button>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
          <button
            type="button"
            aria-expanded={lookupOpen}
            onClick={() => setLookupOpen((open) => !open)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs font-bold normal-case tracking-normal text-zinc-200 hover:border-cyan-400 hover:text-cyan-200"
          >
            <Search aria-hidden="true" className="h-3.5 w-3.5" />
            Tra cứu 1–4 từ
          </button>
          <span>{lesson.cefrLevel}</span>
          <span>· {lesson.durationMinutes} phút{lesson.performanceTask ? ' mỗi phiên' : ''}</span>
        </div>
      </div>
      {lookupOpen && <PhraseLookupPanel onClose={() => setLookupOpen(false)} />}
      <header className="border-b border-zinc-800 pb-3">
        <h1 className="text-2xl font-black sm:text-3xl">{lesson.title}</h1>
        <p className="mt-1.5 text-sm text-zinc-400">{lesson.summary}</p>
      </header>
      {lesson.performanceTask ? (
        <CapabilityTask lesson={lesson} task={lesson.performanceTask} entry={entry} />
      ) : legacyComplete ? (
        <section role="status" className="rounded-2xl border border-green-500/30 bg-green-500/10 p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-green-400" />
          <h2 className="mt-3 text-2xl font-black">Bài pronunciation đã hoàn thành</h2>
          <p className="mt-2 text-zinc-400">Tất cả câu hỏi kiến thức đã được trả lời đúng trong phiên học này. Đây không phải đánh giá pronunciation performance.</p>
          <button type="button" onClick={restartLegacy} className="mt-5 rounded-xl border border-green-400/40 px-4 py-2 font-bold text-green-200">Học lại từ đầu</button>
        </section>
      ) : (
        <div className="space-y-5">
          <nav aria-label="Các phần của bài học" className="no-scrollbar flex gap-2 overflow-x-auto">
            {lesson.sections.map((item, index) => (
              <button key={item.id} type="button" aria-current={index === sectionIndex ? 'step' : undefined} onClick={() => move(index)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${index === sectionIndex ? 'bg-purple-700 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                {index + 1}. {item.title}
              </button>
            ))}
          </nav>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 sm:p-7">
            <SectionRenderer lessonId={lesson.lessonId} section={section} />
          </div>
          <p className="text-sm text-zinc-400">Đã đúng {completedExerciseIds.filter((id) => requiredExerciseIds.includes(id)).length}/{requiredExerciseIds.length} bài kiểm tra.</p>
          <div className="flex justify-between">
            <button type="button" disabled={sectionIndex === 0} onClick={() => move(sectionIndex - 1)} className="rounded-xl border border-zinc-700 px-4 py-2 font-bold disabled:opacity-30">Phần trước</button>
            {sectionIndex < lesson.sections.length - 1 ? (
              <button type="button" onClick={() => move(sectionIndex + 1)} className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 font-bold">
                Phần tiếp <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" disabled={!allExercisesCorrect} onClick={finishLegacy} className="rounded-xl bg-green-500 px-4 py-2 font-bold text-zinc-950 disabled:opacity-40">Hoàn thành bài</button>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
