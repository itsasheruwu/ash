import { Popover } from '@base-ui/react/popover'
import './connected-popover.css'
import { useState } from 'react'
import { FiCheck, FiCopy, FiMail } from 'react-icons/fi'

function ContactSection({ email }: { email: string }) {
  const [open, setOpen] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={next => {
      if (next) setCopyState('idle')
      setOpen(next)
    }}>
      <Popover.Trigger className="email-link">
        <FiMail aria-hidden="true" />
        Email me
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={8} collisionPadding={12} className="email-positioner">
          <Popover.Popup className="email-popup connected-popover">
            <Popover.Arrow className="popover-bridge" />
            <Popover.Title>{email}</Popover.Title>
            <button type="button" onClick={copyEmail}>
              {copyState === 'copied' ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
              <span aria-live="polite">{copyState === 'copied' ? 'Copied!' : 'Copy email'}</span>
            </button>
            {copyState === 'failed' && <p role="status">Couldn’t copy. Select the address above to copy it manually.</p>}
            <a href={`mailto:${email}`} onClick={() => setOpen(false)}>
              <FiMail aria-hidden="true" />
              Open in mail app
            </a>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

export default ContactSection
