import { StrictMode } from 'react'
import { act, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import ViewCounter from './ViewCounter'

it('counts once in StrictMode and only reads during polling', async () => {
  vi.useFakeTimers()
  const request = vi.fn()
    .mockResolvedValueOnce(Response.json({ views: 999 }))
    .mockResolvedValueOnce(Response.json({ views: 1000 }))
    .mockRejectedValueOnce(new Error('offline'))
  vi.stubGlobal('fetch', request)
  try {
    const { unmount } = render(<StrictMode><ViewCounter /></StrictMode>)
    await act(() => vi.advanceTimersByTimeAsync(0))
    const initial = screen.getByText('999')
    await act(() => vi.advanceTimersByTimeAsync(10000))
    expect(initial).not.toBeInTheDocument()
    expect(screen.getByText('1,000')).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(10000))
    expect(screen.getByText('1,000')).toBeInTheDocument()
    unmount()
    await vi.advanceTimersByTimeAsync(10000)
    expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['POST', 'GET', 'GET'])
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
