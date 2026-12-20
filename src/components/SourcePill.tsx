import { Popover } from '@base-ui/react/popover'
import './connected-popover.css'
import { useLayoutEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiBookOpen, FiFeather, FiImage, FiMusic } from 'react-icons/fi'
import type { Citation } from '../data/notebook'

const icons = { scripture: FiBookOpen, writing: FiFeather, art: FiImage, music: FiMusic }

export default function SourcePill({ citation }: { citation: Citation }) {
  const Icon = icons[citation.kind]
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const [popup, setPopup] = useState<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const button = trigger.current
    const reader = button?.closest('.reader-scroll')
    if (!open || !button || !reader || !popup) return

    // Never flip below the citation. Make room above it, then let the
    // positioner track the pill until it scrolls out of the reading area.
    const minTop = () => popup.offsetHeight + 20
    const needed = minTop() - button.getBoundingClientRect().top
    if (needed > 0) reader.scrollTop = Math.max(0, reader.scrollTop - needed)

    const follow = () => {
      const anchor = button.getBoundingClientRect()
      const bounds = reader.getBoundingClientRect()
      if (anchor.top + 1 < minTop() || anchor.bottom < bounds.top || anchor.top > bounds.bottom) {
        setOpen(false)
      }
    }
    reader.addEventListener('scroll', follow)
    window.addEventListener('resize', follow)
    return () => {
      reader.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
    }
  }, [open, popup])

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger ref={trigger} className="source-pill" data-kind={citation.kind}>
        <Icon aria-hidden="true" />
        <span>{citation.label}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="top"
          sideOffset={8}
          collisionPadding={12}
          collisionAvoidance={{ side: 'none', align: 'shift' }}
          className="source-positioner"
        >
          <Popover.Popup ref={setPopup} className="source-popover connected-popover" data-kind={citation.kind}>
            <Popover.Arrow className="popover-bridge" />
            <Popover.Title>{citation.source}</Popover.Title>
            <a
              className="source-action"
              href={citation.url}
              aria-label={`Open source in a new tab, ${citation.source}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              Open
              <FiArrowUpRight aria-hidden="true" />
            </a>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
