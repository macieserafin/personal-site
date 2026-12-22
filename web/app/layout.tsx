import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { BOOT_GATE_SCRIPT, BootScreen } from '@/features/boot/BootScreen';
import { Desktop } from '@/features/windows/Desktop';
import { DesktopMenu } from '@/features/desktop/DesktopMenu';
import { Dock } from '@/features/dock/Dock';
import { DotGrid } from '@/features/desktop/DotGrid';
import { Island } from '@/features/desktop/Island';
import { LiveDataProvider } from '@/features/live-data/LiveDataProvider';
import { Menubar } from '@/features/desktop/Menubar';
import { DesktopProviders } from '@/features/desktop/DesktopProviders';
import { SectionLinks } from '@/features/desktop/SectionLinks';
import { Spotlight } from '@/features/spotlight/Spotlight';
import { Terminal } from '@/features/terminal/Terminal';
import { StarGradient } from '@/components/ui/StarIcon';
import { PROFILE, SITE_URL } from '@/content/profile';
import '@/styles/fonts.css';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/shared.css';

const DESCRIPTION =
  'Maciej Serafin, software developer from Gdańsk. Java & Spring backend, plus React, Docker and CI/CD.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${PROFILE.name} · ${PROFILE.role}`,
  description: DESCRIPTION,
  alternates: {
    canonical: '/',
    // the whole site as text, for AI assistants and crawlers
    types: { 'text/markdown': '/llms-full.txt' },
  },
  // the card links show on LinkedIn, in messengers and in search results
  openGraph: {
    type: 'website',
    url: '/',
    siteName: PROFILE.name,
    title: `${PROFILE.name} · ${PROFILE.role}`,
    description: DESCRIPTION,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: `${PROFILE.name}, ${PROFILE.role}` }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_GATE_SCRIPT }} />
      </head>
      <body>
        <DesktopProviders>
          <LiveDataProvider>
            <BootScreen />
            <StarGradient />
            <DotGrid />
            <Menubar />
            <Island />
            {children}
            <Dock />
            <Desktop />
            <DesktopMenu />
            <Terminal />
            <Spotlight />
            <SectionLinks />
          </LiveDataProvider>
        </DesktopProviders>
      </body>
    </html>
  );
}
