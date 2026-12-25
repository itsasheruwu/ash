import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi'
import SourcePill from './SourcePill'
import { notebook, type Block, type Page } from '../data/notebook'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog'
import ReflectionArt from './ReflectionArt'
import { useRef, type MouseEventHandler } from 'react'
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

function Scrap({ page }: { page: Page }) {
  const reader = useRef<HTMLElement>(null)
  const { title, paper, excerpt, date, byline } = page
  const credit = <><span>{date}</span>{byline && <> · <span>{byline}</span></>}</>
  return (
    <Dialog>
      <DialogTrigger className={`scrap scrap-${paper}`} aria-label={byline ? `Read ${title} by ${byline}` : `Read ${title}`}>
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

export default function Notebook({ navigate }: { navigate: MouseEventHandler<HTMLAnchorElement> }) {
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
          {notebook.map(page => <Scrap key={page.title} page={page} />)}
        </div>
      </main>
    </>
  )
}
