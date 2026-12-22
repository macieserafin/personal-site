import type { Metadata } from 'next';
import type { ComponentType } from 'react';
import { Club } from '@/components/sections/club/Club';
import { Contact, Footer } from '@/components/sections/contact/Contact';
import { Game } from '@/components/sections/game/Game';
import { HourForge } from '@/components/sections/hourforge/HourForge';
import { Serwio } from '@/components/sections/serwio/Serwio';
import { PROFILE } from '@/content/profile';
import { PROJECT_PAGES, projectPageMeta, type ProjectPageSlug } from '@/content/project-pages';

export const dynamicParams = false;

/** The same section the home page shows, under its own address. */
const SECTIONS: Record<ProjectPageSlug, ComponentType> = {
  hourforge: HourForge,
  serwio: Serwio,
  sllapp: Club,
  'sisyphus-the-mushroom': Game,
};

type Props = { params: Promise<{ slug: ProjectPageSlug }> };

export function generateStaticParams() {
  return PROJECT_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { title, description } = projectPageMeta(slug);
  const url = `/projects/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, siteName: PROFILE.name, title, description, images: ['/og.png'] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const Section = SECTIONS[slug];
  return (
    <>
      <main>
        <Section />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
