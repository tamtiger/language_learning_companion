import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (name: string) => readFileSync(`docs/${name}`, 'utf8')

describe('docs describe the STAR text and weeklySummary privacy rules', () => {
  it.each(['PRODUCT.md', 'ARCHITECTURE.md'])('%s names the field, the key and the downgrade rule', (name) => {
    const text = read(name)
    expect(text).toContain('weeklySummary')
    expect(text).toContain('language-companion-star-story-text-v1')
    expect(text).toMatch(/bản cũ[^.\n]*từ chối[^.\n]*weeklySummary|từ chối[^.\n]*backup[^.\n]*weeklySummary/)
  })
})
