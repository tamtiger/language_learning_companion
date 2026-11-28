import type { CanonicalLesson, CefrLevel } from '../../content/schema'
import type { TestOutLevel } from '../../infrastructure/storage/learner_preferences'

export interface PlacementQuestion {
  id: string
  prompt: string
  options: string[]
  correctOption: string
  levelWeight: number
}

export interface PlacementResult {
  level: CefrLevel
  track: 'core-80-20' | 'software-engineer'
  score: number
  total: number
  recommendedLessonId: string
  summary: string
}

export interface TestOutResult {
  level: TestOutLevel
  passed: boolean
  score: number
  total: number
  nextRecommendedLevel: 'B1' | 'B2' | 'C1'
  suggestedLessonId: string | null
  locksOtherLessons: false
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl-1',
    prompt: '1. Khi muốn xin đối tác nhắc lại câu vừa nói bằng tiếng Anh lịch sự ở mức nền tảng:',
    options: [
      'Sorry, could you say that one more time?',
      'Say again fast please.',
      'What did you tell yesterday?'
    ],
    correctOption: 'Sorry, could you say that one more time?',
    levelWeight: 1
  },
  {
    id: 'pl-2',
    prompt: '2. Câu nào nêu đúng tiến độ đã xong và việc đang bị kẹt trong buổi check-in?',
    options: [
      'Yesterday I wrap up report and waiting approve.',
      'I wrapped up the draft this morning, and right now I am waiting on finance review.',
      'Today finish report wait finance.'
    ],
    correctOption: 'I wrapped up the draft this morning, and right now I am waiting on finance review.',
    levelWeight: 1
  },
  {
    id: 'pl-3',
    prompt: '3. Khi cần trình bày đánh đổi kỹ thuật hoặc chi phí giữa hai phương án:',
    options: [
      'There is a trade-off between shipping speed and manual cleanup.',
      'There has exchange good bad between two option.',
      'Option A is best and nothing bad happens.'
    ],
    correctOption: 'There is a trade-off between shipping speed and manual cleanup.',
    levelWeight: 1
  },
  {
    id: 'pl-4',
    prompt: '4. Mở đầu bản đề xuất điều hành (executive memo) súc tích ở mức nâng cao:',
    options: [
      'First let me tell background from last year.',
      'I recommend proceeding with Option A to hit the Q3 launch window, provided we automate daily checks.',
      'We maybe do Option A or B depending mood.'
    ],
    correctOption: 'I recommend proceeding with Option A to hit the Q3 launch window, provided we automate daily checks.',
    levelWeight: 1
  }
]

