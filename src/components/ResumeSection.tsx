import { profile } from '../data/profile'
import { useScrollReveal } from '../hooks/useScrollReveal'
import styles from './ResumeSection.module.css'

export default function ResumeSection() {
  const sectionRef = useScrollReveal<HTMLDivElement>()

  return (
    <section id="resume" className="section-border section-pad">
      <div className="container" ref={sectionRef}>
        <h2 className={styles.sectionLabel}>04 / Resume</h2>

        <p className={styles.statement}>
          Software engineer focused on backend systems, secrets infrastructure, and AI integrations — looking for a small, in-person team where I own a production platform end to end.
        </p>

        {profile.experience.length > 0 && (
          <div className={styles.experienceBlock}>
            <h3 className={styles.experienceHeading}>Experience</h3>
            {profile.experience.map((exp) => (
              <div key={exp.company} className={styles.experienceItem}>
                <div className={styles.experienceHeader}>
                  <span className={styles.experienceRole}>
                    {exp.title}
                  </span>
                  <span className={styles.experienceDates}>{exp.dates}</span>
                </div>
                <ul className={styles.experienceList}>
                  {exp.highlights.map((point) => (
                    <li key={point} className={styles.experienceHighlight}>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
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
          >
            View PDF <span>&rarr;</span>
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
