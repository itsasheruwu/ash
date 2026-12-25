import { useLayoutEffect, useRef, useState } from 'react'
import {
  FaDiscord,
  FaGithub,
  FaInstagram,
  FaSpotify,
  FaThreads,
  FaThumbtack,
  FaTiktok,
  FaYoutube,
} from 'react-icons/fa6'
import { FiArrowUpRight, FiChevronRight } from 'react-icons/fi'
import { SiApplemusic, SiClaude, SiOpenai } from 'react-icons/si'
import type { IconType } from 'react-icons'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { SocialLink } from '../data/profile'

type SocialGridProps = {
  links: SocialLink[]
}

const iconMap: Record<SocialLink['id'], IconType> = {
  instagram: FaInstagram,
  chatgpt: SiOpenai,
  claude: SiClaude,
  github: FaGithub,
  spotify: FaSpotify,
  discord: FaDiscord,
  apple_music: SiApplemusic,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  threads: FaThreads,
}

type ProfileChoice = { handle?: string; url: string; isCal?: boolean }

function ProfileChooser({ link, Icon, profiles }: {
  link: SocialLink
  Icon: IconType
  profiles: ProfileChoice[]
}) {
  const [selected, setSelected] = useState<ProfileChoice | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const notice = useRef<HTMLParagraphElement>(null)
  const Prompt = selected ? 'p' : DialogDescription
  const Notice = selected ? DialogDescription : 'p'
  const option = cn(buttonVariants({ variant: 'outline' }), 'profile-option')

  useLayoutEffect(() => {
    if (selected) notice.current?.focus()
    else trigger.current?.focus()
  }, [selected])

  return (
    <>
      <DialogHeader>
        <span className={`card-icon card-icon--${link.id}`} aria-hidden="true">
          <Icon />
        </span>
        <DialogTitle>{selected?.handle ?? link.label}</DialogTitle>
      </DialogHeader>
      <div className="profile-steps">
        <div className="profile-step" inert={!!selected} aria-hidden={!!selected}>
          <Prompt>Which profile would you like to open?</Prompt>
          {profiles.map(profile => profile.isCal ? (
            <button
              type="button"
              key={profile.url}
              className={option}
              onClick={event => {
                trigger.current = event.currentTarget
                setSelected(profile)
              }}
            >
              {profile.handle}
              <FiChevronRight aria-hidden="true" />
            </button>
          ) : (
            <a key={profile.url} className={option} href={profile.url} target="_blank" rel="noopener noreferrer">
              {profile.handle}
              <FiArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </div>
        {profiles.some(profile => profile.isCal) && (
          <div className="profile-step profile-notice" inert={!selected} aria-hidden={!selected}>
            <Notice ref={notice} tabIndex={-1}>
              If you’re blocked on this account, it’s nothing personal! I just don’t want it getting recommended to people I know :)
            </Notice>
            <button type="button" className={option} onClick={() => setSelected(null)}>
              Go back
            </button>
            <a className={cn(buttonVariants(), 'profile-option')} href={selected?.url} target="_blank" rel="noopener noreferrer">
              Proceed <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </>
  )
}

function SocialGrid({ links }: SocialGridProps) {
  const orderedLinks = [...links].sort((a, b) => {
    if (a.primary && !b.primary) return -1
    if (!a.primary && b.primary) return 1
    return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
  })

  return (
    <div className="social-grid">
      {orderedLinks.map((link) => {
        const Icon = iconMap[link.id]
        const additional = link.additionalProfiles ?? []
        const hasProfileChooser = link.status === 'active' && link.url && additional.length > 0
        const subtitle = hasProfileChooser
          ? `${link.handle} + ${additional.length} more`
          : link.handle

        const cardContent = (
          <>
            <div className={`card-icon card-icon--${link.id}`} aria-hidden="true">
              <Icon />
            </div>
            <div className="card-copy">
              <h3>{link.label}</h3>
              <p>{subtitle ?? (link.status === 'coming_soon' ? 'Coming Soon' : 'Live now')}</p>
            </div>
            {link.status === 'coming_soon' ? (
              <Badge
                variant="outline"
                className="h-5 shrink-0 uppercase tracking-wide text-muted-foreground"
              >
                Coming Soon
              </Badge>
            ) : hasProfileChooser ? (
              <span className="social-card__chooser-cue" aria-hidden="true">
                <FiChevronRight />
              </span>
            ) : link.primary ? (
              <span className="social-card__pin" aria-hidden="true">
                <FaThumbtack />
              </span>
            ) : (
              <FiArrowUpRight className="social-card__arrow" aria-hidden="true" />
            )}
          </>
        )

        if (hasProfileChooser && link.url) {
          const profiles = [{ handle: link.handle, url: link.url }, ...additional]
          return (
            <Dialog key={link.id}>
              <DialogTrigger
                type="button"
                className={cn('social-card', link.primary && 'social-card--primary')}
                aria-label={link.primary ? `Open ${link.label} (pinned)` : `Open ${link.label}`}
                aria-haspopup="dialog"
              >
                {cardContent}
                <span className="visually-hidden">
                  Choose which profile to open. Opens {link.label} in a new tab.
                </span>
              </DialogTrigger>
              <DialogContent className="profile-dialog">
                <ProfileChooser link={link} Icon={Icon} profiles={profiles} />
              </DialogContent>
            </Dialog>
          )
        }

        if (link.status === 'active' && link.url) {
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn('social-card', link.primary && 'social-card--primary')}
              aria-label={link.primary ? `Open ${link.label} (pinned)` : `Open ${link.label}`}
            >
              {cardContent}
              <span className="visually-hidden">(opens in new tab)</span>
            </a>
          )
        }

        return (
          <article
            key={link.id}
            className="social-card social-card--coming-soon"
            aria-label={`${link.label} coming soon`}
          >
            {cardContent}
          </article>
        )
      })}
    </div>
  )
}

export default SocialGrid