export const TEST_OUT_EXAMS: Record<TestOutLevel, {
  title: string
  nextLevel: 'B1' | 'B2' | 'C1'
  questions: PlacementQuestion[]
}> = {
  A2: {
    title: 'Vượt cấp A2 (Giao tiếp nền tảng)',
    nextLevel: 'B1',
    questions: [
      {
        id: 'to-a2-1',
        prompt: '1. Xin dời lịch họp khéo léo:',
        options: ['Could we move our call to 3 PM instead?', 'We cancel now forever.'],
        correctOption: 'Could we move our call to 3 PM instead?',
        levelWeight: 1
      },
      {
        id: 'to-a2-2',
        prompt: '2. Hỏi thăm công việc kết nối:',
        options: ['What are you working on this week?', 'What work you do every time?'],
        correctOption: 'What are you working on this week?',
        levelWeight: 1
      },
      {
        id: 'to-a2-3',
        prompt: '3. Giới thiệu vai trò rõ ràng:',
        options: ["Hi, I'm Linh and I work on backend operations.", 'My job is doing backend things.'],
        correctOption: "Hi, I'm Linh and I work on backend operations.",
        levelWeight: 1
      },
      {
        id: 'to-a2-4',
        prompt: '4. Xác nhận gửi lịch mời ngay:',
        options: ["Perfect, I'll send the calendar invite right away.", 'Ok waiting invite sometime.'],
        correctOption: "Perfect, I'll send the calendar invite right away.",
        levelWeight: 1
      }
    ]
  },
  B1: {
    title: 'Vượt cấp B1 (Cập nhật công việc & sự cố)',
    nextLevel: 'B2',
    questions: [
      {
        id: 'to-b1-1',
        prompt: '1. Nêu điểm nghẽn chính xác:',
        options: ['My main blocker is access to staging secrets.', 'My trouble is secret thing.'],
        correctOption: 'My main blocker is access to staging secrets.',
        levelWeight: 1
      },
      {
        id: 'to-b1-2',
        prompt: '2. Nêu hướng xử lý song song trong lúc chờ:',
        options: ['In the meantime, I will focus on integration tests.', 'Wait until it finishes without doing anything.'],
        correctOption: 'In the meantime, I will focus on integration tests.',
        levelWeight: 1
      },
      {
        id: 'to-b1-3',
        prompt: '3. Hẹn thời điểm cập nhật rõ ràng:',
        options: ['I will follow up with you by Thursday noon.', 'I tell you later someday.'],
        correctOption: 'I will follow up with you by Thursday noon.',
        levelWeight: 1
      },
      {
        id: 'to-b1-4',
        prompt: '4. Nêu tác động rõ ràng trong incident update:',
        options: ['Approximately 5% of checkout requests timed out between 09:10 and 09:20 UTC.', 'Checkout failed a lot recently.'],
        correctOption: 'Approximately 5% of checkout requests timed out between 09:10 and 09:20 UTC.',
        levelWeight: 1
      }
    ]
  },
  B2: {
    title: 'Vượt cấp B2 (Tranh luận thiết kế & phỏng vấn)',
    nextLevel: 'C1',
    questions: [
      {
        id: 'to-b2-1',
        prompt: '1. Phản biện lịch sự trong cuộc họp quốc tế:',
        options: ['I see your point; however, synchronous retries may amplify tail latency.', 'You are wrong about latency.'],
        correctOption: 'I see your point; however, synchronous retries may amplify tail latency.',
        levelWeight: 1
      },
      {
        id: 'to-b2-2',
        prompt: '2. Tổng kết đồng thuận cuối cuộc họp:',
        options: ["Let's align on scope and circle back with metrics on Friday.", 'Meeting done, goodbye.'],
        correctOption: ["Let's align on scope and circle back with metrics on Friday."][0],
        levelWeight: 1
      },
      {
        id: 'to-b2-3',
        prompt: '3. Mô tả nguyên nhân gốc súc tích:',
        options: ['We narrowed the regression down to an unindexed query on the sessions table.', 'Something broke in database maybe.'],
        correctOption: 'We narrowed the regression down to an unindexed query on the sessions table.',
        levelWeight: 1
      },
      {
        id: 'to-b2-4',
        prompt: '4. Đề xuất biện pháp giảm rủi ro (mitigation):',
        options: ['To mitigate partial failures, we can pair an outbox table with idempotent workers.', 'No risk if we hope it works.'],
        correctOption: 'To mitigate partial failures, we can pair an outbox table with idempotent workers.',
        levelWeight: 1
      }
    ]
  }
}

export function evaluateQuickPlacement(
  answers: Record<string, string>,
  goal: 'core-80-20' | 'software-engineer',
  lessons: CanonicalLesson[]
): PlacementResult {
  const score = PLACEMENT_QUESTIONS.filter((q) => answers[q.id] === q.correctOption).length
  let level: CefrLevel = 'A2'
  if (score === 4) level = goal === 'core-80-20' ? 'C1' : 'B2'
  else if (score >= 3) level = 'B2'
  else if (score >= 2) level = 'B1'
  else level = goal === 'core-80-20' ? 'A2' : 'B1'

  const trackLessons = lessons.filter((lesson) => (lesson.track ?? 'software-engineer') === goal && lesson.performanceTask)
  const exactMatch = trackLessons.find((lesson) => lesson.cefrLevel === level)
  const fallbackMatch = trackLessons[0] ?? lessons.find((lesson) => Boolean(lesson.performanceTask))

  return {
    level,
    track: goal,
    score,
    total: PLACEMENT_QUESTIONS.length,
    recommendedLessonId: exactMatch?.lessonId ?? fallbackMatch?.lessonId ?? 'daily-standup-b1',
    summary: `Điểm nhanh ${score}/${PLACEMENT_QUESTIONS.length} · Đề xuất vùng i+1 ở mức ${level} (${goal === 'core-80-20' ? 'Tiếng Anh 80/20' : 'Software Engineer'}).`
  }
}

/** Evaluate a stage test-out (>=75% passes); never locks other lessons. */
export function evaluateTestOut(
  level: TestOutLevel,
  answers: Record<string, string>,
  lessons: CanonicalLesson[]
): TestOutResult {
  const exam = TEST_OUT_EXAMS[level]
  const score = exam.questions.filter((q) => answers[q.id] === q.correctOption).length
  const passed = score >= Math.ceil(exam.questions.length * 0.75)
  const suggested = lessons.find((lesson) => lesson.cefrLevel === exam.nextLevel && lesson.performanceTask)
    ?? lessons.find((lesson) => lesson.performanceTask)

  return {
    level,
    passed,
    score,
    total: exam.questions.length,
    nextRecommendedLevel: exam.nextLevel,
    suggestedLessonId: suggested?.lessonId ?? null,
    locksOtherLessons: false
  }
}
