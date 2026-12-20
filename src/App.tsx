import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { FiArrowDown } from 'react-icons/fi'
import ContactSection from './components/ContactSection'
import ExtrasSection from './components/ExtrasSection'
import Footer from './components/Footer'
import Hero from './components/Hero'
import ProjectsSection from './components/ProjectsSection'
import Notebook from './components/Notebook'
import Skyline from './components/Skyline'
import SocialGrid from './components/SocialGrid'
import CornerTagAudio from './components/CornerTagAudio'
import SpotifyStatusPill from './components/SpotifyStatusPill'
import { profile } from './data/profile'

const cameraDuration = 1680

function isReflections() {
  const query = new URLSearchParams(window.location.search)
  return query.has('reflections') || query.has('notebook')
}

function App() {
  const [reading, setReading] = useState(isReflections)
  const [outgoingY, setOutgoingY] = useState<number | null>(null)
  const [visited, setVisited] = useState(reading)
  const [paused, setPaused] = useState(false)
  const positions = useRef({ home: 0, reflections: 0 })
  const active = useRef(reading)
  const destinationY = useRef<number | null>(null)

  function changePage(next: boolean, restore: boolean) {
    if (active.current === next) return
    positions.current[active.current ? 'reflections' : 'home'] = window.scrollY
    destinationY.current = next ? (restore ? positions.current.reflections : 0) : positions.current.home
    active.current = next
    setVisited(true)
    setOutgoingY(window.scrollY)
    setReading(next)
  }

  useEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const onPop = () => changePage(isReflections(), true)
    window.addEventListener('popstate', onPop)
    return () => {
      history.scrollRestoration = previous
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  useLayoutEffect(() => {
    if (destinationY.current === null) return
    // Cancel any in-progress smooth anchor scroll, even at the target offset.
    window.scrollTo({ top: destinationY.current, behavior: 'instant' })
    destinationY.current = null
    document.querySelector<HTMLElement>(reading ? '.notebook-home' : '.reflections-link')
      ?.focus({ preventScroll: true })
  }, [reading])

  const traveling = outgoingY !== null
  useEffect(() => {
    if (!traveling) return
    const skip = paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setOutgoingY(null), skip ? 0 : cameraDuration + 50)
    return () => window.clearTimeout(timer)
  }, [reading, traveling, paused])

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (reading && history.state?.fromProfile) {
      history.back()
      return
    }
    history.pushState({ fromProfile: !reading }, '', event.currentTarget.href)
    changePage(!reading, false)
  }

  return (
    <div
      className="app-shell"
      id="top"
      style={{ '--camera-time': `${cameraDuration}ms` } as CSSProperties}
      data-reading={reading}
      data-traveling={traveling}
      data-visited={visited}
      data-paused={paused}
    >
      {reading && <title>Reflections by Ash</title>}
      <Skyline notebook={reading} paused={paused} onToggle={() => setPaused(!paused)} />
      <div className="scene-page home-page" inert={reading} style={reading ? { top: -(outgoingY ?? 0) } : undefined}>
        {(!reading || traveling) && <Home navigate={navigate} />}
      </div>
      <div className="scene-page notebook" inert={!reading} style={!reading ? { top: -(outgoingY ?? 0) } : undefined}>
        {(reading || traveling) && <Notebook navigate={navigate} />}
      </div>
    </div>
  )
}

function Home({ navigate }: { navigate: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SpotifyStatusPill className="spotify-status-pill--fixed-corner" />
      <main className="site-main">
        <div className="profile">
          <header className="site-header">
            <Hero profile={profile} />
          </header>
          <section className="links" id="main-content" aria-labelledby="links-heading">
            <h2 id="links-heading" className="visually-hidden">Links</h2>
            <SocialGrid links={profile.links} />
            <ExtrasSection items={profile.extras} />
          </section>
          <div className="profile-actions">
            <ContactSection email={profile.email} />
            <a className="reflections-link" href="?reflections" onClick={navigate}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M4 21V11a8 8 0 0 1 16 0v10M2 21h20M12 3v18M4 11h16" />
              </svg>
              Reflections
            </a>
            <a href="#projects">
              Projects <FiArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>
        <ProjectsSection />
      </main>

      <Footer displayName={profile.displayName} />
      <CornerTagAudio />
    </>
  )
}

export default App
