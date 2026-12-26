import { StrictMode } from 'react'
import { act, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import ViewCounter from './ViewCounter'

it('counts once in StrictMode and applies live increases without polling', async () => {
  let receive: (e: {data:string}) => void = () => {}
  const close = vi.fn()
  vi.stubGlobal('EventSource', class {
    close = close
    set onmessage(fn: typeof receive) { receive = fn }
  })
  const request = vi.fn().mockResolvedValue(Response.json({ views: 999 }))
  vi.stubGlobal('fetch', request)
  try {
    const { unmount } = render(<StrictMode><ViewCounter /></StrictMode>)
    await screen.findByText('999')
    act(() => receive({data:'1000'}))
    act(() => receive({data:'998'}))
    expect(screen.getByText('1,000')).toBeInTheDocument()
    unmount()
    expect(close).toHaveBeenCalledTimes(2)
    expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['POST'])
  } finally { vi.unstubAllGlobals() }
})
