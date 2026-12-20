import { useEffect, useState } from 'react'
import { FiEye } from 'react-icons/fi'

const endpoint = import.meta.env.DEV ? '/api/views' : 'https://ash-chi-nine.vercel.app/api/views'

// Share the initial request across StrictMode effects and component remounts.
let pageView: Promise<number | null> | undefined
let countedPath: string | undefined

async function requestViews(method: 'GET' | 'POST') {
  try {
    const response = await fetch(endpoint, { method, cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (!response.ok) return null
    const { views } = await response.json()
    return Number.isSafeInteger(views) && views >= 0 ? views as number : null
  } catch {
    return null
  }
}

export default function ViewCounter({ path = '/' }: { path?: string }) {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    function update(value: number | null) {
      if (active && value !== null) setCount(old => Math.max(old ?? 0, value))
    }
    function refresh() {
      if (!document.hidden) void requestViews('GET').then(update)
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) {
        pageView = requestViews('POST')
        void pageView.then(update)
      }
    }

    if (!pageView || countedPath !== path) {
      countedPath = path
      pageView = requestViews('POST')
    }
    void pageView.then(update)
    const timer = window.setInterval(refresh, 10000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', restore)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', restore)
    }
  }, [path])

  if (count === null) return null
  return (
    <span className="view-counter" title="Total page views">
      <FiEye aria-hidden="true" />
      <span key={count}>{count.toLocaleString('en-US')}</span>
      <span className="visually-hidden">{count === 1 ? ' page view' : ' page views'}</span>
    </span>
  )
}
