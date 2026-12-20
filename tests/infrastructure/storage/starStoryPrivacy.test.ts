import { beforeEach, describe, expect, it } from 'vitest'
import { serializeBackup } from '@/infrastructure/storage/progressStorage'
import { createCapabilityBackup, useAppStore } from '@/shared/hooks/useAppStore'

const PERSIST_KEY = 'language-learning-companion-storage-v6'
const SENTINELS = { situation: 'SENTINEL-SITUATION-9x', task: 'SENTINEL-TASK-9x', action: 'SENTINEL-ACTION-9x', result: 'SENTINEL-RESULT-9x' }

describe('STAR text stays out of the backup and the persisted store', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
    window.localStorage.removeItem(PERSIST_KEY)
    const saved = useAppStore.getState().saveStarStory({ label: 'Label visible in backup', competency: 'conflict', ...SENTINELS })
    expect(saved.ok).toBe(true)
  })

  it('writes the label but none of the four parts into the backup', () => {
    const backup = createCapabilityBackup(useAppStore.getState())
    for (const json of [JSON.stringify(backup), serializeBackup(backup)]) {
      expect(json).toContain('Label visible in backup')
      for (const value of Object.values(SENTINELS)) expect(json).not.toContain(value)
    }
  })

  it('writes none of the four parts into the persisted store value', () => {
    useAppStore.getState().addStudyMinutes(1, new Date()) // forces a persist write after the save
    const persisted = window.localStorage.getItem(PERSIST_KEY) ?? ''
    expect(persisted).toContain('Label visible in backup')
    for (const value of Object.values(SENTINELS)) expect(persisted).not.toContain(value)
  })
})
