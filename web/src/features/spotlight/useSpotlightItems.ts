'use client';

import { useMemo } from 'react';
import { useLive } from '@/features/live-data/LiveDataProvider';
import { FEATURED, PROJECTS, type Project } from '@/content/projects';
import { SECTION_LABELS, type SectionId } from '@/content/sections';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { windowKeyFor } from '@/features/windows/keys';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import { copyEmail, copyLink, openExternal, openPanel } from '@/features/desktop/actions';
import { goToSection } from '@/features/desktop/navigation';
import { LANGUAGE_PANEL, SIGN_IN_PANEL } from '@/features/desktop/panels';
import { pingHourForge } from '@/features/live-data/ping';

export type SpotlightItem = {
  title: string;
  kind: string;
  featured?: boolean;
  /** Enter; closes Spotlight */
  run?: () => void;
  /** Enter; Spotlight stays open and shows the answer in the row */
  ask?: { waiting: string; answer: () => Promise<string> };
  /** shown in the row from the start */
  detail?: string;
  /** the item's own page of actions (→) */
  actions?: SpotlightItem[];
};

const openUrl = (url: string) => () => openExternal(url);
const section = (id: SectionId, title: string = SECTION_LABELS[id]): SpotlightItem => ({
  title,
  kind: 'section',
  run: () => goToSection(id),
});

const PING: SpotlightItem = {
  title: 'Ping hourforge.pl',
  kind: 'action',
  ask: {
    waiting: 'pinging...',
    answer: async () => {
      const ms = await pingHourForge();
      return ms === null ? 'not answering' : `up · ${ms} ms`;
    },
  },
};

/** Everything Spotlight can find; each project has its own page of actions. */
export function useSpotlightItems(): SpotlightItem[] {
  const { open: openWindow } = useWindowActions();
  const { toggle: toggleTerminal } = useTerminalActions();
  const ci = useLive('hf.ci').value;

  return useMemo(() => {
    const project = (p: Project): SpotlightItem => {
      const open = () => openWindow(windowKeyFor(p));
      const actions: SpotlightItem[] = [{ title: 'Open window', kind: 'action', run: open }];
      if (p.href) actions.push({ title: 'Open app', kind: 'link', run: openUrl(p.href) });
      actions.push(
        { title: 'Open on GitHub', kind: 'link', run: openUrl(p.github) },
        { title: 'Copy GitHub link', kind: 'action', run: () => copyLink(p.github) },
        ...(p.links ?? []).map((l) => ({
          title: l.label.replace(/\s*↗$/, ''),
          kind: 'link',
          run: openUrl(l.href),
        })),
      );
      if (p.id === 'hourforge') {
        if (ci) {
          actions.push({
            title: 'Last CI run',
            kind: 'link',
            detail: `${ci.status === 'completed' ? ci.conclusion : ci.status} · ${ci.sha}`,
            run: openUrl(ci.url),
          });
        }
        actions.push(PING);
      }
      return {
        title: p.name,
        kind: (FEATURED.has(p.id) ? 'featured · ' : 'project · ') + p.kind,
        featured: FEATURED.has(p.id),
        run: open,
        actions,
      };
    };

    return [
      ...PROJECTS.map(project),
      section('game'),
      section('stack', 'Tech stack'),
      section('about'),
      section('club', 'PJATK{AI}'),
      section('history'),
      section('contact'),
      { title: 'README.md', kind: 'file', run: () => openWindow('readme') },
      { title: 'CCNA ITN certificate', kind: 'file', run: () => openWindow('cert') },
      { title: 'GitHub activity', kind: 'file', run: () => openWindow('activity') },
      PING,
      { title: 'Open terminal', kind: 'action', run: () => toggleTerminal(true) },
      { title: 'Copy email address', kind: 'action', run: copyEmail },
      { title: 'Sign in to panel', kind: 'action', run: () => openPanel(SIGN_IN_PANEL) },
      { title: 'Language', kind: 'language', run: () => openPanel(LANGUAGE_PANEL) },
    ];
  }, [openWindow, toggleTerminal, ci]);
}
