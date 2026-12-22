'use client';

import { useRef, useState, type ReactNode } from 'react';
import { SectionPlaceholder } from '@/features/windows/SectionPlaceholder';
import { StarIcon } from '@/components/ui/StarIcon';
import { WindowLights } from '@/components/ui/WindowLights';
import { FEATURED, LEARNING_PROJECTS, MAIN_PROJECTS, PROJECTS, type Project } from '@/content/projects';
import { windowKeyFor } from '@/features/windows/keys';
import { WindowResize, useEmbeddedWindowSize } from '@/features/windows/WindowResize';
import { useSectionWindow } from '@/features/windows/useSectionWindow';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import styles from './Finder.module.css';
import { STATUS_COLOR } from './statusColor';

const TITLE = 'projects · Finder';

type Filter = 'all' | 'feat' | Project['tag'];

const matches = (p: Project, f: Filter) => f === 'all' || (f === 'feat' ? FEATURED.has(p.id) : p.tag === f);

const FILTERS: { id: Filter; label: ReactNode; dot?: string; group: 'Favourites' | 'Tags' }[] = [
  { id: 'all', label: 'All projects', group: 'Favourites' },
  {
    id: 'feat',
    label: (
      <span className={styles.starLabel}>
        <StarIcon label="featured" />
        Featured
      </span>
    ),
    group: 'Favourites',
  },
  { id: 'java', label: 'Java', dot: 'var(--red)', group: 'Tags' },
  { id: 'web', label: 'Web', dot: 'var(--blue)', group: 'Tags' },
  { id: 'php', label: 'PHP', dot: 'var(--purple)', group: 'Tags' },
  { id: 'game', label: 'Games', dot: 'var(--ok)', group: 'Tags' },
];

/** macOS Finder-style project browser: tag filters, a list, and a collapsible learning/ folder. */
export function Finder() {
  const { open: openWindow } = useWindowActions();
  const { minimised, full, setFull, minimise } = useSectionWindow('finder', TITLE);
  const windowRef = useRef<HTMLDivElement>(null);
  const size = useEmbeddedWindowSize();
  const [filter, setFilter] = useState<Filter>('all');
  const [folderOpen, setFolderOpen] = useState(false);
  // remembers whether the folder was open in "All projects", which reopens in that state
  const [folderOpenInAll, setFolderOpenInAll] = useState(false);

  const main = MAIN_PROJECTS.filter((p) => matches(p, filter));
  const learning = LEARNING_PROJECTS.filter((p) => matches(p, filter));

  const chooseFilter = (f: Filter) => {
    setFilter(f);
    setFolderOpen(f === 'all' ? folderOpenInAll : true);
  };
  const toggleFolder = () => {
    const next = !folderOpen;
    setFolderOpen(next);
    if (filter === 'all') setFolderOpenInAll(next);
  };

  const row = (p: Project, index: number, inFolder = false) => (
    <button
      key={p.id}
      type="button"
      className={`${styles.row} ${inFolder ? styles.inFolder : ''}`}
      data-testid="finder-row"
      onClick={(e) => openWindow(windowKeyFor(p), e.currentTarget)}
    >
      <span className={styles.name}>
        <i aria-hidden="true" />
        <span className={styles.filename}>{p.name}</span>
        {FEATURED.has(p.id) && (
          <StarIcon label="featured" twinkle={!inFolder} style={{ animationDelay: `${index * 1.5}s` }} />
        )}
      </span>
      <span className={styles.kind}>{p.kind}</span>
      <span className={styles.stack}>{p.stack}</span>
      <span className={styles.status} style={{ color: STATUS_COLOR[p.status] }}>
        ● {p.status}
      </span>
    </button>
  );

  // the window stays mounted while minimised: a remount would lose the scroll reveal and stay invisible
  return (
    <>
      {minimised && <SectionPlaceholder name="finder" title={TITLE} />}
      <div
        ref={windowRef}
        hidden={minimised}
        className={`win ${styles.finder} rv`}
        data-testid="finder"
        data-full={full}
        data-section-full={full || undefined}
        data-resized={size.resized || undefined}
        style={size.style}
      >
        <div className={`tb ${styles.titlebar}`}>
          <button className="compact-close" type="button" onClick={() => setFull(!full)}>
            {full ? '‹ Back' : 'Expand'}
          </button>
          <WindowLights onClose={minimise} onMinimise={minimise} onFull={() => setFull(!full)} />
          <span>{TITLE}</span>
        </div>
        <nav className={styles.side} aria-label="Project filters">
          {(['Favourites', 'Tags'] as const).map((group) => (
            <div key={group} className={styles.sideGroup}>
              <div className={styles.sideHeading}>{group}</div>
              {FILTERS.filter((f) => f.group === group).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={styles.filter}
                  data-filter={f.id}
                  aria-pressed={filter === f.id}
                  onClick={() => chooseFilter(f.id)}
                >
                  {f.dot ? (
                    <span>
                      <span className={styles.dot} style={{ background: f.dot }} />
                      {f.label}
                    </span>
                  ) : (
                    f.label
                  )}
                  <small>{PROJECTS.filter((p) => matches(p, f.id)).length}</small>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className={styles.list}>
          <div className={styles.header} aria-hidden="true">
            <span>Name</span>
            <span>Kind</span>
            <span>Stack</span>
            <span style={{ textAlign: 'right' }}>Status</span>
          </div>
          {main.map((p) => row(p, MAIN_PROJECTS.indexOf(p)))}
          {learning.length > 0 && (
            <button
              type="button"
              className={`${styles.row} ${styles.folder}`}
              data-testid="finder-fold"
              aria-expanded={folderOpen}
              onClick={toggleFolder}
            >
              <span className={styles.name}>
                <b className={styles.twisty}>▸</b>
                <i />
                learning/
              </span>
              <span className={styles.kind}>folder</span>
              <span className={styles.stack}>{LEARNING_PROJECTS.length} smaller projects I learned on</span>
              <span className={styles.status} style={{ color: 'var(--faint)' }}>
                {learning.length} items
              </span>
            </button>
          )}
          {folderOpen && learning.map((p, i) => row(p, i, true))}
        </div>
        <div className={styles.pathbar}>
          <span>Macintosh HD › Users › maciej › projects</span>
          <span data-testid="finder-count">
            {main.length} projects · {learning.length} in learning/
          </span>
        </div>
        {!full && !minimised && <WindowResize windowRef={windowRef} onResize={size.setSize} embedded />}
      </div>
    </>
  );
}
