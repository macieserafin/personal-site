import { Fragment, type ReactNode } from 'react';
import { ActivityPanel } from '@/components/sections/activity/ActivityPanel';
import { ProjectScreens } from '@/components/sections/projects/ProjectScreens';
import { STATUS_COLOR } from '@/components/sections/projects/statusColor';
import { SllappGalleryWindow } from '@/components/sections/club/SllappGallery';
import { SllappWalkthrough } from '@/components/sections/club/SllappWalkthrough';
import { SisyphusTools } from '@/components/sections/game/SisyphusTools';
import { LiveText } from '@/components/ui/LiveText';
import { OpenButton } from '@/components/ui/OpenButton';
import { CONTACT } from '@/content/profile';
import { SLLAPP_MEDIA } from '@/content/club';
import {
  CERT_TEXT,
  SISYPHUS_CHIPS,
  SISYPHUS_DEMO,
  SISYPHUS_FEATURES,
  SISYPHUS_INTRO,
  TOOLS,
} from '@/content/game';
import { README_INTRO, README_SECTIONS, README_TITLE } from '@/content/readme';
import { findProject, PROJECTS_BY_ID, projectScreens, type Project } from '@/content/projects';
import {
  PROJECT_IMAGE_WINDOW_PREFIX,
  SLLAPP_GALLERY_WINDOW,
  SLLAPP_WALKTHROUGH_WINDOW,
  TOOL_IMAGE_WINDOW,
} from './keys';
import styles from './Window.module.css';

export type WindowPage = { title: string; body: ReactNode; imageRatio?: number; imageControls?: boolean };

const sisyphus = PROJECTS_BY_ID['sisyphus-the-mushroom'];

// The exported desktop screenshots are 16:10. These originals have different proportions.
const IMAGE_RATIOS: Partial<Record<string, number>> = {
  '/title.webp': 4 / 3,
  '/photo.webp': 2443 / 2163,
  '/village-night.webp': 4 / 3,
  '/boss.webp': 4 / 3,
  '/forest.webp': 4 / 3,
  '/shots/sll-round.webp': 1000 / 626,
  '/shots/sll-lab-round.webp': 900 / 1056,
  '/shots/train-phone.webp': 670 / 1450,
};

function imageWindow(src: string, title: string, pixelated = false, ratio?: number): WindowPage {
  return {
    title,
    imageRatio: ratio ?? IMAGE_RATIOS[src] ?? 16 / 10,
    body: (
      // eslint-disable-next-line @next/next/no-img-element -- show the full local image
      <img
        className={pixelated ? `${styles.projectScreenshot} pix` : styles.projectScreenshot}
        src={src}
        alt={title}
      />
    ),
  };
}

/** Windows that are not plain project cards. Keys are what buttons, the terminal and Spotlight open. */
export const PAGES: Record<string, WindowPage> = {
  activity: { title: 'activity · last 3 months', body: <ActivityPanel /> },
  [SLLAPP_WALKTHROUGH_WINDOW]: { title: 'SLLAPP · How a sign becomes a point', body: <SllappWalkthrough /> },
  'sisyphus-title': imageWindow('/title.webp', 'Sisyphus the Mushroom', true),
  'about-photo': imageWindow('/photo.webp', 'Maciej Serafin'),
  'sisyphus-game': {
    title: "Sisyphus the Mushroom · how it's built",
    body: (
      <>
        <div className={styles.projectOverview}>
          <div className={styles.projectIntro}>
            <div className={styles.projectCopy}>
              <div className={styles.category}>
                ~/projects/sisyphus-the-mushroom ·{' '}
                <span style={{ color: STATUS_COLOR[sisyphus.status] }}>● demo</span>
              </div>
              <h3>Sisyphus the Mushroom</h3>
              <p>{SISYPHUS_INTRO}</p>
            </div>
            <ProjectScreens project={sisyphus} />
          </div>
        </div>
        <div className={styles.cols}>
          {[SISYPHUS_FEATURES.slice(0, 2), SISYPHUS_FEATURES.slice(2)].map((column) => (
            <div key={column[0]!.title}>
              {column.map((feature) => (
                <Fragment key={feature.title}>
                  <h5>{feature.title}</h5>
                  <p className={styles.flush}>{feature.text}</p>
                </Fragment>
              ))}
            </div>
          ))}
        </div>
        <Chips items={SISYPHUS_CHIPS} />
        <div className="row">
          <a className="btn w" href={SISYPHUS_DEMO}>
            Download demo ↓
          </a>
          <a className="btn" href={sisyphus.github} target="_blank" rel="noopener">
            GitHub ↗
          </a>
          <OpenButton modalKey="sisyphus-tools">Developer tools →</OpenButton>
        </div>
      </>
    ),
  },
  'sisyphus-tools': { title: 'Sisyphus the Mushroom · developer tools', body: <SisyphusTools /> },
  readme: {
    title: 'README.md · maciej',
    body: (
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
    ),
  },
  cert: {
    title: 'ccna-introduction-to-networks.pdf',
    body: (
      <>
        <div className={styles.category}>~/certificates</div>
        <h3>CCNA: Introduction to Networks</h3>
        <p>{CERT_TEXT}</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
        <img
          className={styles.fullImage}
          src="/ccna.png"
          alt="CCNA: Introduction to Networks certificate"
          style={{ background: '#fff' }}
        />
        <p style={{ font: '400 12px var(--mono)', color: 'var(--dim)' }}>
          Instructor: Agata Puchalska, PJATK · Cert ID: c08b44be-acc3-45ef-b09e-484ac391cc35
        </p>
        <div className="row">
          <a className="btn w" href="/ccna.pdf" target="_blank" rel="noopener">
            Open PDF ↗
          </a>
        </div>
      </>
    ),
  },
};

function Chips({ items }: { items: readonly string[] }) {
  return (
    <div className="chips">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}

/** Generic window for a project: status, description, screenshot, sections, tech and links. */
export function projectPage(p: Project): WindowPage {
  const title = p.title ?? p.name;
  const sections = p.sections ?? [];
  return {
    title: `${title} · ${p.kind}`,
    body: (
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
    ),
  };
}

/** Resolves a window key: special pages first, then projects (same order as the prototype). */
export function resolveWindow(key: string, item?: string): WindowPage | null {
  if (key === SLLAPP_GALLERY_WINDOW) {
    const index = Math.max(
      0,
      SLLAPP_MEDIA.findIndex((media) => media.id === item),
    );
    const { width, height } = SLLAPP_MEDIA[index]!;
    return {
      title: 'SLLAPP · gallery',
      body: <SllappGalleryWindow index={index} />,
      imageRatio: width / height,
      imageControls: true,
    };
  }
  if (key === TOOL_IMAGE_WINDOW) {
    const tool = TOOLS.find((t) => t.src === item);
    return tool
      ? imageWindow(tool.src, `Sisyphus the Mushroom · ${tool.name}`, tool.pixel, tool.width / tool.height)
      : null;
  }
  if (key.startsWith(PROJECT_IMAGE_WINDOW_PREFIX)) {
    const project = findProject(key.slice(PROJECT_IMAGE_WINDOW_PREFIX.length));
    if (!project || project.mediaLayout === 'hidden') return null;
    const screen = projectScreens(project).find((view) => view.src === item);
    if (!screen) return null;
    return imageWindow(screen.src, screen.caption);
  }
  const page = PAGES[key];
  if (page) return page;
  const project = findProject(key);
  return project ? projectPage(project) : null;
}
