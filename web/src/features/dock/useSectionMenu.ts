'use client';

import { SISYPHUS_DEMO } from '@/content/game';
import { CONTACT } from '@/content/profile';
import { PROJECTS_BY_ID } from '@/content/projects';
import { copyEmail, copySectionLink, openExternal } from '@/features/desktop/actions';
import { goToSection } from '@/features/desktop/navigation';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import type { DockMenuItem } from './DockMenu';
import type { DockItem } from './items';

const { hourforge, 'sisyphus-the-mushroom': sisyphus } = PROJECTS_BY_ID;

/** What the menu of each icon left of the windows offers. */
export function useSectionMenu() {
  const { toggle: toggleTerminal, runCommand } = useTerminalActions();
  const { open: openWindow } = useWindowActions();

  return ({ section, label }: DockItem): DockMenuItem[] => {
    if (!section) {
      return [
        { label: 'Open terminal', run: () => toggleTerminal(true) },
        { label: 'Run help', run: () => runCommand('help') },
        { label: 'Run ping hourforge.pl', run: () => runCommand('ping hourforge.pl') },
      ];
    }
    const go = { label: `Go to ${label}`, run: () => goToSection(section) };
    const link = { label: 'Copy link', run: () => copySectionLink(section) };
    switch (section) {
      case 'work':
        return [
          { label: 'Open hourforge.pl ↗', run: () => openExternal(hourforge.href) },
          { label: 'GitHub ↗', run: () => openExternal(hourforge.github) },
          { label: 'Details', run: () => openWindow('hourforge') },
          go,
          link,
        ];
      case 'game':
        return [
          { label: 'Download demo', run: () => openExternal(SISYPHUS_DEMO) },
          { label: 'GitHub ↗', run: () => openExternal(sisyphus.github) },
          { label: "How it's built", run: () => openWindow('sisyphus-game') },
          go,
        ];
      case 'about':
        return [{ label: 'Read the README', run: () => openWindow('readme') }, go, link];
      case 'contact':
        return [
          { label: 'Copy e-mail', run: copyEmail },
          { label: 'LinkedIn ↗', run: () => openExternal(CONTACT.linkedin) },
          { label: 'GitHub ↗', run: () => openExternal(CONTACT.github) },
          go,
        ];
      default:
        return [go, link];
    }
  };
}
