import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_WEEKLY_GOAL_MINUTES,
  LEARNER_PREFS_STORAGE_KEY,
  loadLearnerPreferences
} from '@/infrastructure/storage/learnerPreferences'

const store = (value: unknown) => window.localStorage.setItem(LEARNER_PREFS_STORAGE_KEY, JSON.stringify(value))

describe('weeklyGoalMinutes preference', () => {
  beforeEach(() => window.localStorage.removeItem(LEARNER_PREFS_STORAGE_KEY))

  it('defaults to 240 when nothing is stored', () => {
    expect(DEFAULT_WEEKLY_GOAL_MINUTES).toBe(240)
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(240)
  })

  it('defaults to 240 for preferences saved before the field existed', () => {
    store({ preferredTrack: 'core-80-20', testedOutLevels: ['B1'] })
    const prefs = loadLearnerPreferences()
    expect(prefs.weeklyGoalMinutes).toBe(240)
    expect(prefs.preferredTrack).toBe('core-80-20')
  })

  it('keeps a valid stored goal', () => {
    store({ weeklyGoalMinutes: 300 })
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(300)
  })

  it.each(['abc', 0, -5, 12.5, 1201, 29, null])('falls back to 240 for %j without losing sibling fields', (bad) => {
    store({ weeklyGoalMinutes: bad, testedOutLevels: ['B1'], preferredTrack: 'core-80-20' })
    const prefs = loadLearnerPreferences()
    expect(prefs.weeklyGoalMinutes).toBe(240)
    expect(prefs.testedOutLevels).toEqual(['B1'])
    expect(prefs.preferredTrack).toBe('core-80-20')
  })

  it('accepts the boundaries 30 and 1200', () => {
    store({ weeklyGoalMinutes: 30 })
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(30)
    store({ weeklyGoalMinutes: 1200 })
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(1200)
  })
})
