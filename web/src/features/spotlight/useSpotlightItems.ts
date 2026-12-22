'use client';

import { useMemo } from 'react';
import { useLive } from '@/components/os/LiveDataProvider';
import { LANGUAGE_PANEL, SIGN_IN_PANEL } from '@/components/os/Menubar';
import { CONTACT } from '@/content/profile';
import { FEATURED, PROJECTS, type Project } from '@/content/projects';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { windowKeyFor } from '@/features/windows/keys';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import { goToSection } from '@/lib/goToSection';
import { copyText } from '@/lib/island';
import { pingHourForge } from '@/lib/live-data';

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

const openUrl = (url: string) => () => window.open(url, '_blank', 'noopener');
const scrollTo = (selector: string) => () => goToSection(selector);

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
        { title: 'Copy GitHub link', kind: 'action', run: () => copyText(p.github, 'link copied') },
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
      { title: 'Game', kind: 'section', run: scrollTo('#game') },
      { title: 'Tech stack', kind: 'section', run: scrollTo('#stack') },
      { title: 'About', kind: 'section', run: scrollTo('#about') },
      { title: 'PJATK{AI}', kind: 'section', run: scrollTo('#club') },
      { title: 'History', kind: 'section', run: scrollTo('#history') },
      { title: 'Contact', kind: 'section', run: scrollTo('#contact') },
      { title: 'README.md', kind: 'file', run: () => openWindow('readme') },
      { title: 'CCNA ITN certificate', kind: 'file', run: () => openWindow('cert') },
      { title: 'GitHub activity', kind: 'file', run: () => openWindow('activity') },
      PING,
      { title: 'Open terminal', kind: 'action', run: () => toggleTerminal(true) },
      { title: 'Copy email address', kind: 'action', run: () => copyText(CONTACT.email, 'email copied') },
      {
        title: 'Sign in to panel',
        kind: 'action',
        // after Spotlight closes, so its own close doesn't dismiss the panel
        run: () => setTimeout(() => document.getElementById(SIGN_IN_PANEL)?.showPopover()),
      },
      {
        title: 'Language',
        kind: 'language',
        run: () => setTimeout(() => document.getElementById(LANGUAGE_PANEL)?.showPopover()),
      },
    ];
  }, [openWindow, toggleTerminal, ci]);
}
