import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LANGUAGE_PROFILES } from '@/domain/language/languageConfig'
import { Settings } from '@/features/settings/Settings'
import { loadLearnerPreferences, saveLearnerPreferences } from '@/infrastructure/storage/learnerPreferences'
import { useAppStore } from '@/shared/hooks/useAppStore'

describe('language settings labels', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows plain visible labels without field names', () => {
    const { container } = render(<Settings />)
    expect(screen.getByLabelText('Ngôn ngữ đang học')).toBeTruthy()
    expect(screen.getByLabelText('Ngôn ngữ hướng dẫn')).toBeTruthy()
    expect(container.textContent).not.toContain('targetLanguage')
    expect(container.textContent).not.toContain('nativeLanguage')
  })

  it('disables every language except English and marks it as having no lessons', () => {
    render(<Settings />)
    const select = screen.getByLabelText('Ngôn ngữ đang học') as HTMLSelectElement
    const options = Array.from(select.options)
    expect(options).toHaveLength(Object.keys(LANGUAGE_PROFILES).length)
    for (const option of options) {
      if (option.value === 'en') {
        expect(option.disabled).toBe(false)
        expect(option.textContent).not.toContain('chưa có bài học')
      } else {
        expect(option.disabled).toBe(true)
        expect(option.textContent).toContain('(chưa có bài học)')
      }
    }
    expect(select.value).toBe('en')
  })

  it('keeps a saved non-English target selected and unchanged', () => {
    saveLearnerPreferences({ ...loadLearnerPreferences(), targetLanguage: 'ja' })
    useAppStore.setState({ learnerPreferences: loadLearnerPreferences() })
    render(<Settings />)
    const select = screen.getByLabelText('Ngôn ngữ đang học') as HTMLSelectElement
    expect(select.value).toBe('ja')
    expect(select.selectedOptions[0].textContent).toContain('(chưa có bài học)')
    expect(loadLearnerPreferences().targetLanguage).toBe('ja')
  })
})
