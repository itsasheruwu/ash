import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import SourcePill from './SourcePill'

it('makes room above the reference and dismisses the popup when it scrolls away', async () => {
  const user = userEvent.setup()
  const citation = { kind: 'writing' as const, label: 'Reference', source: 'Publisher', url: 'https://example.org' }
  render(<article className="reader-scroll"><SourcePill citation={citation} /></article>)
  const reader = screen.getByRole('article')
  const button = screen.getByRole('button')
  reader.scrollTop = 300
  vi.spyOn(reader, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 50, 320, 600))
  vi.spyOn(button, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(100, 365 - reader.scrollTop, 100, 30),
  )
  const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(90)
  try {
    await user.click(button)
    const popup = await screen.findByRole('dialog', { name: 'Publisher' })
    expect(popup).toHaveAttribute('data-side', 'top')
    expect(button.getBoundingClientRect().top).toBeGreaterThan(popup.offsetHeight)
    fireEvent.scroll(reader)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    reader.scrollTop = 340
    fireEvent.scroll(reader)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  } finally {
    height.mockRestore()
  }
})
