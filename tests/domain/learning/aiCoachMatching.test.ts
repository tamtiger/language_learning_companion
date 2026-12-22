import { describe, expect, it } from 'vitest'
import { buildOfflineCoachFeedback, type AiCoachRequest } from '@/domain/learning/aiCoachFeedback'

const colleague: Omit<AiCoachRequest, 'learnerText'> = {
  mode: 'written',
  scenario: 'Hỏi đồng nghiệp về lỗi build.',
  prompt: 'Describe the problem, what you tried, and ask one question.',
  modelResponse: 'Hi Mai, the build fails because the config is missing. I reran the install. Where can I find the template?',
  requiredElements: ['problem', 'what I tried', 'one question']
}
const assess = (learnerText: string, requiredElements = colleague.requiredElements) =>
  buildOfflineCoachFeedback({ ...colleague, requiredElements, learnerText }).goalAssessment

describe('offline coach matches elements by concept', () => {
  it('covers all three ideas without the literal words problem, tried or question', () => {
    const text = 'Hello Mai, my build fails because the config file is missing. The error says app/config.json was not found. I ran npm install and npm start again, but nothing changed. Where can I find a template for the config file?'
    expect(text).not.toMatch(/problem|tried|question/i)
    expect(assess(text)).toMatch(/^Đã phủ 3\/3/)
  })

  it('touches one idea and lists the two missing ones', () => {
    const result = assess('My build fails because app/config.json is missing.')
    expect(result).toContain('Đã chạm 1/3')
    const needed = result.slice(result.indexOf('cần bổ sung'))
    expect(needed).toContain('what I tried')
    expect(needed).toContain('one question')
    expect(needed).not.toContain('problem')
  })

  it('does not count a question mark alone as the problem', () => {
    const result = assess('Can you help me?')
    expect(result).toContain('Đã chạm 1/3')
    expect(result.slice(result.indexOf('cần bổ sung'))).toContain('problem')
  })

  it('still matches other elements by word', () => {
    expect(assess('We must ship before the deadline.', ['deadline'])).toMatch(/^Đã phủ 1\/1/)
    expect(assess('We must ship soon.', ['deadline'])).toContain('Đã chạm 0/1')
  })

  it('treats an empty draft as having nothing to compare', () => {
    expect(assess('   ')).toContain('Chưa có câu trả lời')
  })
})

describe('offline coach does not over-match the "what I tried" element', () => {
  const tried = ['what I tried']
  it.each([
    ['I have a bug in the login page.'],
    ['Please run the tests for me.'],
    ['I run into this every day.']
  ])('does not count "%s" as an attempt', (text) => {
    expect(assess(text, tried)).not.toMatch(/^Đã phủ/)
  })

  it.each([
    ['I ran npm install again.'],
    ['I have tried restarting the server.'],
    ["I've checked the logs."]
  ])('counts "%s" as an attempt', (text) => {
    expect(assess(text, tried)).toMatch(/^Đã phủ 1\/1/)
  })

  it('lets one element match every concept it names', () => {
    const both = ['problem and what I tried']
    expect(assess('I ran npm install again.', both)).not.toMatch(/^Đã phủ/)
    expect(assess('The build fails.', both)).not.toMatch(/^Đã phủ/)
    expect(assess('The build fails and I restarted the server.', both)).toMatch(/^Đã phủ 1\/1/)
  })
})

describe('offline rewrite keeps only the learner content', () => {
  const rewrite = (learnerText: string) => buildOfflineCoachFeedback({ ...colleague, learnerText }).personalizedRewrite

  it('fixes the verb and adds nothing after it', () => {
    expect(rewrite('Yesterday I fix the login bug')).toBe('Yesterday I resolved the login bug.')
  })

  it('never appends the team-update sentence', () => {
    expect(rewrite('I will deploy the patch.')).not.toContain('Next, I will keep')
  })
})
