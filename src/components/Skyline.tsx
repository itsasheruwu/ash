import { useEffect, useRef, useState } from 'react'
import { FiCheck, FiPause, FiPlay, FiShare } from 'react-icons/fi'
import './skyline.css'

// Positions are relative to the artwork so the glints stay on their stars.
const glints = [[27.1, 13.9], [37.7, 7.5], [57.1, 4.8], [71.5, 6.4], [92.9, 5.1], [21.9, 16.5]]

function RooftopCat() {
  const [pets, setPets] = useState(0)
  return (
    <button
      type="button"
      className="rooftop-cat"
      aria-label="Pet the rooftop cat"
      onClick={() => setPets((count) => count + 1)}
    >
      {pets > 0 && (
        <svg key={pets} viewBox="0 0 11 10" aria-hidden="true">
          <path fill="#ff839b" d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z" />
          <path fill="#fff2df" d="M1 3h1V2h2v1H2v1H1Z" />
        </svg>
      )}
      <span role="status" className="visually-hidden">{pets > 0 && 'Purr!'}</span>
    </button>
  )
}

function ShareButton() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 2500)
    return () => window.clearTimeout(timer)
  }, [message])

  async function share() {
    const url = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content
      || new URL(import.meta.env.BASE_URL, window.location.origin).href
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setMessage('Link copied')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setMessage('Couldn’t share link')
    }
  }

  return (
    <div className="share">
      <button type="button" aria-label="Share profile" title="Share profile" onClick={share}>
        {message === 'Link copied' ? <FiCheck /> : <FiShare />}
      </button>
      <span role="status">{message}</span>
    </div>
  )
}

export default function Skyline() {
  const scene = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const node = scene.current
    if (!node || paused || !window.matchMedia) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const update = () => {
      frame = 0
      // Finish the transition as the project section arrives. Opening Tools
      // below that point shouldn't change the time of day.
      const distance = Math.min(window.innerHeight * 0.8, 720)
      const progress = reduced.matches ? 0 : Math.max(0, Math.min(1, window.scrollY / distance))
      node.style.setProperty('--night', String(progress))
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [paused])

  const action = paused ? 'Resume scenery' : 'Pause scenery'
  return (
    <>
      <div className="skyline" ref={scene} data-paused={paused}>
        <div className="skyline__view">
          <img src={`${import.meta.env.BASE_URL}dusk.webp`} fetchPriority="high" alt="" />
          <img src={`${import.meta.env.BASE_URL}midnight.webp`} fetchPriority="low" alt="" />
          {glints.map(([x, y], index) => (
            <i
              className="glint"
              key={x}
              style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${index * 1.4}s` }}
            />
          ))}
          <i className="meteor" />
          <i className="tower-light" />
          <RooftopCat />
        </div>
        <div className="skyline__lights" aria-hidden="true" />
      </div>
      <div className="scene-actions">
        <button
          type="button"
          className="motion-toggle"
          onClick={() => setPaused(!paused)}
          title={action}
          aria-label={action}
        >
          {paused ? <FiPlay /> : <FiPause />}
        </button>
        <ShareButton />
      </div>
    </>
  )
}
