import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import type { LearningLoopV1 } from '../../content/schema'
import { ModelAudioPlayer } from './ModelAudioPlayer'

const STEP_LABEL: Record<LearningLoopV1['shadowingSteps'][number], string> = {
  listen: 'Nghe để hiểu ý',
  'chunk-shadow': 'Shadow từng chunk',
  'full-shadow': 'Shadow cả câu',
  'delayed-imitation': 'Đợi 3 giây rồi nói lại',
  variation: 'Thay dữ kiện và tự nói'
}

function buildVariationPreview(
  template: string,
  slots: string[],
  slotValues: Record<string, string>,
  chunkId: string
): string {
  let slotIdx = 0
  return template.replace(/___/gu, () => {
    const slot = slots[slotIdx]
    slotIdx += 1
    const filled = slot ? slotValues[`${chunkId}:${slot}`]?.trim() : ''
    return filled || '___'
  })
}

export function GuidedShadowing({ chunks, steps, onComplete }: {
  chunks: LearningLoopV1['chunks']
  steps: LearningLoopV1['shadowingSteps']
  onComplete: (stepIds: string[]) => void
}) {
  const [stepIndex, setStepIndex] = useState(0)
  const [chunkIndex, setChunkIndex] = useState(0)
  const [slotValues, setSlotValues] = useState<Record<string, string>>({})
  const step = steps[stepIndex]
  const safeChunkIndex = Math.min(chunkIndex, Math.max(0, chunks.length - 1))
  const chunk = chunks[safeChunkIndex]
  const last = stepIndex === steps.length - 1
  const transcriptVisible = step === 'chunk-shadow' || step === 'full-shadow'
  const chunkVisible = transcriptVisible || step === 'variation'
  const previewText = step === 'variation'
    ? buildVariationPreview(chunk.text, chunk.slots, slotValues, chunk.id)
    : chunk.text

  return (
    <section aria-labelledby="shadowing-title" className="space-y-4 rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Luyện theo cụm câu</p>
          <h3 id="shadowing-title" className="mt-1 text-xl font-black">{STEP_LABEL[step]}</h3>
        </div>
        <p aria-live="polite" className="flex flex-wrap gap-2 text-xs font-semibold text-zinc-300">
          <span className="rounded-md bg-zinc-800 px-2 py-1">Chunk {safeChunkIndex + 1}/{chunks.length}</span>
          <span className="rounded-md bg-zinc-800 px-2 py-1">Bước {stepIndex + 1}/{steps.length}</span>
        </p>
      </div>

      {chunks.length > 1 && (
        <div role="group" aria-label="Chọn cụm câu cần luyện" className="flex flex-wrap gap-2">
          {chunks.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Chọn chunk ${idx + 1}: ${item.function}`}
              aria-pressed={idx === safeChunkIndex}
              onClick={() => setChunkIndex(idx)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${idx === safeChunkIndex ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100' : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
            >
              {idx + 1}. {item.function}
            </button>
          ))}
        </div>
      )}

      <ModelAudioPlayer source={chunk.modelAudio} transcriptVisible={transcriptVisible} />
      {chunkVisible && <p className="leading-7"><strong>{chunk.function}:</strong> {previewText}</p>}
      {chunkVisible && chunk.stressPattern && <p className="text-sm text-purple-200">Stress: {chunk.stressPattern}</p>}
      {step === 'delayed-imitation' && <p className="text-sm text-zinc-300">Phát mẫu, chờ ba giây, sau đó nói mà không nhìn transcript.</p>}
      {step === 'variation' && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
          <p className="text-sm text-zinc-300">Điền dữ kiện thực tế của bạn vào các slot ({chunk.slots.join(', ')}) rồi tự nói to câu hoàn chỉnh:</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {chunk.slots.map((slot) => (
              <label key={slot} className="block text-xs font-semibold text-zinc-300">
                Thay {slot}
                <input
                  type="text"
                  aria-label={`Slot ${slot}`}
                  value={slotValues[`${chunk.id}:${slot}`] ?? ''}
                  onChange={(event) => setSlotValues((current) => ({
                    ...current,
                    [`${chunk.id}:${slot}`]: event.target.value
                  }))}
                  placeholder={`Ví dụ cho ${slot}...`}
                  className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-zinc-100"
                />
              </label>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={stepIndex === 0} onClick={() => setStepIndex(stepIndex - 1)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 font-bold disabled:opacity-30" aria-label="Quay lại bước trước">
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />Quay lại
        </button>
        <button type="button" onClick={() => last ? onComplete([...steps]) : setStepIndex(stepIndex + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-bold text-zinc-950">
          {last ? <Check aria-hidden="true" className="h-4 w-4" /> : null}
          {last ? 'Hoàn thành Sentence chunks' : 'Hoàn thành bước này'}
          {!last ? <ChevronRight aria-hidden="true" className="h-4 w-4" /> : null}
        </button>
      </div>
    </section>
  )
}
