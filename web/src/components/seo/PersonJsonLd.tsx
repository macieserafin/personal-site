import { CERTIFICATE } from '@/content/certificate';
import { CONTACT, PROFILE, SITE_URL } from '@/content/profile';
import { MAIN_PROJECTS } from '@/content/projects';
import { README_INTRO } from '@/content/readme';
import { STACK } from '@/content/stack';

/** schema.org description of the person and the projects, read by search engines and AI assistants. */
export function PersonJsonLd() {
  const person = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: PROFILE.name,
    url: SITE_URL,
    image: `${SITE_URL}/photo.webp`,
    jobTitle: PROFILE.role,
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
      name: CERTIFICATE.title,
      description: CERTIFICATE.text,
      url: `${SITE_URL}${CERTIFICATE.pdf}`,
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
        name: `${PROFILE.name} · ${PROFILE.role}`,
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
