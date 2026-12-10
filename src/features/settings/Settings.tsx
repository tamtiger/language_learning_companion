import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Bot, CheckCircle2, Download, Globe2, HardDrive, ShieldAlert, Trash2, Upload } from 'lucide-react'
import {
  LANGUAGE_PROFILES,
  getLanguageProfile,
  type LanguageCode,
  type NativeLanguageCode
} from '../../domain/language/languageConfig'
import { createCapabilityBackup, parseCapabilityBackup, useAppStore } from '../../shared/hooks/useAppStore'
import type { ProgressEnvelope } from '../../infrastructure/storage/progressStorage'
import {
  getLastExportedAt,
  getPersistState,
  requestPersistentStorage,
  setLastExportedAt,
  type PersistState
} from '../../infrastructure/storage/storageHealth'
import {
  clearByokApiKey,
  loadAiCoachConfig,
  loadByokApiKey,
  saveAiCoachConfig,
  saveByokApiKey,
  validateAiCoachConfig,
  type AiCoachMode
} from '../../infrastructure/ai/aiCoachConfig'

export function Settings() {
  const [pending, setPending] = useState<{ envelope: ProgressEnvelope; fileName: string } | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [persistState, setPersistState] = useState<PersistState | null>(null)
  const [lastExportedAt, setLastExported] = useState(() => getLastExportedAt())
  const learnerPreferences = useAppStore((state) => state.learnerPreferences)
  const updateLearnerPreferences = useAppStore((state) => state.updateLearnerPreferences)

  const initialCoach = loadAiCoachConfig()
  const [coachMode, setCoachMode] = useState<AiCoachMode>(initialCoach.mode)
  const [coachEndpoint, setCoachEndpoint] = useState(initialCoach.endpoint)
  const [coachModel, setCoachModel] = useState(initialCoach.model)
  const [byokKey, setByokKey] = useState(() => loadByokApiKey())
  const [coachStatus, setCoachStatus] = useState<string | null>(null)
  const activeProfile = getLanguageProfile(learnerPreferences.targetLanguage, learnerPreferences.nativeLanguage)
  const readGeneration = useRef(0)
  const messageRef = useRef<HTMLDivElement>(null)
  const confirmImportRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (message) messageRef.current?.focus()
  }, [message])
  useEffect(() => {
    let active = true
    void getPersistState().then((state) => { if (active) setPersistState(state) })
    return () => { active = false }
  }, [])
  useLayoutEffect(() => {
    if (pending) confirmImportRef.current?.focus()
  }, [pending])

  const exportBackup = () => {
    const backup = createCapabilityBackup(useAppStore.getState())
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `language_companion_backup_${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    // Revoking immediately can cancel the download in some browsers.
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
    const exportedAt = new Date().toISOString()
    setLastExportedAt(exportedAt)
    setLastExported(exportedAt)
  }

  const readImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const generation = readGeneration.current + 1
    readGeneration.current = generation
    setPending(null)
    setIsReading(true)
    setMessage(`Đang đọc ${file.name}…`)
    const reader = new FileReader()
    reader.onload = () => {
      if (generation !== readGeneration.current) return
      setIsReading(false)
      const result = parseCapabilityBackup(reader.result)
      if (!result.success) {
        setPending(null)
        setMessage(`Backup không hợp lệ hoặc không thuộc version được hỗ trợ; dữ liệu hiện tại được giữ nguyên. ${result.error}`)
        return
      }
      const { exportedAt: _exportedAt, ...envelope } = result.data
      setPending({
        envelope,
        fileName: file.name
      })
      setMessage(null)
    }
    reader.onerror = () => {
      if (generation !== readGeneration.current) return
      setIsReading(false)
      setPending(null)
      setMessage(`Không thể đọc ${file.name}; dữ liệu hiện tại được giữ nguyên.`)
    }
    reader.readAsText(file)
  }

  const confirmImport = () => {
    if (!pending || isReading) return
    useAppStore.getState().restoreEnvelope(pending.envelope)
    setPending(null)
    setMessage(`Đã import backup v7 từ ${pending.fileName} sau khi validate và xác nhận.`)
  }

  const saveCoachSettings = () => {
    const nextConfig = {
      enabled: coachMode !== 'off',
      mode: coachMode,
      endpoint: coachEndpoint.trim(),
      model: coachModel.trim()
    }
    const validation = validateAiCoachConfig(nextConfig, byokKey)
    if (!validation.valid) {
      setCoachStatus(validation.error ?? 'Cấu hình AI Coach chưa hợp lệ.')
      return
    }
    saveAiCoachConfig(nextConfig)
    if (coachMode === 'byok') {
      saveByokApiKey(byokKey)
    } else {
      clearByokApiKey()
      setByokKey('')
    }
    setCoachStatus(
      coachMode === 'off'
        ? 'Đã tắt AI Coach — app chạy 100% offline, không phát sinh request mạng.'
        : coachMode === 'local-llm'
          ? 'Đã lưu cấu hình Local LLM (chỉ gửi khi bạn bấm yêu cầu nhận xét).'
          : 'Đã lưu cấu hình BYOK (API key chỉ lưu trong sessionStorage, không xuất ra backup JSON).'
    )
  }

  return (
    <section aria-labelledby="settings-title" className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 id="settings-title" className="text-3xl font-black">Cài đặt và dữ liệu local</h1>
        <p className="mt-2 text-zinc-400">Backup chỉ chứa progress metadata; không có audio, transcript, nội dung trả lời hoặc API key.</p>
      </div>
      {message && <div ref={messageRef} tabIndex={-1} role="status" className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 text-sm">{message}</div>}

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold"><HardDrive className="h-5 w-5 text-purple-400" />Bảo vệ dữ liệu</h2>
        <p className="mt-2 text-sm text-zinc-300">
          Tiến độ nằm trong trình duyệt này. Trình duyệt có thể dọn dữ liệu khi thiếu dung lượng (Safari còn xóa dữ liệu site không dùng sau 7 ngày), nên hãy xin lưu trữ bền vững và tải backup định kỳ.
        </p>
        <p className="mt-3 text-sm font-semibold">
          Lưu trữ bền vững: {persistState === null ? 'đang kiểm tra…' : persistState === 'persisted' ? 'đã được cấp' : persistState === 'denied' ? 'chưa được cấp' : 'trình duyệt không hỗ trợ'}
        </p>
        {persistState === 'unsupported' && <p className="mt-1 text-sm text-amber-200">Trình duyệt này không có cơ chế bảo vệ; backup là cách duy nhất để giữ tiến độ.</p>}
        {persistState === 'denied' && (
          <button type="button" onClick={() => { void requestPersistentStorage().then(setPersistState) }} className="mt-3 rounded-xl border border-purple-400 px-4 py-2 font-bold">
            Yêu cầu lưu trữ bền vững
          </button>
        )}
        <p className="mt-3 text-sm font-semibold">
          Lần xuất cuối: {lastExportedAt ? new Date(lastExportedAt).toLocaleString('vi-VN') : 'chưa từng'}
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold"><Download className="h-5 w-5 text-purple-400" />Backup version 7</h2>
        <p className="mt-2 text-sm text-zinc-400">Nhận backup v7 và tự migrate backup v3/v4/v5/v6; backup v1/v2 hoặc version tương lai bị từ chối.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={exportBackup} className="rounded-xl bg-purple-700 px-4 py-3 font-bold">Tải backup metadata</button>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 font-bold focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-purple-400">
            <Upload className="h-4 w-4" />Chọn file import
            <input type="file" accept="application/json,.json" className="sr-only" onChange={readImport} />
          </label>
        </div>
        {pending && (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <p className="text-sm">Đã validate backup v7 từ {pending.fileName}. Xác nhận mới thay thế progress hiện tại.</p>
            <div className="mt-3 flex gap-2">
              <button ref={confirmImportRef} type="button" disabled={isReading} onClick={confirmImport} className="rounded-lg bg-amber-400 px-4 py-2 font-bold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50">Xác nhận import</button>
              <button type="button" onClick={() => setPending(null)} className="rounded-lg border border-zinc-700 px-4 py-2">Hủy</button>
            </div>
          </div>
        )}
      </div>

      <section aria-labelledby="ai-coach-settings-title" className="space-y-4 rounded-2xl border border-cyan-500/30 bg-zinc-900/30 p-6">
        <div>
          <h2 id="ai-coach-settings-title" className="flex items-center gap-2 text-xl font-bold text-white">
            <Bot className="h-5 w-5 text-cyan-300" />
            AI Coach tùy chọn (Opt-in)
          </h2>
          <p className="mt-1 text-sm text-zinc-300">
            Mặc định tắt hoàn toàn. Nếu bật, AI Coach trả nhận xét 3 ý, bản viết lại từ ý của bạn và bảng từ nâng cấp.
          </p>
        </div>

        <label className="block text-sm font-semibold text-zinc-200">
          Chế độ AI Coach
          <select
            aria-label="Chế độ AI Coach"
            value={coachMode}
            onChange={(event) => {
              const nextMode = event.target.value as AiCoachMode
              setCoachMode(nextMode)
              setCoachStatus(null)
              if (nextMode === 'local-llm' && coachEndpoint.startsWith('https://api.openai.com')) {
                setCoachEndpoint('http://127.0.0.1:11434/v1/chat/completions')
                setCoachModel('llama3.2')
              } else if (nextMode === 'byok' && coachEndpoint.startsWith('http://127.0.0.1')) {
                setCoachEndpoint('https://api.openai.com/v1/chat/completions')
                setCoachModel('gpt-4o-mini')
              }
            }}
            className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm font-normal text-white"
          >
            <option value="off">Tắt — 100% Offline (không gửi dữ liệu)</option>
            <option value="local-llm">Local LLM (Ollama / endpoint cục bộ)</option>
            <option value="byok">BYOK API Key (HTTPS endpoint)</option>
          </select>
        </label>

        {coachMode !== 'off' && (
          <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
            <label className="block text-xs font-semibold text-zinc-300">
              Endpoint AI Coach
              <input
                type="url"
                value={coachEndpoint}
                onChange={(event) => setCoachEndpoint(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-white"
              />
            </label>
            <label className="block text-xs font-semibold text-zinc-300">
              Model AI Coach
              <input
                type="text"
                value={coachModel}
                onChange={(event) => setCoachModel(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-white"
              />
            </label>

            {coachMode === 'byok' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-300">
                  BYOK API key (chỉ lưu trong sessionStorage của phiên hiện tại)
                  <input
                    type="password"
                    value={byokKey}
                    onChange={(event) => setByokKey(event.target.value)}
                    placeholder="sk-..."
                    className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-white"
                  />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                  <span>API key không bao giờ lưu vào progress backup JSON.</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearByokApiKey()
                      setByokKey('')
                      setCoachStatus('Đã xóa BYOK API key khỏi phiên hiện tại.')
                    }}
                    className="rounded-lg border border-zinc-700 px-2.5 py-1 font-semibold text-zinc-200 hover:bg-zinc-800"
                  >
                    Xóa API key
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={saveCoachSettings}
            className="rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
          >
            Lưu cấu hình AI Coach
          </button>
          {coachStatus && <p className="text-xs font-semibold text-cyan-200">{coachStatus}</p>}
        </div>
      </section>

      <section aria-labelledby="multilang-settings-title" className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
        <div>
          <h2 id="multilang-settings-title" className="flex items-center gap-2 text-xl font-bold text-white">
            <Globe2 className="h-5 w-5 text-purple-300" />
            Ngôn ngữ học & Đa ngôn ngữ
          </h2>
          <p className="mt-1 text-sm text-zinc-300">
            Tách cấu hình ngôn ngữ mục tiêu, locale TTS/STT và bộ đếm đơn vị (từ vs ký tự) sẵn sàng cho đa ngôn ngữ.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-zinc-200">
            Ngôn ngữ đang học (targetLanguage)
            <select
              aria-label="Ngôn ngữ đang học"
              value={learnerPreferences.targetLanguage}
              onChange={(event) => updateLearnerPreferences({ targetLanguage: event.target.value as LanguageCode })}
              className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
            >
              {Object.values(LANGUAGE_PROFILES).map((profile) => (
                <option key={profile.targetLanguage} value={profile.targetLanguage}>
                  {profile.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold text-zinc-200">
            Ngôn ngữ hướng dẫn (nativeLanguage)
            <select
              aria-label="Ngôn ngữ hướng dẫn"
              value={learnerPreferences.nativeLanguage}
              onChange={(event) => updateLearnerPreferences({ nativeLanguage: event.target.value as NativeLanguageCode })}
              className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
            >
              <option value="vi">Tiếng Việt (vi)</option>
              <option value="en">English (en)</option>
            </select>
          </label>
        </div>

        <p className="text-xs text-zinc-400">
          Cấu hình đang chạy: TTS/STT locale <strong className="text-zinc-200">{activeProfile.ttsLocale}</strong> · Bộ đếm <strong className="text-zinc-200">{activeProfile.unitMode === 'character' ? 'ký tự (character)' : 'từ (word)'}</strong>. Nội dung học hiện ưu tiên tiếng Anh.
        </p>
      </section>

      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold text-red-300"><ShieldAlert className="h-5 w-5" />Danger zone</h2>
        <p className="mt-2 text-sm text-zinc-400">Reset xóa progress local và không thể hoàn tác nếu chưa export backup.</p>
        {confirmReset ? (
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => { useAppStore.getState().resetProgress(); setConfirmReset(false); setMessage('Đã reset progress local.') }} className="rounded-lg bg-red-700 px-4 py-2 font-bold text-white">Xác nhận xóa</button>
            <button type="button" onClick={() => setConfirmReset(false)} className="rounded-lg border border-zinc-700 px-4 py-2">Hủy</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 font-bold text-red-300"><Trash2 className="h-4 w-4" />Xóa progress</button>
        )}
      </div>
      <p className="flex items-center gap-2 text-xs text-zinc-400"><CheckCircle2 className="h-4 w-4 text-green-400" />Import invalid luôn fail-closed và giữ state hiện tại.</p>
    </section>
  )
}
