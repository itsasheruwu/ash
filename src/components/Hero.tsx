import { siteApi } from '../lib/siteApi'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FiInfo } from 'react-icons/fi'
import type { ProfileConfig } from '../data/profile'

type HeroProps = {
  profile: ProfileConfig
}

function publicAssetUrl(relativePath: string): string {
  const p = relativePath.replace(/^\//, '')
  return `${import.meta.env.BASE_URL}${p}`
}

function HeroTitle({
  heading,
  aliases,
}: {
  heading: string
  aliases?: string[]
}) {
  const slot = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(null)
  const [open, setOpen] = useState(false)

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }, [])

  const scheduleClose = useCallback(() => {
    cancelClose()
    closeTimer.current = setTimeout(() => setOpen(false), 200)
  }, [cancelClose])

  const reveal = useCallback(() => {
    cancelClose()
    setOpen(true)
  }, [cancelClose])

  useEffect(() => () => cancelClose(), [cancelClose])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !slot.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const list = aliases?.filter(Boolean) ?? []
  const showTrigger = list.length > 0

  return (
    <div className="hero-title">
      <div className="hero-title__cluster">
        <h1>{heading}</h1>
        {showTrigger ? (
          <div
            ref={slot}
            className="hero-title__alias-slot"
            onMouseEnter={reveal}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              className="hero-title__alias-trigger"
              aria-label="Other names and aliases"
              aria-expanded={open}
              aria-describedby={open ? 'hero-alias-popover' : undefined}
              onClick={reveal}
              onFocus={reveal}
              onBlur={scheduleClose}
            >
              <FiInfo aria-hidden="true" />
            </button>
            {open ? (
              <div
                id="hero-alias-popover"
                role="tooltip"
                className="hero-title__alias-popover"
              >
                <span className="hero-title__alias-popover-label">Aliases</span>
                <ul className="hero-title__alias-list">
                  {list.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function HeroAvatar({profile}: HeroProps) {
  const [ready, setReady] = useState(false)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) setRevision(Date.now())
    }
    const timer = window.setInterval(refresh, 15 * 60_000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div className="avatar avatar--photo">
      <img className="avatar__img avatar__img--base" alt={`${profile.displayName} profile photo`}
        src={publicAssetUrl(profile.avatarSrc || 'tiktok-avatar.jpg')} width={320} height={320} fetchPriority="high" />
      <img className={`avatar__img avatar__img--live${ready ? ' is-ready' : ''}`}
        src={revision ? `${siteApi}/tiktok-avatar?v=${revision}` : `${siteApi}/tiktok-avatar`}
        alt="" aria-hidden="true" width={320} height={320} decoding="async"
        onLoad={() => setReady(true)} onError={() => setReady(false)} />
    </div>
  )
}

function Hero({ profile }: HeroProps) {
  return (
    <div className="hero">
      <HeroAvatar profile={profile} />
      <div className="hero-copy">
        <HeroTitle heading={profile.displayName} aliases={profile.aliases} />
        {profile.tagline ? <p className="tagline hero-tagline">{profile.tagline}</p> : null}
        {profile.quote ? (
          <figure className="hero-quote">
            <blockquote className="hero-quote__body">
              <p className="hero-quote__text">“{profile.quote}”</p>
            </blockquote>
          </figure>
        ) : null}
      </div>
    </div>
  )
}

export default Hero
