import { describe, expect, it } from 'vitest'
import type { CanonicalLesson } from '@/content/schema'
import {
  FLUENCY_ROUND_SECONDS,
  buildFluencyPrompts,
  buildHintedChunkView,
  buildMicroDictationItem,
  checkMicroDictationAnswer,
  summarizeFluencySession
} from '@/domain/learning/fluency'

const sampleLesson: CanonicalLesson = {
  sourceSchemaVersion: 'v3',
  contentRevision: 1,
  completionMode: 'capability-loop',
  lessonId: 'standup-b1',
  title: 'Daily Standup B1',
  summary: 'Cập nhật tiến độ, blocker và kế hoạch tiếp theo trong 45 giây.',
  cefrLevel: 'B1',
  durationMinutes: 12,
  learningObjectives: ['Nêu rõ việc đã xong và điểm nghẽn hiện tại'],
  capabilities: ['international-meetings'],
  workflowTags: ['p0-pilot'],
  sections: [
    { id: 'brief-1', type: 'brief', title: 'Bối cảnh', body: 'Standup đầu ngày.' },
    {
      id: 'lang-1',
      type: 'language-support',
      title: 'Cụm từ',
      vocabulary: [],
      expressions: []
    }
  ],
  performanceTask: {
    id: 'task-1',
    mode: 'spoken',
    title: 'Cập nhật standup',
    scenario: 'Bạn báo tiến độ PR đang chờ review.',
    baselinePrompt: 'Give a 45-second update.',
    performancePrompt: 'Deliver a clear 45-second standup update.',
    modelResponse: 'Yesterday I finished the API validation.',
    retryPrompt: 'Try again focusing on blocker clarity.',
    transferPrompt: 'Give an update for a QA hotfix.',
    reviewPrompt: 'Recap today goals.',
    independenceContract: {
      noVietnamese: true,
      noTranslation: true,
      noModelAnswer: true,
      maxHints: 1,
      preparationSeconds: 20
    },
    feedbackPriorities: ['clarity'],
    rubric: [
      { id: 'r1', label: 'Nêu tiến độ', description: 'Có nêu việc đã làm' },
      { id: 'r2', label: 'Nêu blocker', description: 'Có nêu vướng mắc' },
      { id: 'r3', label: 'Nêu bước tiếp', description: 'Có hành động tiếp theo' }
    ],
    outputContract: {
      timeLimitSeconds: 90,
      minSeconds: 30,
      requiredElements: ['progress', 'blocker', 'next']
    },
    learningLoop: {
      version: 'v1',
      perception: {
        pretest: Array.from({ length: 4 }, (_, i) => ({
          id: `pre-${i}`,
          audio: { kind: 'speech-synthesis' as const, text: 'Test', locale: 'en-US', voiceHints: ['English'] },
          question: 'Q?',
          options: ['a', 'b'],
          correctAnswer: 'a'
        })),
        training: Array.from({ length: 6 }, (_, i) => ({
          id: `trn-${i}`,
          audio: { kind: 'speech-synthesis' as const, text: 'Test', locale: 'en-US', voiceHints: ['English'] },
          question: 'Q?',
          options: ['a', 'b'],
          correctAnswer: 'a',
          feedback: 'ok'
        })),
        posttest: Array.from({ length: 4 }, (_, i) => ({
          id: `pst-${i}`,
          audio: { kind: 'speech-synthesis' as const, text: 'Test', locale: 'en-US', voiceHints: ['English'] },
          question: 'Q?',
          options: ['a', 'b'],
          correctAnswer: 'a'
        }))
      },
      pronunciationCues: [{
        id: 'cue-1',
        articulatoryCue: 'Stress',
        meaningRisk: 'None',
        triggerItemIds: ['pre-0']
      }],
      chunks: [
        {
          id: 'chunk-1',
          function: 'Nêu blocker',
          text: 'I am waiting for ___ to unblock the deployment.',
          meaning: 'Tôi đang chờ ... để mở khóa đợt deploy.',
          slots: ['review'],
          stressPattern: 'WAITing for ...',
          modelAudio: {
            kind: 'speech-synthesis',
            text: 'I am waiting for the security review to unblock the deployment.',
            locale: 'en-US',
            voiceHints: ['English']
          }
        },
        {
          id: 'chunk-2',
          function: 'Chốt bước tiếp',
          text: 'Next, I will ___ right after standup.',
          meaning: 'Tiếp theo tôi sẽ ... ngay sau standup.',
          slots: ['action'],
          modelAudio: {
            kind: 'speech-synthesis',
            text: 'Next, I will run the smoke tests right after standup.',
            locale: 'en-US',
            voiceHints: ['English']
          }
        },
        {
          id: 'chunk-3',
          function: 'Nêu việc đã xong',
          text: 'Yesterday I completed ___.',
          meaning: 'Hôm qua tôi đã hoàn thành ...',
          slots: ['task'],
          modelAudio: {
            kind: 'speech-synthesis',
            text: 'Yesterday I completed the database migration.',
            locale: 'en-US',
            voiceHints: ['English']
          }
        },
        {
          id: 'chunk-4',
          function: 'Đề xuất hỗ trợ',
          text: 'Could someone help with ___ today?',
          meaning: 'Có ai hỗ trợ ... hôm nay được không?',
          slots: ['topic'],
          modelAudio: {
            kind: 'speech-synthesis',
            text: 'Could someone help with the staging config today?',
            locale: 'en-US',
            voiceHints: ['English']
          }
        }
      ],
      shadowingSteps: ['listen', 'chunk-shadow', 'full-shadow', 'delayed-imitation', 'variation'],
      listenBackChecklist: ['Nghe rõ tiến độ', 'Nghe rõ hành động'],
      interactionTurns: [{
        id: 'turn-1',
        kind: 'follow-up',
        prompt: 'When will it ship?',
        expectedFunction: 'timeline'
      }]
    }
  },
  reviewPolicy: { intervalDays: [1, 3, 7] }
}

