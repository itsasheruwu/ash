import { Dialog } from '@base-ui/react/dialog'
import { FaArrowUpRightFromSquare, FaGithub, FaXmark } from 'react-icons/fa6'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Project } from '../data/projects'

function ProjectDetailModal({ project }: { project: Project }) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="project-modal__backdrop" />
      <Dialog.Popup className="t-modal project-modal__panel">
        <Dialog.Close className="project-modal__close" aria-label="Close">
          <FaXmark aria-hidden="true" />
        </Dialog.Close>

        <div className="project-modal__header">
          <img
            className={cn(
              'project-modal__icon',
              project.id === 'vey-link' && 'logo-on-circle',
            )}
            src={project.iconSrc}
            alt=""
            width={56}
            height={56}
          />
          <div className="project-modal__titles">
            <Dialog.Title className="project-modal__name">
              {project.name}
            </Dialog.Title>
            <p className="project-modal__tagline">{project.tagline}</p>
          </div>
        </div>

        <Dialog.Description className="project-modal__description">
          {project.description}
        </Dialog.Description>

        <ul className="project-modal__tags" aria-label="Technologies">
          {project.tags.map((tag) => (
            <li key={tag} className="project-modal__tag">
              {tag}
            </li>
          ))}
        </ul>

        {project.githubUrl ? (
          <a
            className={cn(buttonVariants({ variant: 'outline' }), 'project-modal__github')}
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub aria-hidden="true" />
            View on GitHub
            <span className="visually-hidden"> (opens in new tab)</span>
          </a>
        ) : null}
        {project.siteUrl ? (
          <a
            className={cn(buttonVariants({ variant: 'outline' }), 'project-modal__github')}
            href={project.siteUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaArrowUpRightFromSquare aria-hidden="true" />
            Visit site
            <span className="visually-hidden"> (opens in new tab)</span>
          </a>
        ) : null}
      </Dialog.Popup>
    </Dialog.Portal>
  )
}

export default ProjectDetailModal
