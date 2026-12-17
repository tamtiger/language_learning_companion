import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildMicroDictationItem } from '@/domain/learning/fluency'
import { MicroDictation } from '@/features/practice/spoken/MicroDictation'

describe('MicroDictation', () => {
  const item = buildMicroDictationItem(
    'dict-1',
    'We verified the rollback script on staging.',
    'Chúng tôi đã kiểm tra script rollback trên staging.',
    {
      kind: 'speech-synthesis',
      text: 'We verified the rollback script on staging.',
      locale: 'en-US',
      voiceHints: ['English']
    }
  )

  it('supports switching to full-sentence dictation mode and renders word-level diff feedback', async () => {
    const user = userEvent.setup()
    const onCompleteItem = vi.fn()
    render(<MicroDictation items={[item]} onCompleteItem={onCompleteItem} />)

    await user.click(screen.getByRole('button', { name: /chép cả câu/i }))
    expect(screen.queryByLabelText('Câu khuyết')).toBeNull()

    const input = screen.getByLabelText(/chép lại toàn bộ câu bạn nghe được/i)
    await user.type(input, 'We verified rollback script on staging')
    await user.click(screen.getByRole('button', { name: /kiểm tra/i }))

    expect(screen.getByText(/độ khớp câu: 86%/i)).toBeTruthy()
    expect(onCompleteItem).not.toHaveBeenCalled()

    await user.clear(input)
    await user.type(input, 'We verified the rollback script on staging.')
    await user.click(screen.getByRole('button', { name: /kiểm tra/i }))
    expect(screen.getByText(/chính xác cả câu/i)).toBeTruthy()
    expect(onCompleteItem).toHaveBeenCalledWith('dict-1')
  })
})
