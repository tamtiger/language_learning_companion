import type { CanonicalLesson } from '../../content/schema'

export interface PhraseLookupEntry {
  phrase: string
  meaningVi: string
  speakingUsage: string
  writingUsage: string
  vietnamesePitfall: string
  sampleSentence: string
}

export type LookupValidationResult =
  | { ok: true; words: string[]; normalized: string }
  | { ok: false; error: string }

export type PhraseLookupResult =
  | { ok: true; entry: PhraseLookupEntry; fromBank: boolean }
  | { ok: false; error: string }

export const PHRASE_LOOKUP_BANK: PhraseLookupEntry[] = [
  {
    phrase: 'trade-off',
    meaningVi: 'Sự đánh đổi giữa hai phương án (được cái này, mất cái kia).',
    speakingUsage: 'Dùng để dẫn dắt thảo luận mở: "The main trade-off here is speed versus safety."',
    writingUsage: 'Rất phổ biến trong RFC/design doc dưới dạng mục so sánh phương án.',
    vietnamesePitfall: 'Hay nhầm dùng "exchange" hoặc dịch từng từ "change benefits". Luôn dùng "make a trade-off" hoặc "weigh the trade-offs".',
    sampleSentence: 'There is a clear trade-off between lower latency and extra caching complexity.'
  },
  {
    phrase: 'follow up',
    meaningVi: 'Theo sát, hỏi lại hoặc cập nhật tiếp sau một việc trước đó.',
    speakingUsage: 'Tự nhiên ở cuối cuộc họp: "I’ll follow up with QA right after this call."',
    writingUsage: 'Trong email/Slack, danh từ ghép dùng gạch nối ("a follow-up"), động từ tách đôi ("follow up on ...").',
    vietnamesePitfall: 'Hay dùng nhầm "follow on" hoặc quên giới từ "with" (người) / "on" (vấn đề).',
    sampleSentence: 'I will follow up with the payments team once staging logs are ready.'
  },
  {
    phrase: 'actually',
    meaningVi: 'Thực ra là / thật sự thì (chỉnh nhẹ kỳ vọng hoặc làm rõ lại).',
    speakingUsage: 'Mở câu nhẹ nhàng khi đính chính ý: "Actually, we already shipped that fix yesterday."',
    writingUsage: 'Tránh lạm dụng ở đầu mọi câu văn bản trang trọng; ưu tiên "In fact," hoặc "However," khi cần sắc thái khách quan.',
    vietnamesePitfall: 'Người Việt hay dùng "actually" thay cho mọi chỗ nối câu như "thì là", dễ tạo cảm giác cãi lại nếu ngữ điệu gắt.',
    sampleSentence: 'Actually, the timeout comes from the downstream webhook rather than our API.'
  },
  {
    phrase: 'blocker',
    meaningVi: 'Điểm nghẽn khiến công việc hiện tại không thể đi tiếp.',
    speakingUsage: 'Ngắn gọn trong standup: "My main blocker is access to staging secrets."',
    writingUsage: 'Dùng trong ticket/status update kèm người xử lý: "Blocker: waiting on security sign-off."',
    vietnamesePitfall: 'Hay dùng "difficult" hoặc "trouble" khiến đồng đội không biết đó là việc đang chặn đứng tiến độ.',
    sampleSentence: 'Database permissions are our only blocker before releasing v2.'
  },
  {
    phrase: 'root cause',
    meaningVi: 'Nguyên nhân gốc rễ của sự cố.',
    speakingUsage: 'Giải thích ngắn trong cuộc họp incident: "We haven’t confirmed the root cause yet."',
    writingUsage: 'Cụm chuẩn trong postmortem / incident report: "Root cause: expired TLS certificate."',
    vietnamesePitfall: 'Thường nói thiếu mạo từ ("We found root cause") — cần "the root cause".',
    sampleSentence: 'The root cause of the outage was an unindexed query timing out under peak load.'
  },
  {
    phrase: 'align on',
    meaningVi: 'Thống nhất chung về mục tiêu, phạm vi hoặc cách làm.',
    speakingUsage: 'Chốt lại trong meeting: "Let’s align on the release date before we wrap up."',
    writingUsage: 'Dùng trong bản tóm tắt quyết định: "Team aligned on shipping Phase 1 this Friday."',
    vietnamesePitfall: 'Hay dùng "agree about" dài dòng hoặc thiếu "on" sau "align".',
    sampleSentence: 'Let’s align on the acceptance criteria before splitting the tickets.'
  },
  {
    phrase: 'roll back',
    meaningVi: 'Khôi phục hệ thống về phiên bản ổn định trước đó.',
    speakingUsage: 'Nói nhanh khi xử lý sự cố: "If error rates spike, we roll back immediately."',
    writingUsage: 'Động từ tách đôi "roll back"; danh từ ghép viết liền "rollback plan".',
    vietnamesePitfall: 'Hay viết nhầm "back to old version" dài và thiếu tự nhiên trong ngữ cảnh ops.',
    sampleSentence: 'We rolled back the release within two minutes to stop the 503 errors.'
  },
  {
    phrase: 'make sense',
    meaningVi: 'Hợp lý, dễ hiểu, có logic.',
    speakingUsage: 'Kiểm tra đồng thuận cực tự nhiên: "Does that approach make sense to everyone?"',
    writingUsage: 'Trong văn bản chính thức nên đổi thành "is reasonable" hoặc "is justified" thay vì lặp "makes sense".',
    vietnamesePitfall: 'Hay nói sai thành "Is it sense?" hoặc "have sense". Luôn đi với động từ "make".',
    sampleSentence: 'Caching read queries here makes sense because the payload rarely changes.'
  },
  {
    phrase: 'circle back',
    meaningVi: 'Quay lại trao đổi vấn đề này sau khi có thêm thông tin.',
    speakingUsage: 'Giữ cuộc họp đúng giờ: "Let’s circle back to pricing after reviewing metrics."',
    writingUsage: 'Ít trang trọng; trong văn bản khách hàng ngoài công ty nên viết "revisit this topic".',
    vietnamesePitfall: 'Quên giới từ "to" khi chỉ rõ nội dung quay lại ("circle back to + topic").',
    sampleSentence: 'I need to check the benchmark first and circle back to you this afternoon.'
  },
  {
    phrase: 'push back',
    meaningVi: 'Phản hồi dời lịch / từ chối khéo yêu cầu chưa khả thi.',
    speakingUsage: 'Trao đổi với PM: "I had to push back on adding scope mid-sprint."',
    writingUsage: 'Thường đổi sang "propose deferring" trong email khách hàng để lịch sự hơn.',
    vietnamesePitfall: 'Dễ nhầm nghĩa với hành động thô lỗ; thực chất đây là từ trung tính để bảo vệ scope.',
    sampleSentence: 'We should push back on that deadline unless we drop two secondary features.'
  },
  {
    phrase: 'at risk',
    meaningVi: 'Có nguy cơ trễ hạn hoặc không đạt mục tiêu.',
    speakingUsage: 'Cảnh báo sớm: "The Friday launch is at risk if QA hits another bug."',
    writingUsage: 'Nhãn trạng thái chuẩn trong báo cáo tuần: "Status: At risk".',
    vietnamesePitfall: 'Hay nói "in danger" hoặc "dangerous" nghe quá kịch tính trong công việc.',
    sampleSentence: 'Migration milestone is at risk due to delayed third-party sandbox credentials.'
  },
  {
    phrase: 'out of scope',
    meaningVi: 'Nằm ngoài phạm vi thỏa thuận của đợt làm này.',
    speakingUsage: 'Cắt gọn thảo luận lan man: "Multi-region failover is out of scope for this sprint."',
    writingUsage: 'Mục riêng bắt buộc trong design doc / ticket để tránh phình scope.',
    vietnamesePitfall: 'Hay nói "not in my duty" dễ gây cảm giác né trách nhiệm.',
    sampleSentence: 'Real-time billing reconciliation is out of scope for v1.'
  },
  {
    phrase: 'workaround',
    meaningVi: 'Giải pháp tạm thời để hệ thống chạy tiếp trong lúc chờ sửa gốc.',
    speakingUsage: 'Gợi ý xử lý nhanh: "As a workaround, we can restart the worker pool."',
    writingUsage: 'Viết liền 1 từ làm danh từ: "Temporary workaround: ..." trong incident ticket.',
    vietnamesePitfall: 'Thường viết sai thành "solution temporary" theo trật tự tiếng Việt.',
    sampleSentence: 'Clearing stale session tokens gives users an immediate workaround.'
  },
  {
    phrase: 'bottleneck',
    meaningVi: 'Nút thắt cổ chai làm chậm cả quy trình.',
    speakingUsage: 'Chỉ rõ điểm nghẽn: "Manual QA sign-off is currently our biggest bottleneck."',
    writingUsage: 'Dùng chính xác trong phân tích hiệu năng hoặc quy trình.',
    vietnamesePitfall: 'Hay nói chung chung "slow point" hoặc "stuck place".',
    sampleSentence: 'Database writes became the primary bottleneck at 5,000 requests per second.'
  },
  {
    phrase: 'clarify',
    meaningVi: 'Làm rõ một điểm còn mơ hồ hoặc dễ hiểu nhầm.',
    speakingUsage: 'Lịch sự hơn "explain again": "Could you clarify what counts as a failure?"',
    writingUsage: 'Mở email hỏi đáp: "Writing to clarify two assumptions in the spec."',
    vietnamesePitfall: 'Hay nói nhầm "help me clarify clearly" bị dư chữ "clearly".',
    sampleSentence: 'Let me clarify the rollback criteria before we start deployment.'
  },
  {
    phrase: 'in terms of',
    meaningVi: 'Xét về khía cạnh / mặt nào đó.',
    speakingUsage: 'Giúp tách ý rõ khi giải thích thiết kế: "In terms of cost, Redis is cheaper."',
    writingUsage: 'Không dùng quá 1 lần mỗi đoạn; ở văn viết súc tích có thể thay bằng "regarding" hoặc "for".',
    vietnamesePitfall: 'Hay viết thiếu chữ "s" ("in term of"). Luôn là số nhiều "terms".',
    sampleSentence: 'In terms of reliability, synchronous retries add tail latency.'
  },
  {
    phrase: 'however',
    meaningVi: 'Tuy nhiên (tương phản trang trọng, mạch lạc).',
    speakingUsage: 'Trong nói tự nhiên hàng ngày, "but" hoặc "though" ở cuối câu thường tự nhiên hơn.',
    writingUsage: 'Rất chuẩn cho email, RFC và báo cáo; đặt dấu phẩy ngay sau "However,".',
    vietnamesePitfall: 'Hay nối hai câu độc lập chỉ bằng dấu phẩy ("..., however, ...") gây lỗi comma splice.',
    sampleSentence: 'Throughput doubled after indexing; however, memory usage rose by 15%.'
  },
  {
    phrase: 'on track',
    meaningVi: 'Đúng tiến độ dự kiến.',
    speakingUsage: 'Cập nhật nhanh nhẹ: "We are on track for Thursday release."',
    writingUsage: 'Trạng thái chuẩn trên status report: "On track — 80% tasks verified."',
    vietnamesePitfall: 'Hay nói nhầm "on time" (chỉ giờ giấc điểm hẹn) thay cho tiến độ cả dự án.',
    sampleSentence: 'Despite Monday’s outage, the API migration remains on track.'
  },
  {
    phrase: 'wrap up',
    meaningVi: 'Tổng kết và kết thúc phần việc hoặc cuộc họp.',
    speakingUsage: 'Rất tự nhiên để đóng họp đúng giờ: "Let’s wrap up with action items."',
    writingUsage: 'Thường đổi sang "summarize" hoặc "conclude" trong báo cáo chính thức.',
    vietnamesePitfall: 'Dễ nhầm với "close the meeting" nghe cứng nhắc.',
    sampleSentence: 'We will wrap up performance testing before 5 PM today.'
  },
  {
    phrase: 'narrow down',
    meaningVi: 'Thu hẹp dần phạm vi khả năng để tìm nguyên nhân.',
    speakingUsage: 'Mô tả quá trình debug: "We narrowed the issue down to the auth cache."',
    writingUsage: 'Dùng tốt trong troubleshooting notes và incident updates.',
    vietnamesePitfall: 'Hay nói "make small the scope" thay vì "narrow down".',
    sampleSentence: 'Feature flags helped us narrow down the regression to a single commit.'
  },
  {
    phrase: 'take ownership',
    meaningVi: 'Chủ động nhận trách nhiệm theo sát đến khi hoàn tất.',
    speakingUsage: 'Thể hiện tinh thần chủ động: "I’ll take ownership of the postmortem action items."',
    writingUsage: 'Dùng trong phân công rõ ràng: "Owner: Linh" hoặc "Alex took ownership of rollout."',
    vietnamesePitfall: 'Dịch từng từ thành "take responsibility" nghe nặng nề như nhận lỗi thay vì nhận đầu việc.',
    sampleSentence: 'Someone needs to take ownership of flaky test triage this sprint.'
  },
  {
    phrase: 'edge case',
    meaningVi: 'Trường hợp biên hiếm gặp nhưng dễ gây lỗi.',
    speakingUsage: 'Hỏi thêm trong review: "Did we cover empty payload edge cases?"',
    writingUsage: 'Mục test case chuẩn trong PR description.',
    vietnamesePitfall: 'Hay dùng "special case" vốn mang nghĩa rộng hơn.',
    sampleSentence: 'Time-zone rollover at midnight is a tricky edge case in streak calculation.'
  }
]

