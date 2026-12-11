import { describe, expect, it } from 'vitest'
import {
  STUDY_LOG_DAYS,
  addStudyMinutes,
  minutesFromSeconds,
  pruneStudyLog,
  sumLastDays,
  sumThisWeek
} from '@/domain/progress/studyTime'

// 2026-12-11 là thứ Sáu; tuần bắt đầu từ thứ Hai 2026-12-07.
const now = new Date(2026, 11, 11, 10, 0, 0)

describe('studyTime', () => {
  it('làm tròn giây thành phút nguyên không âm', () => {
    expect(minutesFromSeconds(29)).toBe(0)
    expect(minutesFromSeconds(30)).toBe(1)
    expect(minutesFromSeconds(150)).toBe(3)
    expect(minutesFromSeconds(-5)).toBe(0)
    expect(minutesFromSeconds(Number.NaN)).toBe(0)
  })

  it('cộng dồn phút theo ngày địa phương và bỏ qua giá trị không hợp lệ', () => {
    let log = addStudyMinutes({}, 5, now)
    log = addStudyMinutes(log, 7, now)
    expect(log).toEqual({ '2026-12-11': 12 })
    expect(addStudyMinutes(log, 0, now)).toBe(log)
    expect(addStudyMinutes(log, -3, now)).toBe(log)
    expect(addStudyMinutes(log, 1.5, now)).toBe(log)
  })

  it('không vượt 1440 phút mỗi ngày', () => {
    expect(addStudyMinutes({ '2026-12-11': 1430 }, 100, now)['2026-12-11']).toBe(1440)
  })

  it('chỉ giữ 90 ngày gần nhất', () => {
    expect(STUDY_LOG_DAYS).toBe(90)
    const log = { '2026-09-13': 4, '2026-09-12': 9, '2026-12-11': 1, 'rác': 3 }
    // 90 ngày gồm hôm nay: sớm nhất là 2026-09-13.
    expect(pruneStudyLog(log, now)).toEqual({ '2026-09-13': 4, '2026-12-11': 1 })
    expect(addStudyMinutes({ '2026-01-01': 50 }, 2, now)).toEqual({ '2026-12-11': 2 })
  })

  it('không xóa khóa ngày tương lai khi đồng hồ lùi, chỉ cắt ngày quá cũ', () => {
    const log = { '2026-12-12': 6, '2027-01-01': 2, '2026-09-12': 9, '2026-12-11': 1 }
    expect(pruneStudyLog(log, now)).toEqual({ '2026-12-12': 6, '2027-01-01': 2, '2026-12-11': 1 })
    expect(addStudyMinutes({ '2026-12-12': 6 }, 2, now)).toEqual({ '2026-12-11': 2, '2026-12-12': 6 })
  })

  it('tính tổng 7 ngày gần nhất và tuần này (từ thứ Hai)', () => {
    const log = { '2026-12-05': 10, '2026-12-06': 20, '2026-12-07': 30, '2026-12-11': 40, '2026-12-04': 99 }
    expect(sumLastDays(log, now, 7)).toBe(10 + 20 + 30 + 40) // 12-05 .. 12-11
    expect(sumThisWeek(log, now)).toBe(30 + 40)
  })
})
