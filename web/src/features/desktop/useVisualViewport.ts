'use client';

import { useEffect } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';

/**
 * While a panel with a text field is open on a phone, publishes the part of the screen the on-screen keyboard
 * leaves visible as --visible-height and --visible-top.
 */
export function useVisualViewport(inputPanelOpen: boolean) {
  const compact = useCompactLayout();
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!compact || !inputPanelOpen || !viewport) return;
    const style = document.documentElement.style;
    const sync = () => {
      style.setProperty('--visible-height', `${viewport.height}px`);
      style.setProperty('--visible-top', `${viewport.offsetTop}px`);
    };
    sync();
    viewport.addEventListener('resize', sync);
    viewport.addEventListener('scroll', sync);
    return () => {
      viewport.removeEventListener('resize', sync);
      viewport.removeEventListener('scroll', sync);
      style.removeProperty('--visible-height');
      style.removeProperty('--visible-top');
    };
  }, [compact, inputPanelOpen]);
}
