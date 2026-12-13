import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import App from '@/app/App'

function relativeLuminance(hex: string): number {
  const channels = hex.slice(1).match(/.{2}/g)?.map((channel) => Number.parseInt(channel, 16) / 255)
  if (!channels || channels.length !== 3) throw new Error(`Invalid RGB color: ${hex}`)
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  )
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(foreground: string, background: string): number {
  const foregroundLuminance = relativeLuminance(foreground)
  const backgroundLuminance = relativeLuminance(background)
  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05)
    / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
}

describe('capability-first app shell', () => {
  it('starts on Today and exposes semantic keyboard navigation', async () => {
    const user = userEvent.setup()
    const scrollTo = vi.fn()
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    Object.defineProperty(HTMLElement.prototype, 'scrollTo', { configurable: true, value: scrollTo })
    render(<App />)

    expect(screen.getByRole('navigation', { name: /điều hướng chính/i }).className).toContain('no-scrollbar')
    expect(screen.getByRole('heading', { name: /luyện việc thật hôm nay/i })).toBeTruthy()

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('link', { name: /bỏ qua điều hướng/i }))

    const catalogButton = screen.getByRole('button', { name: /catalog/i })
    catalogButton.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: /thư viện bài học/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /write an evidence-safe incident update/i })).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('main'))
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })

    await user.click(screen.getByRole('button', { name: /tiến bộ/i }))
    expect(await screen.findByText(/glossary/i, {}, { timeout: 5_000 })).toBeTruthy()
    focus.mockRestore()
  }, 20_000)

  it('uses natural Vietnamese subtitle and launches 3–5 minute quick chunk practice in one click from Today', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText(/luyện phản xạ thực tế · lưu cục bộ/i)).toBeTruthy()
    expect(screen.queryByText(/capability-first/i)).toBeNull()

    await user.click(screen.getByRole('button', { name: /bắt đầu phiên nhanh/i }))
    expect(await screen.findByRole('heading', { name: /phiên nhanh 3–5 phút/i }, { timeout: 5_000 })).toBeTruthy()
    expect(screen.getByText(/luyện theo cụm câu/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /quay lại today/i }))
    expect(screen.getByRole('heading', { name: /luyện việc thật hôm nay/i })).toBeTruthy()
  })

  it('launches the 3-minute SRS review session from Today and navigates back cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /thử ôn thẻ gợi ý/i }))
    expect(await screen.findByRole('heading', { name: /ôn nhanh 3 phút/i }, { timeout: 5_000 })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /quay lại today/i }))
    expect(screen.getByRole('heading', { name: /luyện việc thật hôm nay/i })).toBeTruthy()
  })

  it('launches the 60-45-30s fluency drill from Today and returns cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /phản xạ 60–45–30s/i }))
    expect(await screen.findByRole('heading', { name: /phản xạ 60–45–30s/i }, { timeout: 5_000 })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /quay lại today/i }))
    expect(screen.getByRole('heading', { name: /luyện việc thật hôm nay/i })).toBeTruthy()
  })

  it('opens the 1-4 word contextual lookup panel from Today and looks up Speaking vs Writing differences', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /tra cứu 1–4 từ/i }))
    expect(await screen.findByRole('heading', { name: /tra cứu nhanh cụm 1–4 từ/i })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'trade-off' }))
    expect(screen.getByText(/nói \(speaking\)/i)).toBeTruthy()
    expect(screen.getByText(/viết \(writing\)/i)).toBeTruthy()
  })

  it('opens Bring Your Own Material session from Today and returns cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /học từ tài liệu của bạn/i }))
    expect(await screen.findByRole('heading', { name: /học từ tài liệu của bạn/i }, { timeout: 5_000 })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /quay lại today/i }))
    expect(screen.getByRole('heading', { name: /luyện việc thật hôm nay/i })).toBeTruthy()
  })

  it('keeps axe color contrast enabled and has no detectable accessibility violations', async () => {
    const { container } = render(<App />)
    const result = await axe.run(container)
    expect(result.violations).toEqual([])
    expect(
      [...result.passes, ...result.incomplete].some((item) => item.id === 'color-contrast')
    ).toBe(true)
  })

  it('keeps production text palette pairs at WCAG AA contrast', () => {
    const palettePairs = [
      ['zinc-100 / zinc-950', '#f4f4f5', '#09090b'],
      ['zinc-400 / zinc-950', '#a1a1aa', '#09090b'],
      ['zinc-400 / zinc-900', '#a1a1aa', '#18181b'],
      ['zinc-400 / zinc-800', '#a1a1aa', '#27272a'],
      ['white / purple-700', '#ffffff', '#7e22ce'],
      ['zinc-100 / purple-700', '#f4f4f5', '#7e22ce'],
      ['white / red-700', '#ffffff', '#b91c1c'],
      ['zinc-950 / cyan-500', '#09090b', '#06b6d4'],
      ['zinc-950 / green-500', '#09090b', '#22c55e'],
      ['zinc-950 / amber-400', '#09090b', '#fbbf24']
    ] as const

    for (const [label, foreground, background] of palettePairs) {
      expect(contrastRatio(foreground, background), label).toBeGreaterThanOrEqual(4.5)
    }

    const source = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((path) => path.endsWith('.tsx') && !path.endsWith('.test.tsx'))
      .map((path) => readFileSync(join('src', path), 'utf8'))
      .join('\n')
    expect(source).not.toMatch(/\btext-zinc-500\b/)
    expect(source).not.toMatch(/\bbg-purple-500(?=[\s'"`])/)
    expect(source).not.toMatch(/\bbg-red-600(?=[\s'"`])/)
  })

  it('declares Vietnamese as the document language', () => {
    const html = readFileSync('index.html', 'utf8')
    expect(html).toContain('<html lang="vi">')
  })
})
