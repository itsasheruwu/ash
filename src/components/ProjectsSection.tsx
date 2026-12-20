import { useEffect, useRef, useState } from 'react'
import { Collapsible } from '@base-ui/react/collapsible'
import { Dialog } from '@base-ui/react/dialog'
import { FaChevronDown } from 'react-icons/fa6'
import { SiClaude, SiOpenai } from 'react-icons/si'
import type { IconType } from 'react-icons'
import { cn } from '@/lib/utils'
import { AvatarGroup } from './AvatarGroup'
import { codingLanguages, devTools, type DevTool } from '../data/developer'
import { projects } from '../data/projects'
import ProjectDetailModal from './ProjectDetailModal'

const toolIconMap: Record<DevTool['id'], IconType> = {
  chatgpt: SiOpenai,
  claude: SiClaude,
}

function renderPriceDetail(tool: DevTool) {
  const detail = tool.priceDetail
  if (!detail) return null

  const link = tool.priceDetailLink
  if (!link) return detail

  const index = detail.indexOf(link.label)
  if (index === -1) return detail

  return (
    <>
      {detail.slice(0, index)}
      <a
        className="projects-section__tool-detail-link"
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {link.label}
      </a>
      {detail.slice(index + link.label.length)}
    </>
  )
}

function ProjectsSection() {
  const panelRef = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(() => typeof IntersectionObserver === 'undefined')
  const [expandedToolPriceId, setExpandedToolPriceId] = useState<DevTool['id'] | null>(null)

  useEffect(() => {
    const node = panelRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setRevealed(true)
        observer.disconnect()
      }
    }, { rootMargin: '40px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <div
        ref={panelRef}
        className="t-panel-slide projects-section__panel"
        data-open={revealed}
        onFocusCapture={() => setRevealed(true)}
      >
        <div className={cn('t-stagger projects-section__intro', revealed && 'is-shown')}>
          <h2 id="projects-heading" className="t-stagger-line t-stagger-line--1 projects-section__title">
            Development Projects
          </h2>
          <p className="t-stagger-line t-stagger-line--2 projects-section__subtitle">
            Projects I&apos;ve shipped and maintain.
          </p>
        </div>

        <AvatarGroup
          className="projects-grid"
          items={[...projects]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((project) => (
              <Dialog.Root key={project.id}>
                <span className="t-tt-wrap">
                  <Dialog.Trigger
                    type="button"
                    className="t-tt-trigger projects-grid__avatar-btn"
                    aria-label={`View details for ${project.name}`}
                    aria-describedby={`project-tt-${project.id}`}
                  >
                    <img
                      className={cn(
                        'projects-grid__avatar-img',
                        project.id === 'vey-link' && 'logo-on-circle',
                        project.id === 'veo' && 'veo-avatar',
                      )}
                      src={project.iconSrc}
                      alt=""
                      width={48}
                      height={48}
                      loading="lazy"
                    />
                  </Dialog.Trigger>
                  <span className="t-tt" id={`project-tt-${project.id}`} role="tooltip">
                    {project.name}
                  </span>
                </span>
                <ProjectDetailModal project={project} />
              </Dialog.Root>
            ))}
        />

        <div className="projects-section__meta">
          <div className="projects-section__languages">
            <h3 className="projects-section__meta-label">Languages</h3>
            <ul className="projects-section__language-list" aria-label="Programming languages">
              {codingLanguages.map((language) => (
                <li key={language} className="projects-section__language">
                  {language}
                </li>
              ))}
            </ul>
          </div>

          <Collapsible.Root className="projects-section__tools">
            <h3 className="projects-section__meta-label">
              <Collapsible.Trigger className="projects-section__tools-trigger">
                Tools
                <FaChevronDown className="projects-section__tools-chev" aria-hidden="true" />
              </Collapsible.Trigger>
            </h3>
            <Collapsible.Panel className="projects-section__tools-panel">
              <ul className="projects-section__tools-list" aria-label="Development tools">
                {devTools.map((tool) => {
                  const Icon = toolIconMap[tool.id]
                  const priceExpanded = expandedToolPriceId === tool.id
                  return (
                    <li key={tool.id} className="projects-section__tool">
                      <span className="projects-section__tool-icon" aria-hidden="true">
                        <Icon />
                      </span>
                      <div className="projects-section__tool-row">
                        <span className="projects-section__tool-name">{tool.name}</span>
                        {tool.priceDetail ? (
                          <button
                            type="button"
                            className="projects-section__tool-price projects-section__tool-price--button"
                            aria-expanded={priceExpanded}
                            onClick={() =>
                              setExpandedToolPriceId((current) =>
                                current === tool.id ? null : tool.id,
                              )
                            }
                          >
                            {tool.priceLabel}
                          </button>
                        ) : (
                          <span className="projects-section__tool-price">{tool.priceLabel}</span>
                        )}
                      </div>
                      {tool.priceDetail && priceExpanded ? (
                        <p className="projects-section__tool-detail">{renderPriceDetail(tool)}</p>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </Collapsible.Panel>
          </Collapsible.Root>
        </div>
      </div>
    </section>
  )
}

export default ProjectsSection
