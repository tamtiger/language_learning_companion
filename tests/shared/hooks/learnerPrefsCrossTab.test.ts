import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LEARNER_PREFS_STORAGE_KEY, loadLearnerPreferences } from '@/infrastructure/storage/learnerPreferences'
import { handleStorageEvent, useAppStore } from '@/shared/hooks/useAppStore'

/** Writes the preferences the way another tab would, without telling this tab. */
const otherTabWrites = (patch: object) => window.localStorage.setItem(
  LEARNER_PREFS_STORAGE_KEY,
  JSON.stringify({ ...loadLearnerPreferences(), ...patch })
)

describe('learner preferences with two open tabs', () => {
  beforeEach(() => useAppStore.getState().resetProgress())
  afterEach(() => vi.restoreAllMocks())

  it('changing another preference keeps the weekly goal another tab saved', () => {
    otherTabWrites({ weeklyGoalMinutes: 600 })
    useAppStore.getState().updateLearnerPreferences({ weeklyFocus: 'star-interview' })
    expect(loadLearnerPreferences()).toMatchObject({ weeklyGoalMinutes: 600, weeklyFocus: 'star-interview' })
    expect(useAppStore.getState().learnerPreferences.weeklyGoalMinutes).toBe(600)
  })

  it('keeps the test-out level another tab recorded', () => {
    otherTabWrites({ testedOutLevels: ['A2'], weeklyGoalMinutes: 600 })
    useAppStore.getState().recordTestOut('B1')
    expect(loadLearnerPreferences()).toMatchObject({ testedOutLevels: ['A2', 'B1'], weeklyGoalMinutes: 600 })
  })

  it('a storage event refreshes the preferences, including their removal', async () => {
    otherTabWrites({ weeklyGoalMinutes: 600 })
    await handleStorageEvent(new StorageEvent('storage', { key: LEARNER_PREFS_STORAGE_KEY }))
    expect(useAppStore.getState().learnerPreferences.weeklyGoalMinutes).toBe(600)
    window.localStorage.removeItem(LEARNER_PREFS_STORAGE_KEY)
    await handleStorageEvent(new StorageEvent('storage', { key: LEARNER_PREFS_STORAGE_KEY }))
    expect(useAppStore.getState().learnerPreferences.weeklyGoalMinutes).toBe(240)
  })

  it('keeps earlier choices of this tab when the browser refuses to save them', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
    useAppStore.getState().updateLearnerPreferences({ preferredTrack: 'core-80-20' })
    useAppStore.getState().recordTestOut('B1')
    expect(useAppStore.getState().learnerPreferences).toMatchObject({ preferredTrack: 'core-80-20', testedOutLevels: ['B1'] })
  })
})
