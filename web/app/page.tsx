import { About } from '@/components/sections/about/About';
import { Club } from '@/components/sections/club/Club';
import { Contact, Footer } from '@/components/sections/contact/Contact';
import { Game } from '@/components/sections/game/Game';
import { Hero } from '@/components/sections/hero/Hero';
import { History } from '@/components/sections/history/History';
import { HourForge } from '@/components/sections/hourforge/HourForge';
import { Projects } from '@/components/sections/projects/Projects';
import { Serwio } from '@/components/sections/serwio/Serwio';
import { Stack } from '@/components/sections/stack/Stack';
import { PersonJsonLd } from '@/components/seo/PersonJsonLd';
import { SiteDigest } from '@/components/seo/SiteDigest';

export default function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <HourForge />
        <Serwio />
        <Projects />
        <Game />
        <Stack />
        <About />
        <Club />
        <History />
        <Contact />
      </main>
      <Footer />
      <PersonJsonLd />
      <SiteDigest />
    </>
  );
}
