import { useEffect, useRef, useState } from 'react'
import { Mic, Radio, Square } from 'lucide-react'
import { compareShadowingTranscript, type ShadowingComparisonResult } from '../../../domain/learning/shadowingScoring'
import { startLocalAudioRecording, type LocalAudioSession } from '../../lesson-player/mediaRecorder'
import {
  isSpeechRecognitionSupported,
  startLiveSpeechRecognition,
  type SpeechRecognitionHandle
} from '../coach/speechRecognition'

export function ShadowingSpeechPanel({
  expectedText,
  locale,
  speechCheckOpen,
  isRecordingTake,
  onToggleRecordingState
}: {
  expectedText: string
  locale: string
  speechCheckOpen: boolean
  isRecordingTake: boolean
  onToggleRecordingState: (recording: boolean) => void
}) {
  const [spokenInput, setSpokenInput] = useState('')
  const [speechResult, setSpeechResult] = useState<ShadowingComparisonResult | null>(null)
  const [isListeningStt, setIsListeningStt] = useState(false)
  const [sttError, setSttError] = useState<string | null>(null)
  const sttHandleRef = useRef<SpeechRecognitionHandle | null>(null)
  const [recordedTakeUrl, setRecordedTakeUrl] = useState<string | null>(null)
  const [recordingError, setRecordingError] = useState<string | null>(null)
  const recordingSessionRef = useRef<LocalAudioSession | null>(null)

  const sttSupported = isSpeechRecognitionSupported()

  useEffect(() => {
    return () => {
      sttHandleRef.current?.stop()
      sttHandleRef.current = null
      recordingSessionRef.current?.dispose()
      recordingSessionRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      if (recordedTakeUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(recordedTakeUrl)
      }
    }
  }, [recordedTakeUrl])

  useEffect(() => {
    if (!isRecordingTake && recordingSessionRef.current) {
      const session = recordingSessionRef.current
      recordingSessionRef.current = null
      void session.stop().then((url) => setRecordedTakeUrl(url)).catch((error: unknown) => {
        setRecordingError(error instanceof Error ? error.message : 'Không thể hoàn tất bản ghi âm.')
      })
    } else if (isRecordingTake && !recordingSessionRef.current) {
      setRecordingError(null)
      void startLocalAudioRecording().then((session) => {
        recordingSessionRef.current = session
      }).catch((error: unknown) => {
        onToggleRecordingState(false)
        setRecordingError(error instanceof Error ? error.message : 'Không thể truy cập microphone để ghi âm.')
      })
    }
  }, [isRecordingTake, onToggleRecordingState])

  return (
    <>
      {(recordingError || recordedTakeUrl) && (
        <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
          {recordingError && <p role="alert" className="text-xs text-amber-200">{recordingError}</p>}
          {recordedTakeUrl && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-zinc-300">Bản ghi của bạn:</span>
              <audio
                controls
                src={recordedTakeUrl}
                aria-label="Bản ghi giọng nói của bạn"
                className="h-8 max-w-full flex-1"
              />
            </div>
          )}
        </div>
      )}

      {speechCheckOpen && (
        <section aria-label="Kiểm tra nói khớp từng từ" className="space-y-3 rounded-xl border border-emerald-500/30 bg-zinc-950/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-black text-white">Chấm khớp từng từ (Local STT)</h4>
            {sttSupported ? (
              <button
                type="button"
                onClick={() => {
                  if (isListeningStt) {
                    sttHandleRef.current?.stop()
                    sttHandleRef.current = null
                    setIsListeningStt(false)
                    return
                  }
                  setSttError(null)
                  setIsListeningStt(true)
                  sttHandleRef.current = startLiveSpeechRecognition({
                    lang: locale,
                    onTranscript: (transcript) => {
                      setSpokenInput(transcript)
                      setSpeechResult(compareShadowingTranscript(expectedText, transcript))
                    },
                    onError: (reason) => {
                      setSttError(`Không nhận diện được giọng nói (${reason}). Bạn có thể nhập tay bên dưới.`)
                      setIsListeningStt(false)
                    }
                  })
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${isListeningStt
                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
              >
                {isListeningStt ? <Square aria-hidden="true" className="h-3.5 w-3.5" /> : <Mic aria-hidden="true" className="h-3.5 w-3.5" />}
                {isListeningStt ? 'Dừng nhận diện' : 'Bắt đầu nói'}
              </button>
            ) : (
              <span className="text-xs text-zinc-400">Trình duyệt không hỗ trợ Web Speech API · dùng ô nhập dự phòng</span>
            )}
          </div>

          {sttError && <p role="alert" className="text-xs text-amber-200">{sttError}</p>}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="block flex-1 text-xs font-semibold text-zinc-300">
              Nhập hoặc chỉnh câu bạn vừa nói
              <input
                type="text"
                value={spokenInput}
                onChange={(event) => setSpokenInput(event.target.value)}
                placeholder="Gõ hoặc dùng mic để điền câu vừa nhại..."
                className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-white"
              />
            </label>
            <button
              type="button"
              disabled={!spokenInput.trim()}
              onClick={() => setSpeechResult(compareShadowingTranscript(expectedText, spokenInput))}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              Chấm khớp từng từ
            </button>
          </div>

          {speechResult && (
            <div role="status" className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
              <p className="text-xs font-bold text-emerald-300">
                Độ khớp: {speechResult.accuracy}% ({speechResult.matchedCount}/{speechResult.expectedCount} từ)
              </p>
              <div className="flex flex-wrap gap-1.5 text-sm">
                {speechResult.tokens.map((token, idx) => (
                  <span
                    key={`${idx}-${token.word}`}
                    className={
                      token.status === 'matched'
                        ? 'rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-200'
                        : token.status === 'missed'
                          ? 'rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200 underline decoration-dashed'
                          : 'rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-200 line-through'
                    }
                  >
                    {token.word}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </>
  )
}

export function ShadowingSpeechToolbarButtons({
  speechCheckOpen,
  onToggleSpeechCheck,
  isRecordingTake,
  onToggleRecording
}: {
  speechCheckOpen: boolean
  onToggleSpeechCheck: () => void
  isRecordingTake: boolean
  onToggleRecording: () => void
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={speechCheckOpen}
        onClick={onToggleSpeechCheck}
        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${speechCheckOpen
          ? 'border-emerald-400 bg-emerald-400/20 text-emerald-100'
          : 'border-zinc-700 text-zinc-200 hover:border-emerald-400/60 hover:text-emerald-200'}`}
      >
        <Mic aria-hidden="true" className="h-3.5 w-3.5" />
        Kiểm tra nói từng từ
      </button>

      <button
        type="button"
        aria-pressed={isRecordingTake}
        onClick={onToggleRecording}
        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${isRecordingTake
          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
          : 'border-zinc-700 text-zinc-200 hover:border-rose-400/60 hover:text-rose-200'}`}
      >
        {isRecordingTake ? <Square aria-hidden="true" className="h-3.5 w-3.5" /> : <Radio aria-hidden="true" className="h-3.5 w-3.5" />}
        {isRecordingTake ? 'Dừng ghi âm' : 'Ghi âm để nghe lại'}
      </button>
    </>
  )
}
