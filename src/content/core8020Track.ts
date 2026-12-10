import { normalizeLesson, parseLesson } from './normalization'
import type { CanonicalLesson, CapabilityId, CefrLevel } from './schema'

interface CoreSpokenSpec {
  lessonId: string
  title: string
  summary: string
  cefrLevel: CefrLevel
  capabilityId: CapabilityId
  scenario: string
  prompt: string
  modelResponse: string
  sourceContent: string
  chunks: Array<{
    id: string
    function: string
    text: string
    meaning: string
    slots: string[]
    audioText: string
  }>
}

function buildCoreSpokenLesson(spec: CoreSpokenSpec): CanonicalLesson {
  const mkAudio = (text: string) => ({
    kind: 'speech-synthesis' as const,
    text,
    locale: 'en-US',
    voiceHints: ['English']
  })

  const pretest = Array.from({ length: 4 }, (_, i) => ({
    id: `${spec.lessonId}-pre-${i + 1}`,
    audio: mkAudio(spec.chunks[i]?.audioText ?? spec.modelResponse),
    question: `Nghe và chọn ý chính của câu ${i + 1}:`,
    options: [spec.chunks[i]?.function ?? 'Mở đầu', 'Từ chối thẳng thừng'],
    correctAnswer: spec.chunks[i]?.function ?? 'Mở đầu'
  }))

  const training = Array.from({ length: 6 }, (_, i) => ({
    id: `${spec.lessonId}-trn-${i + 1}`,
    audio: mkAudio(spec.chunks[i % spec.chunks.length]?.audioText ?? spec.modelResponse),
    question: 'Cụm nào phù hợp nhất trong tình huống giao tiếp này?',
    options: [spec.chunks[i % spec.chunks.length]?.function ?? 'Mở đầu', 'Không phản hồi'],
    correctAnswer: spec.chunks[i % spec.chunks.length]?.function ?? 'Mở đầu',
    feedback: 'Chuẩn ngữ cảnh giao tiếp tự nhiên 80/20.'
  }))

  const posttest = Array.from({ length: 4 }, (_, i) => ({
    id: `${spec.lessonId}-pst-${i + 1}`,
    audio: mkAudio(spec.chunks[i]?.audioText ?? spec.modelResponse),
    question: `Kiểm tra nhanh mục đích giao tiếp câu ${i + 1}:`,
    options: [spec.chunks[i]?.function ?? 'Mở đầu', 'Đổi chủ đề đột ngột'],
    correctAnswer: spec.chunks[i]?.function ?? 'Mở đầu'
  }))

  return normalizeLesson(parseLesson({
    schemaVersion: 'v3',
    lessonId: spec.lessonId,
    title: spec.title,
    summary: spec.summary,
    cefrLevel: spec.cefrLevel,
    targetLanguage: 'en',
    nativeLanguage: 'vi',
    track: 'core-80-20',
    durationMinutes: 10,
    learningObjectives: [spec.summary],
    capabilities: [spec.capabilityId],
    workflowTags: ['core-80-20'],
    sections: [
      {
        id: 'brief',
        type: 'brief',
        title: 'Mục tiêu thực tế 80/20',
        body: spec.summary
      },
      {
        id: 'source',
        type: 'source',
        title: 'Hội thoại mẫu thường gặp',
        format: 'dialogue',
        content: spec.sourceContent
      },
      {
        id: 'language',
        type: 'language-support',
        title: 'Từ vựng & Cụm câu tần suất cao',
        vocabulary: [
          {
            word: spec.chunks[0]?.slots[0] ?? 'schedule',
            ipa: '/ˈskedʒ.uːl/',
            definition: 'lịch trình hoặc sắp xếp thời gian',
            technicalMeaning: 'mốc trao đổi rõ ràng với người khác',
            collocations: ['check my schedule', 'on schedule'],
            example: spec.chunks[0]?.audioText ?? spec.modelResponse,
            commonMistake: 'Quên nối cụm hoặc dịch từng từ sang tiếng Việt.'
          }
        ],
        expressions: spec.chunks.slice(0, 3).map((chunk) => ({
          phrase: chunk.text,
          meaning: chunk.meaning,
          tone: 'neutral' as const,
          example: chunk.audioText,
          alternatives: []
        }))
      },
      {
        id: 'check',
        type: 'auto-check',
        title: 'Kiểm tra hiểu nhanh',
        exercises: [
          {
            id: `${spec.lessonId}-ex-1`,
            type: 'choice' as const,
            question: 'Mục tiêu chính của tình huống này là gì?',
            options: [spec.summary, 'Tránh trả lời câu hỏi'],
            correctAnswer: [spec.summary],
            explanation: 'Đi thẳng vào ý cốt lõi trong 20–30 giây.'
          }
        ]
      }
    ],
    performanceTask: {
      id: `${spec.lessonId}-task`,
      mode: 'spoken',
      title: spec.title,
      scenario: spec.scenario,
      baselinePrompt: spec.prompt,
      performancePrompt: spec.prompt,
      modelResponse: spec.modelResponse,
      retryPrompt: 'Diễn đạt lại trôi chảy hơn, giữ đúng 3 ý chính.',
      transferPrompt: 'Áp dụng với một đồng nghiệp hoặc khách hàng mới.',
      reviewPrompt: 'Ôn lại cách mở câu và chốt hành động tự nhiên.',
      independenceContract: {
        noVietnamese: true,
        noTranslation: true,
        noModelAnswer: true,
        maxHints: 1,
        preparationSeconds: 20
      },
      feedbackPriorities: ['clarity', 'natural-chunks'],
      rubric: [
        {
          id: 'r1', label: 'Mở đầu tự nhiên', description: 'Vào thẳng bối cảnh lịch sự', dimension: 'register',
          anchors: { met: 'Mở đầu bằng một câu chào hoặc giới thiệu lịch sự, đúng bối cảnh.', notMet: 'Vào thẳng ý chính, không chào hoặc giọng quá cộc.' }
        },
        {
          id: 'r2', label: 'Nêu rõ thông tin chính', description: 'Đủ ý không vòng vo', dimension: 'task',
          anchors: { met: 'Nói đủ thông tin chính trong một hoặc hai câu rõ ràng.', notMet: 'Thiếu thông tin chính hoặc nói vòng vo.' }
        },
        {
          id: 'r3', label: 'Chốt bước tiếp theo', description: 'Xác nhận thời gian hoặc câu hỏi rõ ràng', dimension: 'task',
          anchors: { met: 'Kết thúc bằng một câu hỏi hoặc xác nhận thời gian cụ thể.', notMet: 'Dừng lại mà không có bước tiếp theo.' }
        }
      ],
      outputContract: {
        timeLimitSeconds: 90,
        minSeconds: 30,
        requiredElements: ['context', 'main-point', 'next-step']
      },
      learningLoop: {
        version: 'v1',
        perception: { pretest, training, posttest },
        pronunciationCues: [{
          id: `${spec.lessonId}-cue-1`,
          articulatoryCue: 'Nhấn trọng âm vào động từ chính và danh từ mang thông tin mới.',
          meaningRisk: 'Nói đều đều khiến người nghe khó nắm điểm chốt.',
          triggerItemIds: [`${spec.lessonId}-pre-1`]
        }],
        chunks: spec.chunks.map((chunk) => ({
          id: chunk.id,
          function: chunk.function,
          text: chunk.text,
          meaning: chunk.meaning,
          slots: chunk.slots,
          modelAudio: mkAudio(chunk.audioText)
        })),
        shadowingSteps: ['listen', 'chunk-shadow', 'full-shadow', 'delayed-imitation', 'variation'],
        listenBackChecklist: ['Nghe rõ ý chính', 'Ngắt nghỉ tự nhiên theo cụm câu'],
        interactionTurns: [{
          id: `${spec.lessonId}-turn-1`,
          kind: 'follow-up',
          prompt: 'Sounds good — what time works best for you?',
          expectedFunction: 'confirm-detail'
        }]
      }
    },
    reviewPolicy: { intervalDays: [1, 3, 7] }
  }))
}

