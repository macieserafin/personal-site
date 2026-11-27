import { CERT_TEXT } from '@/content/game';
import { MAIN_PROJECTS } from '@/content/projects';
import { CONTACT, README_INTRO } from '@/content/readme';
import { SITE_URL } from '@/content/digest';
import { STACK } from '@/content/stack';

/** schema.org description of the person and the projects, read by search engines and AI assistants. */
export function PersonJsonLd() {
  const person = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: 'Maciej Serafin',
    url: SITE_URL,
    image: `${SITE_URL}/photo.webp`,
    jobTitle: 'Software Developer',
    description: `${README_INTRO} Open to an internship or first backend role, available right away.`,
    email: `mailto:${CONTACT.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Gdańsk', addressCountry: 'PL' },
    sameAs: [CONTACT.github, CONTACT.linkedin],
    knowsLanguage: ['Polish', 'English'],
    knowsAbout: STACK.flatMap((tile) => tile.tags),
    alumniOf: [
      {
        '@type': 'CollegeOrUniversity',
        name: 'Polish-Japanese Academy of Information Technology (PJATK)',
        address: 'Gdańsk',
      },
      { '@type': 'HighSchool', name: 'TEB Edukacja', address: 'Gdynia' },
    ],
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: 'CCNA: Introduction to Networks',
      description: CERT_TEXT,
      url: `${SITE_URL}/ccna.pdf`,
      recognizedBy: { '@type': 'Organization', name: 'Cisco Networking Academy' },
    },
    memberOf: { '@type': 'Organization', name: 'PJATK{AI} student AI research club' },
  };
  const projects = MAIN_PROJECTS.map((p) => ({
    '@type': 'SoftwareSourceCode',
    name: p.title ?? p.name,
    description: p.description,
    codeRepository: p.github,
    ...(p.href ? { url: p.href } : {}),
    keywords: p.tech?.join(', '),
    author: { '@id': `${SITE_URL}/#person` },
  }));
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#page`,
        url: SITE_URL,
        name: 'Maciej Serafin · Software Developer',
        mainEntity: { '@id': `${SITE_URL}/#person` },
      },
      person,
      ...projects,
    ],
  };
  return (
    <script
      type="application/ld+json"
      // JSON, with "<" escaped so text can never close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
