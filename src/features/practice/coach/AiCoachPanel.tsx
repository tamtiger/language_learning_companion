import { useState } from 'react'
import { Bookmark, BookmarkCheck, Sparkles } from 'lucide-react'
import { type AiCoachFeedback, type AiCoachRequest } from '../../../domain/learning/aiCoachFeedback'
import { requestAiCoachFeedback } from '../../../infrastructure/ai/aiCoach'
import { loadAiCoachConfig, loadByokApiKey } from '../../../infrastructure/ai/aiCoachConfig'
import { useAppStore } from '../../../shared/hooks/useAppStore'

export function AiCoachPanel({
  learnerText,
  mode,
  scenario,
  prompt,
  modelResponse,
  requiredElements
}: AiCoachRequest) {
  const saveCoachSrsCard = useAppStore((state) => state.saveCoachSrsCard)
  const [feedback, setFeedback] = useState<AiCoachFeedback | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [savedCardId, setSavedCardId] = useState<string | null>(null)

  const config = loadAiCoachConfig()
  const aiEnabled = config.enabled && config.mode !== 'off'

  const runAnalysis = async (forceOffline: boolean) => {
    setLoading(true)
    setNotice(null)
    setSavedCardId(null)
    const activeConfig = forceOffline ? { ...config, enabled: false, mode: 'off' as const } : config
    const apiKey = forceOffline ? '' : loadByokApiKey()
    const result = await requestAiCoachFeedback(
      activeConfig,
      apiKey,
      { learnerText, mode, scenario, prompt, modelResponse, requiredElements }
    )
    setFeedback(result.feedback)
    setNotice(result.notice)
    setLoading(false)
  }

  return (
    <section aria-label="Phản hồi AI Coach và nhận xét cục bộ" className="space-y-3 rounded-xl border border-purple-500/35 bg-zinc-900/70 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            {aiEnabled
              ? `AI Coach (${config.mode === 'local-llm' ? 'Local LLM' : 'BYOK HTTPS'})`
              : 'Nhận xét cục bộ (100% Offline)'}
          </p>
          <h3 className="mt-1 text-base font-black text-white">Sửa câu 3 ý & bản viết lại từ ý của bạn</h3>
          {!aiEnabled && (
            <p className="mt-1 text-xs text-zinc-400">
              AI Coach đang tắt (không gửi dữ liệu ra ngoài). Bạn có thể bật Local LLM / BYOK trong Cài đặt.
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {aiEnabled ? (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAnalysis(false)}
                className="rounded-lg bg-purple-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-600 disabled:opacity-50"
              >
                {loading ? 'Đang phân tích…' : 'Nhận phản hồi AI Coach (3 ý + Viết lại)'}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAnalysis(true)}
                className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
              >
                Chỉ dùng offline
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={() => void runAnalysis(true)}
              className="rounded-lg bg-purple-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-600 disabled:opacity-50"
            >
              Nhận xét nhanh cục bộ (Offline)
            </button>
          )}
        </div>
      </div>

      {notice && (
        <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-xs text-amber-200">{notice}</p>
      )}

      {feedback && (
        <div className="space-y-3 border-t border-zinc-800 pt-3">
          <ol className="space-y-2 text-sm text-zinc-200">
            <li className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <strong className="text-cyan-300">1. Đạt ý chưa:</strong> {feedback.goalAssessment}
            </li>
            <li className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <strong className="text-cyan-300">2. Diễn đạt tự nhiên hơn:</strong> {feedback.naturalExpression}
            </li>
            <li className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <div className="min-w-0 flex-1">
                <strong className="text-cyan-300">3. Lỗi lặp cần nhớ:</strong>{' '}
                <span className="font-semibold text-white">{feedback.recurringErrorCard.front}</span>
                <p className="mt-1 text-xs text-zinc-300">{feedback.recurringErrorCard.back}</p>
              </div>
              <button
                type="button"
                aria-pressed={Boolean(savedCardId)}
                onClick={() => {
                  const id = saveCoachSrsCard(feedback.recurringErrorCard.front, feedback.recurringErrorCard.back)
                  setSavedCardId(id)
                }}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${savedCardId
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-cyan-400/60 text-cyan-200 hover:bg-cyan-400/10'}`}
              >
                {savedCardId ? <BookmarkCheck aria-hidden="true" className="h-3.5 w-3.5" /> : <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />}
                {savedCardId ? 'Đã lưu vào SRS' : '+ Lưu lỗi vào SRS'}
              </button>
            </li>
          </ol>

          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Bản viết/nói lại từ ý của bạn (Personalized Rewrite)
            </p>
            <p className="mt-1.5 text-sm leading-6 text-white">{feedback.personalizedRewrite}</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 text-zinc-300">
                <tr>
                  <th scope="col" className="px-3 py-2 font-bold">Câu gốc</th>
                  <th scope="col" className="px-3 py-2 font-bold">Nâng cấp tự nhiên</th>
                  <th scope="col" className="px-3 py-2 font-bold">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 bg-zinc-900/40">
                {feedback.upgradeTable.map((row) => (
                  <tr key={`${row.original}-${row.upgraded}`}>
                    <td className="px-3 py-2 text-zinc-300">{row.original}</td>
                    <td className="px-3 py-2 font-semibold text-emerald-200">{row.upgraded}</td>
                    <td className="px-3 py-2 text-zinc-300">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
