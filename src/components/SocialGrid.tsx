import {
  FaDiscord,
  FaInstagram,
  FaSpotify,
  FaThreads,
  FaThumbtack,
  FaTiktok,
  FaYoutube,
} from 'react-icons/fa6'
import { FiArrowUpRight, FiChevronRight } from 'react-icons/fi'
import { SiApplemusic, SiOpenai } from 'react-icons/si'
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
  spotify: FaSpotify,
  discord: FaDiscord,
  apple_music: SiApplemusic,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  threads: FaThreads,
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
                <DialogHeader>
                  <span className={`card-icon card-icon--${link.id}`} aria-hidden="true">
                    <Icon />
                  </span>
                  <DialogTitle>{link.label}</DialogTitle>
                  <DialogDescription>Which profile would you like to open?</DialogDescription>
                </DialogHeader>
                {profiles.map(({ handle, url }) => (
                  <a
                    key={url}
                    className={cn(buttonVariants({ variant: 'outline' }), 'profile-option')}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {handle}
                    <FiArrowUpRight aria-hidden="true" />
                  </a>
                ))}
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
