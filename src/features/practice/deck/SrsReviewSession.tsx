import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CheckCircle2, Eye, Flame, Plus, RotateCcw, Volume2 } from 'lucide-react'
import {
  buildDueSrsQueue,
  buildSrsCardCatalog,
  type SrsCard,
  type SrsRating
} from '../../../domain/progress/srs'
import { useAppStore } from '../../../shared/hooks/useAppStore'
import { CustomDeckModal } from './CustomDeckModal'

export function SrsReviewSession({ onBack }: { onBack: () => void }) {
  const lessons = useAppStore((state) => state.lessons)
  const customDecks = useAppStore((state) => state.customDecks)
  const savedCardIds = useAppStore((state) => state.savedCardIds)
  const srsProgress = useAppStore((state) => state.srsProgress)
  const dailyStreak = useAppStore((state) => state.dailyStreak)
  const recordSrsReview = useAppStore((state) => state.recordSrsReview)
  const recordDailyStudyActivity = useAppStore((state) => state.recordDailyStudyActivity)

  const buildSnapshot = () => {
    const allCards = buildSrsCardCatalog(lessons, customDecks)
    return buildDueSrsQueue(allCards, savedCardIds, srsProgress, new Date(), 10)
  }

  const [sessionQueue, setSessionQueue] = useState<{
    cards: SrsCard[]
    usingSuggestedFallback: boolean
  }>(() => {
    const q = buildSnapshot()
    return { cards: q.dueCards, usingSuggestedFallback: q.usingSuggestedFallback }
  })
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [recallDraft, setRecallDraft] = useState('')
  const [completedCount, setCompletedCount] = useState(0)
  const [showDeckModal, setShowDeckModal] = useState(false)
  const activeUtterance = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => () => {
    if (activeUtterance.current && 'speechSynthesis' in window) {
      activeUtterance.current = null
      window.speechSynthesis.cancel()
    }
  }, [])

  const speakCard = (text: string) => {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return
    if (activeUtterance.current) window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    activeUtterance.current = utterance
    const release = () => { if (activeUtterance.current === utterance) activeUtterance.current = null }
    utterance.onend = release
    utterance.onerror = release
    window.speechSynthesis.speak(utterance)
  }

  const restartQueue = () => {
    const q = buildSnapshot()
    setSessionQueue({ cards: q.dueCards, usingSuggestedFallback: q.usingSuggestedFallback })
    setIndex(0)
    setRevealed(false)
    setRecallDraft('')
  }

  const rateCurrent = (rating: SrsRating) => {
    const card = sessionQueue.cards[index]
    if (!card) return
    const now = new Date()
    recordSrsReview(card.id, rating, now)
    setCompletedCount((n) => n + 1)
    if (index + 1 >= sessionQueue.cards.length) {
      recordDailyStudyActivity(now)
    }
    setIndex((current) => current + 1)
    setRevealed(false)
    setRecallDraft('')
  }

  const currentCard = sessionQueue.cards[index]
  const finished = sessionQueue.cards.length > 0 && index >= sessionQueue.cards.length

  return (
    <article className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />Quay lại Today
        </button>
        <button
          type="button"
          onClick={() => setShowDeckModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/10"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />+ Tạo bộ thẻ
        </button>
      </div>

      <header className="border-b border-zinc-800 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Active recall · Nhớ lâu theo lịch quên</p>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">Ôn nhanh 3 phút</h1>
        <p className="mt-1 text-sm text-zinc-400">
          {sessionQueue.usingSuggestedFallback
            ? 'Bạn chưa lưu thẻ riêng, đang ôn 5 cụm câu gợi ý. Bấm + Ôn tập trong bài học hoặc tạo bộ thẻ để cá nhân hóa.'
            : `Đang ôn ${sessionQueue.cards.length} thẻ đến hạn từ kho cá nhân và bài học.`}
        </p>
      </header>

      {showDeckModal && (
        <CustomDeckModal
          onClose={() => setShowDeckModal(false)}
          onCreated={() => restartQueue()}
        />
      )}

      {sessionQueue.cards.length === 0 ? (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-center">
          <p className="font-bold text-zinc-100">Chưa có thẻ nào đến hạn ôn ngay lúc này.</p>
          <p className="mt-1 text-sm text-zinc-400">Hãy bấm + Ôn tập khi học bài hoặc tự tạo bộ thẻ từ danh sách của bạn.</p>
        </section>
      ) : finished ? (
        <section role="status" className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6 text-center">
          <CheckCircle2 aria-hidden="true" className="mx-auto h-10 w-10 text-green-400" />
          <h2 className="mt-3 text-2xl font-black">Đã hoàn thành phiên ôn 3 phút</h2>
          <p className="mt-2 text-sm text-zinc-200">
            Bạn vừa ôn xong {completedCount} thẻ. Chuỗi ngày học hiện tại: <strong className="inline-flex items-center gap-1 text-amber-300"><Flame aria-hidden="true" className="h-4 w-4" />{dailyStreak.currentDays} ngày</strong>.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={restartQueue} className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-bold text-zinc-100 hover:bg-zinc-800">
              <RotateCcw aria-hidden="true" className="h-4 w-4" />Kiểm tra lại hàng đợi
            </button>
            <button type="button" onClick={onBack} className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300">
              Quay lại Today
            </button>
          </div>
        </section>
      ) : currentCard ? (
        <section className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-zinc-400">
            <span className="rounded-md bg-zinc-800 px-2.5 py-1 text-purple-200">
              {currentCard.hint ?? currentCard.kind}
            </span>
            <span className="tabular-nums">Thẻ {index + 1}/{sessionQueue.cards.length}</span>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Gợi ý tiếng Việt / Tình huống</p>
            <p className="mt-2 text-lg font-bold text-white">{currentCard.back}</p>
            <button
              type="button"
              onClick={() => speakCard(currentCard.example ?? currentCard.front)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
            >
              <Volume2 aria-hidden="true" className="h-4 w-4 text-purple-300" />Nghe phát âm mẫu
            </button>
          </div>

          <label className="block text-sm font-semibold text-zinc-200">
            Nhớ lại bằng tiếng Anh (tùy chọn, không lưu ổ cứng)
            <input
              type="text"
              value={recallDraft}
              onChange={(event) => setRecallDraft(event.target.value)}
              placeholder="Thử nói to hoặc gõ lại cụm tiếng Anh..."
              className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm font-normal text-zinc-100"
            />
          </label>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-bold text-white hover:bg-purple-600"
            >
              <Eye aria-hidden="true" className="h-4 w-4" />Hiện đáp án
            </button>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Cụm / Từ tiếng Anh</p>
                <p className="mt-1.5 text-xl font-black text-white">{currentCard.front}</p>
                {currentCard.example && currentCard.example !== currentCard.front && (
                  <p className="mt-2 text-sm text-zinc-300"><strong>Ví dụ:</strong> {currentCard.example}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => rateCurrent('forgot')} className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-3 text-xs font-bold text-amber-100 hover:bg-amber-500/25 sm:text-sm">
                  Quên (10 phút)
                </button>
                <button type="button" onClick={() => rateCurrent('hard')} className="rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-3 text-xs font-bold text-zinc-100 hover:bg-zinc-700 sm:text-sm">
                  Khó (1 ngày)
                </button>
                <button type="button" onClick={() => rateCurrent('good')} className="rounded-xl bg-green-500 px-3 py-3 text-xs font-black text-zinc-950 hover:bg-green-400 sm:text-sm">
                  Nhớ tốt
                </button>
              </div>
            </div>
          )}
        </section>
      ) : null}
    </article>
  )
}
