import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const text = readFileSync('CHANGELOG.md', 'utf8').replace(/\r\n/g, '\n')
const releaseHeading = /^## \[(\d+\.\d+\.\d+)\] - \d{4}-\d{2}-\d{2}$/m

/** Hash of everything from the 2.1.0 heading down, taken before 2.2.0 was added: old entries must stay byte for byte. */
const OLDER_ENTRIES_SHA256 = '90f8d1b4ff6c56a2aae9d67e59d15a18c6615c8c735c062c0a48963df9303282'
const ENTRIES_FROM_2_2_0_SHA256 = '899dddb11444401a07e430df2e3204ba399f6adbdca39b7266ecea9616b36e3d'

describe('CHANGELOG entry for 2.2.0', () => {
  const start = text.indexOf('## [2.2.0]')
  const end = text.indexOf('## [2.1.0]')
  const entry = text.slice(start, end)

  it('sits right above 2.1.0, below only the 2.2.1 release', () => {
    expect(start).toBeGreaterThan(-1)
    expect(text.match(releaseHeading)?.[1]).toBe('2.2.1')
    expect(end).toBeGreaterThan(start)
    expect(text.slice(text.indexOf('## [Unreleased]'), start).match(/^## \[\d[^\]]*\]/gm)).toEqual(['## [2.2.1]'])
  })

  it('is left unchanged by later releases', () => {
    expect(createHash('sha256').update(text.slice(start)).digest('hex')).toBe(ENTRIES_FROM_2_2_0_SHA256)
  })

  it('covers the four tasks and has a downgrade warning that names weeklySummary', () => {
    for (const topic of ['mục tiêu tuần', 'STAR', 'Gợi ý chấm', 'Phiên nhanh']) expect(entry.toLowerCase()).toContain(topic.toLowerCase())
    const warning = entry.slice(entry.indexOf('### Cảnh báo hạ cấp'))
    expect(entry).toContain('### Cảnh báo hạ cấp')
    expect(warning).toContain('weeklySummary')
  })

  it('leaves the 2.1.0 entry and every older entry unchanged', () => {
    expect(createHash('sha256').update(text.slice(end)).digest('hex')).toBe(OLDER_ENTRIES_SHA256)
  })
})
