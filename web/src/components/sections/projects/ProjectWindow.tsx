import { Chips } from '@/components/ui/Chips';
import { LiveText } from '@/features/live-data/LiveText';
import type { Project } from '@/content/projects';
import { ProjectScreens } from './ProjectScreens';
import { STATUS_COLOR } from './statusColor';
import styles from '@/features/windows/Window.module.css';

/** Generic window for a project: status, description, screenshot, sections, tech and links. */
export function ProjectWindow({ project: p }: { project: Project }) {
  const title = p.title ?? p.name;
  const sections = p.sections ?? [];
  return (
    <>
      <div className={styles.projectOverview}>
        <div className={styles.projectIntro} data-layout={p.mediaLayout}>
          <div className={styles.projectCopy}>
            <div className={styles.category}>
              ~/projects/{p.id} · <span style={{ color: STATUS_COLOR[p.status] }}>● {p.status}</span>
            </div>
            <h3>{title}</h3>
            <p>{p.description}</p>
          </div>
          {p.mediaLayout !== 'hidden' && <ProjectScreens project={p} />}
        </div>
      </div>
      <div className={sections.length > 1 ? styles.cols : undefined}>
        {sections.map((s) => (
          <div key={s.title}>
            <h5>{s.title}</h5>
            <ul>
              {s.items.map((item) => (
                <li key={item}>
                  <LiveText text={item} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Chips items={p.tech ?? []} />
      <div className="row">
        {p.href && (
          <a className="btn w" href={p.href} target="_blank" rel="noopener">
            Open app ↗
          </a>
        )}
        <a className={`btn${p.href ? '' : ' w'}`} href={p.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        {p.links?.map((l) => (
          <a key={l.href} className="btn" href={l.href} target="_blank" rel="noopener">
            {l.label}
          </a>
        ))}
      </div>
    </>
  );
}