const coreExecutiveTradeoff = normalizeLesson(parseLesson({
  schemaVersion: 'v3',
  lessonId: 'core-8020-c1-executive-tradeoff',
  title: '80/20 C1: Tóm tắt đánh đổi và đề xuất cho lãnh đạo',
  summary: 'Viết bản đề xuất ngắn gọn 80/20: quyết định, hai đánh đổi chính và rủi ro cần chốt.',
  cefrLevel: 'C1',
  targetLanguage: 'en',
  nativeLanguage: 'vi',
  track: 'core-80-20',
  durationMinutes: 12,
  learningObjectives: ['Trình bày quyết định súc tích theo chuẩn điều hành C1'],
  capabilities: ['technical-explanation'],
  workflowTags: ['core-80-20'],
  sections: [
    {
      id: 'brief',
      type: 'brief',
      title: 'Khung viết ngắn cho cấp quản lý',
      body: 'Đưa kết luận lên đầu, nêu tối đa hai đánh đổi và đề xuất bước phê duyệt rõ ràng.'
    },
    {
      id: 'source',
      type: 'source',
      title: 'Ghi chú lựa chọn phương án',
      format: 'meeting-notes',
      content: 'Option A launches 3 weeks earlier with manual billing cleanup; Option B automates everything in 6 weeks.'
    },
    {
      id: 'check',
      type: 'auto-check',
      title: 'Kiểm tra tiêu chuẩn tóm tắt',
      exercises: [{
        id: 'core-c1-ex-1',
        type: 'choice',
        question: 'Điểm nào cần xuất hiện ở câu đầu tiên của executive memo?',
        options: ['Khuyến nghị chính và lý do ngắn gọn', 'Chi tiết lịch sử cũ dài 3 đoạn'],
        correctAnswer: ['Khuyến nghị chính và lý do ngắn gọn'],
        explanation: 'Người ra quyết định cần kết luận trước, chi tiết theo sau.'
      }]
    }
  ],
  performanceTask: {
    id: 'core-c1-task',
    mode: 'written',
    title: 'Viết executive trade-off memo',
    scenario: 'Tóm tắt khuyến nghị chọn Option A trong 60–90 từ.',
    baselinePrompt: 'Write a concise 60–90 word recommendation with trade-off and next step.',
    performancePrompt: 'Recommend Option A with one clear trade-off and mitigation in 60–90 words.',
    modelResponse: 'I recommend proceeding with Option A to capture the Q3 launch window. The primary trade-off is two weeks of manual billing reconciliation, which we will mitigate using a daily verification script. Please confirm by Thursday so we can freeze scope.',
    retryPrompt: 'Tighten wording so the recommendation sits in sentence one.',
    transferPrompt: 'Write a recommendation between vendor SaaS vs in-house setup.',
    reviewPrompt: 'Review concise executive framing.',
    independenceContract: {
      noVietnamese: true,
      noTranslation: true,
      noModelAnswer: true,
      maxHints: 1,
      preparationSeconds: 30
    },
    feedbackPriorities: ['executive-clarity'],
    rubric: [
      { id: 'r1', label: 'Kết luận ở câu đầu', description: 'Nêu rõ khuyến nghị ngay' },
      { id: 'r2', label: 'Chỉ rõ đánh đổi', description: 'Nêu chi phí/rủi ro đi kèm' },
      { id: 'r3', label: 'Có đề xuất phê duyệt', description: 'Mốc chốt hành động rõ ràng' }
    ],
    outputContract: {
      timeLimitSeconds: 240,
      minWords: 45,
      maxWords: 110,
      requiredElements: ['recommend', 'trade-off', 'confirm']
    }
  },
  reviewPolicy: { intervalDays: [2, 5, 10] }
}))

