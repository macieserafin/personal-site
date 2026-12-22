'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import type { DockMenuItem } from './DockMenu';

const LONG_PRESS_MS = 500;

type MenuState = { left: number; items: DockMenuItem[]; trigger: HTMLElement } | null;

/** The one open menu of the dock and the ways an icon opens it; `onOpen` runs before the icon is measured. */
export function useDockMenu(
  dockRef: RefObject<HTMLElement | null>,
  menuOpenRef: RefObject<boolean>,
  onOpen: () => void,
) {
  const [menu, setMenu] = useState<MenuState>(null);
  const closeMenu = useCallback((returnFocus?: boolean) => {
    setMenu((open) => {
      if (returnFocus) open?.trigger.focus();
      return null;
    });
  }, []);
  useEffect(() => {
    menuOpenRef.current = menu !== null;
  }, [menu, menuOpenRef]);

  const openMenu = (target: HTMLElement, items: DockMenuItem[]) => {
    onOpen();
    const dock = dockRef.current?.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    setMenu({ items, trigger: target, left: r.left + r.width / 2 - (dock?.left ?? 0) });
  };

  const longPress = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pressedLong = useRef(false);
  /** Right click, long press and the keyboard menu key all open the same menu. */
  const menuTriggers = (items: () => DockMenuItem[]) => ({
    onContextMenu: (e: MouseEvent<HTMLElement>) => {
      e.preventDefault();
      openMenu(e.currentTarget, items());
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
        e.preventDefault();
        openMenu(e.currentTarget, items());
      }
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'touch') return;
      const target = e.currentTarget;
      pressedLong.current = false;
      longPress.current = setTimeout(() => {
        pressedLong.current = true;
        openMenu(target, items());
      }, LONG_PRESS_MS);
    },
    onPointerUp: () => clearTimeout(longPress.current),
    onPointerLeave: () => clearTimeout(longPress.current),
    onClickCapture: (e: MouseEvent<HTMLElement>) => {
      // the long press already opened the menu; do not also follow the link
      if (pressedLong.current) {
        e.preventDefault();
        e.stopPropagation();
        pressedLong.current = false;
      }
    },
  });

  return { menu, closeMenu, menuTriggers };
}

export type MenuTriggers = ReturnType<typeof useDockMenu>['menuTriggers'];
