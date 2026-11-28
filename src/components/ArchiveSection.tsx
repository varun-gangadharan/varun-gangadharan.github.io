import { useLayoutEffect, useRef, useState } from 'react'
import { projects, allTags } from '../data/projects'
import type { Project } from '../data/projects'
import { useScrollReveal } from '../hooks/useScrollReveal'
import styles from './ArchiveSection.module.css'
import ScrambleText from './ScrambleText'
import LinkArrow from './LinkArrow'
import RichText from './RichText'

function ProjectRow({ project, isOpen, onToggle }: { project: Project; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className={`${styles.row} ${isOpen ? styles.open : ''}`}>
      <button
        className={styles.rowHeader}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`project-${project.id}`}
      >
        <span className={styles.rowId}>{project.id}</span>
        <span className={styles.rowTitle}>{project.title}</span>
        <span className={styles.rowCategory}>{project.category}</span>
        <span className={styles.rowYear}>{project.year}</span>
        <span className={styles.rowArrow} aria-hidden="true" />
      </button>

      <div
        id={`project-${project.id}`}
        className={styles.rowDetail}
        role="region"
        aria-hidden={!isOpen}
      >
        <div className={styles.detailInner}>
          <p className={styles.summary}><RichText text={project.summary} /></p>
          <div className={styles.stack}>
            {project.stack.map((s, i) => (
              <span key={s} className={styles.stackItem} style={{ '--i': i } as React.CSSProperties}>
                {s}
              </span>
            ))}
          </div>
          <div className={styles.links}>
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.projectLink}
                data-arrow
              >
                {link.label}
                <LinkArrow external={link.url.startsWith('http')} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ArchiveSection() {
  const sectionRef = useScrollReveal<HTMLDivElement>()
  const [activeTag, setActiveTag] = useState('All')
  const [openId, setOpenId] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const filterRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null)

  // The active-filter outline slides between tags rather than jumping.
  useLayoutEffect(() => {
    const measure = () => {
      const el = filterRefs.current[activeTag]
      if (el) setPill({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [activeTag])

  const filtered = activeTag === 'All'
    ? projects
    : projects.filter((p) => p.tags.includes(activeTag))
  const featured = filtered.filter((project) => project.featured)
  const moreProjects = filtered.filter((project) => !project.featured)
  const visibleProjects = showAll ? filtered : (featured.length > 0 ? featured : filtered)

  return (
    <section id="archive" className={`section-border section-pad`}>
      <div className="container" ref={sectionRef}>
        <div className={styles.header}>
          <div className={styles.headerCopy}>
            <ScrambleText as="h2" className={styles.sectionLabel} text="02 / Projects" />
          </div>
          <div className={styles.headerControls}>
            <div className={styles.filters}>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  ref={(el) => {
                    filterRefs.current[tag] = el
                  }}
                  aria-pressed={activeTag === tag}
                  className={`${styles.filter} ${activeTag === tag ? styles.filterActive : ''}`}
                  onClick={() => {
                    setActiveTag(tag)
                    setOpenId(null)
                    setShowAll(false)
                  }}
                >
                  {tag}
                </button>
              ))}
              {pill && (
                <span
                  className={styles.filterPill}
                  style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }}
                  aria-hidden="true"
                />
              )}
            </div>

            {moreProjects.length > 0 && (
              <button
                className={styles.expandButton}
                onClick={() => {
                  setShowAll((value) => !value)
                  setOpenId(null)
                }}
                aria-expanded={showAll}
              >
                {showAll ? 'Show fewer' : `Show ${moreProjects.length} more`}
              </button>
            )}
          </div>
        </div>

        <div className={styles.list}>
          {visibleProjects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              isOpen={openId === project.id}
              onToggle={() => setOpenId(openId === project.id ? null : project.id)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
