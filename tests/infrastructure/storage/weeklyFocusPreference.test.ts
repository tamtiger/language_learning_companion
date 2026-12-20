import { beforeEach, describe, expect, it } from 'vitest'
import { LEARNER_PREFS_STORAGE_KEY, loadLearnerPreferences } from '@/infrastructure/storage/learnerPreferences'

const store = (value: unknown) => window.localStorage.setItem(LEARNER_PREFS_STORAGE_KEY, JSON.stringify(value))

describe('weeklyFocus preference', () => {
  beforeEach(() => window.localStorage.removeItem(LEARNER_PREFS_STORAGE_KEY))

  it('defaults to general', () => {
    expect(loadLearnerPreferences().weeklyFocus).toBe('general')
  })

  it('keeps star-interview', () => {
    store({ weeklyFocus: 'star-interview' })
    expect(loadLearnerPreferences().weeklyFocus).toBe('star-interview')
  })

  it.each(['x', 3, null])('falls back to general for %j and keeps the valid sibling preferences', (bad) => {
    store({ weeklyFocus: bad, weeklyGoalMinutes: 300, testedOutLevels: ['B1'], preferredTrack: 'core-80-20' })
    const prefs = loadLearnerPreferences()
    expect(prefs.weeklyFocus).toBe('general')
    expect(prefs.weeklyGoalMinutes).toBe(300)
    expect(prefs.testedOutLevels).toEqual(['B1'])
    expect(prefs.preferredTrack).toBe('core-80-20')
  })
})
