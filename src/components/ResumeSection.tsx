import { profile } from '../data/profile'
import { useScrollReveal } from '../hooks/useScrollReveal'
import styles from './ResumeSection.module.css'
import ScrambleText from './ScrambleText'
import RichText from './RichText'
import LinkArrow from './LinkArrow'

export default function ResumeSection() {
  const sectionRef = useScrollReveal<HTMLDivElement>()

  return (
    <section id="resume" className="section-border section-pad">
      <div className="container" ref={sectionRef}>
        <ScrambleText as="h2" className={styles.sectionLabel} text="04 / Resume" />

        <p className={styles.statement}>
          Software engineer focused on backend systems, secrets infrastructure, and AI integrations — looking for a small, in-person team where I own a production platform end to end.
        </p>

        {profile.experience.length > 0 && (
          <div className={styles.experienceBlock}>
            <h3 className={styles.experienceHeading}>Experience</h3>
            {profile.experience.map((exp) => (
              <article key={exp.company} className={styles.experienceItem}>
                <header className={styles.experienceMeta}>
                  <p className={styles.company}>{exp.company}</p>
                  <p className={styles.role}>
                    {exp.title}
                    {exp.team && <span className={styles.team}>{exp.team}</span>}
                  </p>
                  <p className={styles.experienceDates}>{exp.dates}</p>
                </header>
                <ul className={styles.highlights}>
                  {exp.highlights.map((h) => (
                    <li key={h.label} className={styles.highlight}>
                      <span className={styles.highlightLabel}>{h.label}</span>
                      <p className={styles.highlightText}>
                        <RichText text={h.text} />
                      </p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        <div className={styles.skillGroups}>
          {profile.skills.map((group) => (
            <div key={group.group} className={styles.group}>
              <h3 className={styles.groupTitle}>{group.group}</h3>
              <p className={styles.groupItems}>{group.items.join(', ')}</p>
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          <a
            href={profile.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.action}
            data-arrow
          >
            View PDF <LinkArrow external={false} />
          </a>
          <a
            href={profile.resumePdf}
            download
            className={styles.action}
          >
            Download PDF <span>&darr;</span>
          </a>
        </div>
      </div>
    </section>
  )
}