/** Validate that a lookup query contains 1 to 4 words. */
export function validateLookupQuery(query: string): LookupValidationResult {
  const normalized = query.trim().replace(/\s+/gu, ' ')
  if (!normalized) {
    return { ok: false, error: 'Hãy nhập từ hoặc cụm 1–4 từ cần tra cứu.' }
  }
  const words = normalized.split(' ')
  if (words.length > 4) {
    return {
      ok: false,
      error: `Chỉ hỗ trợ tra nhanh cụm 1–4 từ (bạn đã nhập ${words.length} từ). Hãy rút gọn lại cụm chính.`
    }
  }
  return { ok: true, words, normalized }
}

/** Look up differentiated Speaking vs Writing guidance for a 1–4 word phrase. */
export function lookupPhraseContextual(query: string, lessons: CanonicalLesson[]): PhraseLookupResult {
  const validation = validateLookupQuery(query)
  if (!validation.ok) {
    return { ok: false, error: validation.error }
  }

  const lower = validation.normalized.toLowerCase()
  const exactBankMatch = PHRASE_LOOKUP_BANK.find((item) => item.phrase.toLowerCase() === lower)
  if (exactBankMatch) {
    return { ok: true, entry: exactBankMatch, fromBank: true }
  }

  const partialBankMatch = PHRASE_LOOKUP_BANK.find((item) =>
    item.phrase.toLowerCase().includes(lower) || lower.includes(item.phrase.toLowerCase())
  )
  if (partialBankMatch) {
    return { ok: true, entry: partialBankMatch, fromBank: true }
  }

  for (const lesson of lessons) {
    for (const section of lesson.sections) {
      if (section.type !== 'language-support') continue
      const vocab = section.vocabulary.find((item) => item.word.toLowerCase().includes(lower))
      if (vocab) {
        return {
          ok: true,
          fromBank: true,
          entry: {
            phrase: vocab.word,
            meaningVi: vocab.technicalMeaning || vocab.definition,
            speakingUsage: `Trong Speaking, dùng "${vocab.word}" (${vocab.ipa}) gắn với ngữ cảnh cụ thể; collocations: ${vocab.collocations.slice(0, 2).join(', ') || vocab.example}`,
            writingUsage: `Trong Writing, dùng "${vocab.word}" theo nghĩa chuẩn (${vocab.definition}). Ví dụ: "${vocab.example}"`,
            vietnamesePitfall: vocab.commonMistake,
            sampleSentence: vocab.example
          }
        }
      }
      const expr = section.expressions.find((item) => item.phrase.toLowerCase().includes(lower))
      if (expr) {
        return {
          ok: true,
          fromBank: true,
          entry: {
            phrase: expr.phrase,
            meaningVi: expr.meaning,
            speakingUsage: `Phù hợp nói trực tiếp (tone ${expr.tone}): "${expr.example}"`,
            writingUsage: expr.alternatives[0]
              ? `Trong văn bản viết trang trọng hơn có thể đổi sang: "${expr.alternatives[0]}".`
              : `Có thể dùng nguyên cụm "${expr.phrase}" trong cập nhật trạng thái hoặc RFC.`,
            vietnamesePitfall: 'Tránh dịch word-by-word từ tiếng Việt; giữ nguyên cụm động từ / giới từ đi kèm.',
            sampleSentence: expr.example
          }
        }
      }
    }
  }

  const phrase = validation.normalized
  return {
    ok: true,
    fromBank: false,
    entry: {
      phrase,
      meaningVi: `Cụm "${phrase}" chưa có sẵn trong từ điển nội bộ — bạn vẫn có thể lưu vào SRS kèm ghi chú cách dùng thực tế.`,
      speakingUsage: `Trong Speaking, đặt "${phrase}" vào cụm câu hoàn chỉnh ngắn 4–7 từ và đọc liền mạch trọng âm chính.`,
      writingUsage: `Trong Writing, kiểm tra thì động từ, giới từ đi kèm và mạo từ trước khi gửi email/PR.`,
      vietnamesePitfall: 'Cẩn thận lỗi quên đuôi -s/-ed, thiếu mạo từ (a/an/the) hoặc sai giới từ khi nói nhanh.',
      sampleSentence: `We reviewed "${phrase}" during our update so the team stays aligned.`
    }
  }
}
