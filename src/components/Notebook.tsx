import { siteApi } from '../lib/siteApi'
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi'
import SourcePill from './SourcePill'
import { notebook, type Block, type Page } from '../data/notebook'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog'
import ReflectionArt from './ReflectionArt'
import { useEffect, useRef, useState, type MouseEventHandler } from 'react'
import '@fontsource-variable/caveat'
import './notebook.css'

function Stars() {
  return (
    <svg className="ink-stars" viewBox="0 0 58 44" aria-hidden="true">
      <path d="M19 4Q19 23 4 25Q18 24 20 40Q21 24 34 22Q20 22 19 4ZM42 1q1 11-8 13 9 0 10 10 0-10 9-12Q44 13 42 1Z" />
    </svg>
  )
}

function Paragraph({ block }: { block: Block }) {
  if (typeof block === 'string') return <p>{block}</p>
  if ('heading' in block) return <h3>{block.heading}</h3>
  if ('verse' in block) {
    return (
      <blockquote>
        <SourcePill citation={block.verse} />
        <p>{block.quote}</p>
      </blockquote>
    )
  }
  return (
    <p>
      {block.map((part, i) => typeof part === 'string' ? part : <SourcePill key={i} citation={part} />)}
    </p>
  )
}

function Scrap({ page, views, onRead }: { page: Page; views?: number; onRead: () => void }) {
  const reader = useRef<HTMLElement>(null)
  const { title, paper, excerpt, date, byline } = page
  const count = views == null ? '' : views.toLocaleString('en-US') + (views === 1 ? ' view' : ' views')
  const credit = <><span>{date}</span>{byline && <> · <span>{byline}</span></>}{count && <span style={{ whiteSpace: 'nowrap' }}> · {count}</span>}</>
  return (
    <Dialog onOpenChange={open => { if (open) onRead() }}>
      <DialogTrigger className={`scrap scrap-${paper}`} aria-description={count} aria-label={byline ? `Read ${title} by ${byline}` : `Read ${title}`}>
        <span className="scrap-date">{credit}</span>
        <span className="scrap-title">{title}</span>
        <span className="scrap-copy">{excerpt}</span>
        <ReflectionArt paper={paper} />
        <FiArrowUpRight className="scrap-open" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className={`page-reader reader-${paper}`} initialFocus={reader}>
        <article ref={reader} className="reader-scroll" tabIndex={0} aria-label={title}>
          <header>
            <ReflectionArt paper={paper} />
            <DialogDescription>{credit}</DialogDescription>
            <DialogTitle>{title}</DialogTitle>
          </header>
          {page.blocks.map((block, i) => <Paragraph key={i} block={block} />)}
        </article>
      </DialogContent>
    </Dialog>
  )
}

async function loadViews(setTotals: React.Dispatch<React.SetStateAction<Record<string, number>>>, id?: string) {
  try {
    const response = await fetch(id ? `${siteApi}/reflection-views?id=` + encodeURIComponent(id) : `${siteApi}/reflection-views`,
      { method: id ? 'POST' : 'GET', keepalive: !!id })
    if (!response.ok) return
    const data = await response.json()
    setTotals(previous => {
      const next = { ...previous }
      // A slow initial read must never undo a more recent open.
      for (const { id } of notebook) {
        if (Number.isSafeInteger(data[id])) next[id] = Math.max(previous[id] ?? 0, data[id])
      }
      return next
    })
  } catch {
    // Reading stays available even when the counter is offline.
  }
}

export default function Notebook({ navigate }: { navigate: MouseEventHandler<HTMLAnchorElement> }) {
  const [totals, setTotals] = useState<Record<string, number>>({})

  useEffect(() => { void loadViews(setTotals) }, [])

  return (
    <>
      <a className="notebook-home" href="./" onClick={navigate}><FiArrowLeft aria-hidden="true" /> Back to Ash</a>
      <main>
        <header>
          <h1>
            <Stars />
            Reflections
            <svg className="ink-line" viewBox="0 0 240 20" aria-hidden="true">
              <path d="M3 13Q89 -2 235 8Q121 6 67 17" />
            </svg>
          </h1>
        </header>
        <div className="scraps">
          {notebook.map(page => <Scrap key={page.id} page={page} views={totals[page.id]} onRead={() => void loadViews(setTotals, page.id)} />)}
        </div>
      </main>
    </>
  )
}
