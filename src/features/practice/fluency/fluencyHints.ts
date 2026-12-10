import type { HintLevel } from '../../../domain/learning/fluency'

export const HINT_OPTIONS: Array<{ id: HintLevel; label: string; description: string }> = [
  {
    id: 'easy',
    label: 'Dễ',
    description: 'Đang bật gợi ý đầy đủ: tình huống, câu mẫu và cụm từ chìa khóa.'
  },
  {
    id: 'medium',
    label: 'Vừa',
    description: 'Đang ở mức Vừa: chỉ hiện khung câu rút gọn để bạn tự điền ý.'
  },
  {
    id: 'hard',
    label: 'Khó',
    description: 'Đang ở mức Khó: chỉ giữ tình huống & gợi ý tiếng Việt để ép phản xạ trực tiếp.'
  }
]