describe('fluency domain helpers', () => {
  it('defines the descending 60 -> 45 -> 30s fluency targets and summarizes completed rounds', () => {
    expect(FLUENCY_ROUND_SECONDS).toEqual([60, 45, 30])
    const summary = summarizeFluencySession([
      { roundIndex: 0, targetSeconds: 60, actualSeconds: 54, completedAt: '2026-11-28T09:00:00Z' },
      { roundIndex: 1, targetSeconds: 45, actualSeconds: 42, completedAt: '2026-11-28T09:01:00Z' },
      { roundIndex: 2, targetSeconds: 30, actualSeconds: 32, completedAt: '2026-11-28T09:02:00Z' }
    ])
    expect(summary.completedRounds).toBe(3)
    expect(summary.totalSeconds).toBe(128)
    expect(summary.roundDurations).toEqual([54, 42, 32])
    expect(summary.withinTargetCount).toBe(2)
  })

  it('fades scaffolds cleanly across easy, medium, and hard hint levels', () => {
    const chunk = {
      id: 'c1',
      function: 'Nêu blocker',
      text: 'I am waiting for ___ to unblock deployment.',
      meaning: 'Tôi đang chờ ... để mở khóa deployment.',
      slots: ['team'],
      stressPattern: 'WAITing ...'
    }

    const easy = buildHintedChunkView(chunk, { 'c1:team': 'QA' }, 'easy', true, true)
    expect(easy.displayText).toBe('I am waiting for QA to unblock deployment.')
    expect(easy.showTranscript).toBe(true)
    expect(easy.showStress).toBe(true)

    const medium = buildHintedChunkView(chunk, { 'c1:team': 'QA' }, 'medium', true, true)
    expect(medium.displayText).not.toContain('QA')
    expect(medium.displayText).toContain('___')
    expect(medium.showTranscript).toBe(false)

    const hard = buildHintedChunkView(chunk, { 'c1:team': 'QA' }, 'hard', true, true)
    expect(hard.displayText).toBeNull()
    expect(hard.showTranscript).toBe(false)
    expect(hard.showStress).toBe(false)
    expect(hard.cueLabel).toBe(chunk.meaning)
  })

  it('builds and validates micro-dictation items focused on function/linking words', () => {
    const item = buildMicroDictationItem(
      'md-1',
      'I am waiting for the security review.',
      'Chờ review bảo mật.',
      { kind: 'speech-synthesis', text: 'I am waiting for the security review.', locale: 'en-US', voiceHints: ['English'] }
    )
    expect(item.maskedText).toContain('[ ___ ]')
    expect(item.maskedText).not.toContain(item.expectedPhrase)
    expect(item.expectedPhrase.toLowerCase()).toMatch(/\b(for|the)\b/)

    expect(checkMicroDictationAnswer(`  ${item.expectedPhrase.toUpperCase()}! `, item.expectedPhrase).exact).toBe(true)
    expect(checkMicroDictationAnswer('wrong words', item.expectedPhrase).exact).toBe(false)
  })

  it('extracts fluency prompts prioritizing spoken lessons with learning loops', () => {
    const prompts = buildFluencyPrompts([sampleLesson])
    expect(prompts).toHaveLength(1)
    expect(prompts[0]?.lessonId).toBe('standup-b1')
    expect(prompts[0]?.keyChunks).toHaveLength(4)
    expect(prompts[0]?.cueVietnamese).toContain('Cập nhật tiến độ')
  })
})
