import { Fragment } from 'react';
import { LiveText } from '@/features/live-data/LiveText';
import { CONTACT } from '@/content/profile';
import { README_INTRO, README_SECTIONS, README_TITLE } from '@/content/readme';
import styles from '@/features/windows/Window.module.css';

/** The full README behind the short About section. */
export function ReadmeWindow() {
  return (
    <>
      <div className={styles.category}>~/README.md</div>
      <h3>{README_TITLE}</h3>
      <p>{README_INTRO}</p>
      {README_SECTIONS.map((section) => (
        <Fragment key={section.heading}>
          <h5>{section.heading}</h5>
          {section.items && (
            <ul>
              {section.items.map((item) => (
                <li key={item.lead}>
                  <b>{item.lead}</b> <LiveText text={item.text} />
                </li>
              ))}
            </ul>
          )}
          {section.paragraphs?.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </Fragment>
      ))}
      <h5>## Contact</h5>
      <div className="row">
        <a className="btn w" href={`mailto:${CONTACT.email}`}>
          {CONTACT.email}
        </a>
        <a className="btn" href={CONTACT.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <a className="btn" href={CONTACT.linkedin} target="_blank" rel="noopener">
          LinkedIn ↗
        </a>
      </div>
    </>
  );
}
