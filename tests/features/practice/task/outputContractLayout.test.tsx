import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OutputContractPanel } from '@/features/practice/task/OutputContractPanel'

const task = {
  mode: 'written',
  outputContract: { minWords: 40, maxWords: 60, timeLimitSeconds: 300, requiredElements: ['Nêu quan điểm của bạn rõ ràng', 'Đưa ra một ví dụ cụ thể', 'Chốt lại bước tiếp theo'] }
} as never

describe('OutputContractPanel bố cục thành phần bắt buộc', () => {
  it('một cột trên màn hẹp, hai cột từ ngưỡng sm, chữ dài tự xuống dòng', () => {
    render(<OutputContractPanel task={task} firstView />)
    const list = screen.getByText('Thành phần bắt buộc').nextElementSibling as HTMLElement
    expect(list.tagName).toBe('UL')
    expect(list.className).toContain('grid-cols-1')
    expect(list.className).toContain('sm:grid-cols-2')
    for (const item of Array.from(list.children)) expect(item.className).toContain('break-words')
    expect(list.children).toHaveLength(3)
  })
})