export const CORE_80_20_LESSONS: CanonicalLesson[] = [
  buildCoreSpokenLesson({
    lessonId: 'core-8020-a2-intro-smalltalk',
    title: '80/20 A2: Giới thiệu bản thân & bắt chuyện tự nhiên',
    summary: 'Mẫu câu 80/20 nền tảng để giới thiệu vai trò, hỏi thăm và xin nhắc lại lịch sự khi chưa nghe kịp.',
    cefrLevel: 'A2',
    capabilityId: 'workplace-communication',
    scenario: 'Bạn vừa tham gia nhóm dự án mới và làm quen ngắn với một đồng nghiệp nước ngoài.',
    prompt: 'Introduce your name, what you work on, and ask a friendly follow-up question in 30 seconds.',
    modelResponse: "Hi, I'm Minh. I handle customer onboarding here. How long have you been with the team?",
    sourceContent: "Alex: Hi, nice to meet you! I'm Alex from Product.\nMinh: Nice to meet you too, Alex. I'm Minh, and I work on backend operations.",
    chunks: [
      {
        id: 'a2-intro-1',
        function: 'Giới thiệu vai trò',
        text: "Hi, I'm ___, and I work on ___.",
        meaning: 'Chào bạn, mình là ..., phụ trách mảng ...',
        slots: ['name', 'area'],
        audioText: "Hi, I'm Minh, and I work on customer support."
      },
      {
        id: 'a2-intro-2',
        function: 'Xin nhắc lại nhẹ nhàng',
        text: 'Sorry, could you say ___ one more time?',
        meaning: 'Xin lỗi, bạn nhắc lại giúp mình phần ... thêm một lần được không?',
        slots: ['part'],
        audioText: 'Sorry, could you say your team name one more time?'
      },
      {
        id: 'a2-intro-3',
        function: 'Hỏi thăm kết nối',
        text: 'What are you working on ___?',
        meaning: 'Dạo này bạn đang làm mảng nào thế?',
        slots: ['time'],
        audioText: 'What are you working on this week?'
      },
      {
        id: 'a2-intro-4',
        function: 'Chốt lời chào thân thiện',
        text: "Let's stay in touch about ___.",
        meaning: 'Có gì tụi mình giữ liên lạc về việc ... nhé.',
        slots: ['topic'],
        audioText: "Let's stay in touch about the onboarding plan."
      }
    ]
  }),
  buildCoreSpokenLesson({
    lessonId: 'core-8020-a2-requests-scheduling',
    title: '80/20 A2: Hẹn lịch, dời hẹn & nhờ hỗ trợ hàng ngày',
    summary: 'Các cụm câu thiết yếu để hẹn giờ họp, đề nghị khung giờ khác và xác nhận lại gọn gàng.',
    cefrLevel: 'A2',
    capabilityId: 'international-meetings',
    scenario: 'Bạn cần dời buổi trao đổi 15 phút sang buổi chiều vì trùng lịch họp gấp.',
    prompt: 'Politely ask to reschedule today’s 10 AM chat to another slot and confirm the new time.',
    modelResponse: 'Could we move our 10 AM chat to 3 PM today? I’ll send an updated invite once you confirm.',
    sourceContent: 'A: Are you free at 10 AM?\nB: Could we push it to 3 PM instead? Something urgent came up.',
    chunks: [
      {
        id: 'a2-sched-1',
        function: 'Hỏi khung giờ rảnh',
        text: 'Are you free around ___ to go over ___?',
        meaning: 'Bạn có rảnh tầm ... để trao đổi về ... không?',
        slots: ['time', 'topic'],
        audioText: 'Are you free around three PM to go over the agenda?'
      },
      {
        id: 'a2-sched-2',
        function: 'Xin dời lịch khéo',
        text: 'Could we move ___ to ___ instead?',
        meaning: 'Mình đổi ... sang lúc ... được không?',
        slots: ['event', 'new-time'],
        audioText: 'Could we move our quick call to tomorrow morning instead?'
      },
      {
        id: 'a2-sched-3',
        function: 'Nhờ kiểm tra giúp',
        text: 'Could you please help me check ___ before ___?',
        meaning: 'Bạn xem giúp mình ... trước ... được không?',
        slots: ['item', 'deadline'],
        audioText: 'Could you please help me check the invoice before noon?'
      },
      {
        id: 'a2-sched-4',
        function: 'Xác nhận lịch',
        text: "Perfect, I'll send ___ right away.",
        meaning: 'Tuyệt vời, mình sẽ gửi ... ngay bây giờ.',
        slots: ['invite'],
        audioText: "Perfect, I'll send the calendar invite right away."
      }
    ]
  }),
  buildCoreSpokenLesson({
    lessonId: 'core-8020-b1-status-and-help',
    title: '80/20 B1: Báo cáo tiến độ & nhờ gỡ vướng công việc chung',
    summary: 'Mẫu câu 80/20 dùng cho mọi ngành: việc đã hoàn thành, điều đang kẹt và đề nghị cụ thể.',
    cefrLevel: 'B1',
    capabilityId: 'workplace-communication',
    scenario: 'Trong buổi check-in giữa tuần, bạn báo tiến độ hoàn thành phần nháp nhưng đang chờ duyệt số liệu.',
    prompt: 'Give a crisp 40-second update covering finished work, what you are waiting on, and next action.',
    modelResponse: 'I wrapped up the draft report this morning. Right now I’m waiting on finance metrics, and once received I’ll finalize slides.',
    sourceContent: 'Status update: draft is ready; blocked on Q2 cost sheet from Finance.',
    chunks: [
      {
        id: 'b1-core-1',
        function: 'Chốt việc đã làm xong',
        text: 'I wrapped up ___ earlier today.',
        meaning: 'Mình đã làm xong gọn phần ... sáng nay.',
        slots: ['deliverable'],
        audioText: 'I wrapped up the client proposal earlier today.'
      },
      {
        id: 'b1-core-2',
        function: 'Báo chỗ đang chờ',
        text: 'Right now, I am waiting on ___ before I can move forward.',
        meaning: 'Hiện tại mình đang chờ ... trước khi đi tiếp được.',
        slots: ['dependency'],
        audioText: 'Right now, I am waiting on legal approval before I can move forward.'
      },
      {
        id: 'b1-core-3',
        function: 'Nêu phương án dự phòng',
        text: 'In the meantime, I will focus on ___.',
        meaning: 'Trong lúc chờ, mình sẽ tranh thủ làm ...',
        slots: ['task'],
        audioText: 'In the meantime, I will focus on updating the FAQ page.'
      },
      {
        id: 'b1-core-4',
        function: 'Hẹn giờ cập nhật',
        text: 'I will follow up with you by ___.',
        meaning: 'Mình sẽ nhắn cập nhật lại cho bạn chậm nhất là ...',
        slots: ['time'],
        audioText: 'I will follow up with you by Friday afternoon.'
      }
    ]
  }),
  coreExecutiveTradeoff
]
