import { siteApi } from '../lib/siteApi'
import { useEffect, useState } from 'react'
import { FiEye } from 'react-icons/fi'

const endpoint = `${siteApi}/views`

// Share the initial request across StrictMode effects and component remounts.
let pageView: Promise<number | null> | undefined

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

export default function ViewCounter() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    function update(value: number | null) {
      if (active && value !== null) setCount(old => Math.max(old ?? 0, value))
    }
    let stream: EventSource | undefined
    let retry: number | undefined
    function disconnect() {
      stream?.close()
      stream = undefined
      window.clearTimeout(retry)
    }
    function connect() {
      disconnect()
      if (document.hidden || !active) return
      if (typeof EventSource === 'undefined') {
        void requestViews('GET').then(update)
        retry = window.setTimeout(connect, 3000)
        return
      }
      const source = new EventSource(endpoint)
      stream = source
      source.onmessage = event => {
        const value = Number(event.data)
        if (source === stream && Number.isSafeInteger(value) && value >= 0) update(value)
      }
      source.onerror = () => {
        if (source !== stream) return
        disconnect()
        void requestViews('GET').then(update)
        retry = window.setTimeout(connect, 1500)
      }
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) connect()
    }

    pageView ??= requestViews('POST')
    void pageView.then(update)
    connect()
    window.addEventListener('pagehide', disconnect)
    document.addEventListener('visibilitychange', connect)
    window.addEventListener('pageshow', restore)
    return () => {
      active = false
      disconnect()
      window.removeEventListener('pagehide', disconnect)
      document.removeEventListener('visibilitychange', connect)
      window.removeEventListener('pageshow', restore)
    }
  }, [])

  if (count === null) return null
  return (
    <span className="view-counter" title="Total page views">
      <FiEye aria-hidden="true" />
      <span key={count}>{count.toLocaleString('en-US')}</span>
      <span className="visually-hidden">{count === 1 ? ' page view' : ' page views'}</span>
    </span>
  )
}
