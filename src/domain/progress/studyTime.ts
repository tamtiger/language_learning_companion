import { localDateKey } from './srs'

/** Phút học thật theo ngày địa phương, khóa dạng YYYY-MM-DD. */
export type StudyLog = Record<string, number>

export const STUDY_LOG_DAYS = 90
const MAX_MINUTES_PER_DAY = 1440

export function minutesFromSeconds(seconds: number): number {
  return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds / 60) : 0
}

function dayOffset(now: Date, offset: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12, 0, 0, 0)
}

/** Cắt ngày cũ hơn STUDY_LOG_DAYS và bỏ khóa sai định dạng; giữ khóa ngày tương lai (đồng hồ/múi giờ có thể lùi). */
export function pruneStudyLog(log: StudyLog, now: Date): StudyLog {
  const earliest = localDateKey(dayOffset(now, -(STUDY_LOG_DAYS - 1)))
  return Object.fromEntries(
    Object.entries(log).filter(([key]) => /^\d{4}-\d{2}-\d{2}$/.test(key) && key >= earliest)
  )
}

export function addStudyMinutes(log: StudyLog, minutes: number, now: Date): StudyLog {
  if (!Number.isInteger(minutes) || minutes <= 0) return log
  const key = localDateKey(now)
  const total = Math.min(MAX_MINUTES_PER_DAY, (log[key] ?? 0) + minutes)
  return pruneStudyLog({ ...log, [key]: total }, now)
}

/** Tổng phút của `days` ngày gần nhất, gồm hôm nay. */
export function sumLastDays(log: StudyLog, now: Date, days = 7): number {
  let total = 0
  for (let offset = 0; offset < days; offset += 1) total += log[localDateKey(dayOffset(now, -offset))] ?? 0
  return total
}

/** Tổng phút từ thứ Hai của tuần hiện tại đến hôm nay. */
export function sumThisWeek(log: StudyLog, now: Date): number {
  const sinceMonday = (now.getDay() + 6) % 7
  return sumLastDays(log, now, sinceMonday + 1)
}
