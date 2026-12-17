export type ShadowingWordStatus = 'matched' | 'missed' | 'extra'

export interface ShadowingWordDiff {
  word: string
  status: ShadowingWordStatus
}

export interface ShadowingComparisonResult {
  accuracy: number
  matchedCount: number
  expectedCount: number
  tokens: ShadowingWordDiff[]
}

function tokenizeWords(text: string): Array<{ raw: string; normalized: string }> {
  return text
    .trim()
    .split(/\s+/u)
    .map((raw) => {
      const cleaned = raw.replace(/^[.,!?;:"'()[\]<>]+|[.,!?;:"'()[\]<>]+$/gu, '')
      return {
        raw: cleaned || raw,
        normalized: cleaned.toLowerCase()
      }
    })
    .filter((item) => item.normalized.length > 0)
}

/**
 * Compare a learner's spoken/typed transcript against the expected model sentence
 * using order-preserving LCS alignment so matched, missed, and extra words are highlighted.
 */
export function compareShadowingTranscript(
  expectedText: string,
  spokenText: string
): ShadowingComparisonResult {
  const expected = tokenizeWords(expectedText)
  const spoken = tokenizeWords(spokenText)

  if (expected.length === 0) {
    return {
      accuracy: 0,
      matchedCount: 0,
      expectedCount: 0,
      tokens: spoken.map((token) => ({ word: token.raw, status: 'extra' }))
    }
  }

  if (spoken.length === 0) {
    return {
      accuracy: 0,
      matchedCount: 0,
      expectedCount: expected.length,
      tokens: expected.map((token) => ({ word: token.raw, status: 'missed' }))
    }
  }

  const rows = expected.length + 1
  const cols = spoken.length + 1
  const dp: number[][] = Array.from({ length: rows }, () => Array<number>(cols).fill(0))

  for (let i = expected.length - 1; i >= 0; i -= 1) {
    for (let j = spoken.length - 1; j >= 0; j -= 1) {
      if (expected[i].normalized === spoken[j].normalized) {
        dp[i][j] = 1 + dp[i + 1][j + 1]
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const tokens: ShadowingWordDiff[] = []
  let i = 0
  let j = 0
  let matchedCount = 0

  while (i < expected.length && j < spoken.length) {
    if (expected[i].normalized === spoken[j].normalized) {
      tokens.push({ word: expected[i].raw, status: 'matched' })
      matchedCount += 1
      i += 1
      j += 1
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      tokens.push({ word: expected[i].raw, status: 'missed' })
      i += 1
    } else {
      tokens.push({ word: spoken[j].raw, status: 'extra' })
      j += 1
    }
  }

  while (i < expected.length) {
    tokens.push({ word: expected[i].raw, status: 'missed' })
    i += 1
  }

  while (j < spoken.length) {
    tokens.push({ word: spoken[j].raw, status: 'extra' })
    j += 1
  }

  return {
    accuracy: Math.round((matchedCount / expected.length) * 100),
    matchedCount,
    expectedCount: expected.length,
    tokens
  }
}
