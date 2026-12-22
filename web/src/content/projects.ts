import { CONTACT } from './profile';

export type ProjectTag = 'java' | 'web' | 'php' | 'game';
/** completed = a delivered team project, complete = a finished own project. */
export type ProjectStatus = 'live' | 'deployed' | 'demo' | 'in progress' | 'completed' | 'complete' | 'v1';

type ProjectData = {
  id: string;
  /** Finder name (kebab-case) */
  name: string;
  title?: string;
  kind: string;
  tag: ProjectTag;
  stack: string;
  status: ProjectStatus;
  github: string;
  href?: string;
  /** sign-in screen, shown where the project is a small preview */
  cover?: string;
  /** lives in the learning/ folder instead of the main list */
  learning?: boolean;
  /** opens the game page instead of a generic project window */
  game?: boolean;
  description: string;
  sections?: readonly { title: string; items: readonly string[] }[];
  image: string;
  imageCaption: string;
  imagePreview?: string;
  views?: readonly { src: string; caption: string }[];
  mediaLayout?: 'wide' | 'compact' | 'hidden';
  links?: readonly { label: string; href: string }[];
  tech?: readonly string[];
};

export type ProjectId = (typeof ALL)[number]['id'];
export type Project = Omit<ProjectData, 'id'> & { id: ProjectId };

const GH = `${CONTACT.github}/`;
const HOURFORGE_REPO = GH + 'hour-forge';

const ALL = [
  {
    id: 'hourforge',
    name: 'hourforge',
    kind: 'SaaS · full-stack',
    tag: 'java',
    stack: 'Spring Boot 4 · React · PostgreSQL',
    status: 'live',
    href: 'https://hourforge.pl',
    github: HOURFORGE_REPO,
    cover: '/hourforge.jpg',
    image: '/shots/hf-work.webp',
    imageCaption: 'Daily timer and time entries',
    views: [
      { src: '/shots/hf-reports.webp', caption: 'Time reports' },
      { src: '/shots/hf-team.webp', caption: 'Team members' },
    ],
    description:
      'Start a timer when you pick up a task, then see where the team spent its week. I built HourForge from the timer through to the exports and run it at hourforge.pl. The MIT-licensed code also runs on your own server.',
    sections: [
      {
        title: 'What it does',
        items: [
          'Timers and manual entries with descriptions, tags and templates; teams with owner, admin and member roles and invitation links.',
          'Dashboards and reports with charts and export to CSV, XLSX and PDF.',
          'Sign-in with Google (OAuth 2.0 / OpenID Connect with PKCE) and a Jira Cloud integration (OAuth 2.0 3LO, tokens encrypted with AES-256-GCM).',
          'Account security: e-mail confirmation, password reset, TOTP with backup codes, active sessions and sign-in rate limits.',
          'GDPR-ready: personal data export, account deletion with anonymisation, a privacy policy and an operator panel.',
        ],
      },
      {
        title: 'Engineering and delivery',
        items: [
          'A modular monolith in Java 21 and Spring Boot 4 (Spring Security, JPA, Flyway) with PostgreSQL 18: each area keeps its controller, services and entities in one package. React 19, TypeScript and Vite on the front.',
          'Permissions live in the backend: one place answers who may do what in a team, and the web app only hides buttons.',
          '{{hf.backendTests}} backend tests, including {{hf.integrationTests}} integration tests against a real PostgreSQL (Testcontainers), plus {{hf.vitestTests}} Vitest and {{hf.playwrightTests}} Playwright tests.',
          'GitHub Actions: tests, SBOM, secret scanning and Trivy scans of dependencies and images, Docker images to GHCR.',
          'Production on a VPS: Docker Compose, Caddy with automatic HTTPS and strict security headers, separate DB account for migrations, encrypted backups, Prometheus with e-mail alerts.',
          'E-mail through a database outbox: the message commits with the change that sends it, and a job retries delivery up to eight times. SPF, DKIM and DMARC on the domain.',
          'Written runbooks for deploying, rolling back, restoring backups, rotating keys and handling a data breach.',
        ],
      },
    ],
    links: [
      {
        label: 'Self-hosting guide',
        href: `${HOURFORGE_REPO}/blob/main/docs/self-hosting.md`,
      },
    ],
    tech: [
      'Java 21',
      'Spring Boot 4',
      'Spring Security',
      'PostgreSQL',
      'Flyway',
      'React',
      'TypeScript',
      'Vite',
      'OAuth 2.0',
      'Docker Compose',
      'Caddy',
      'GitHub Actions',
      'Testcontainers',
      'Playwright',
    ],
  },
  {
    id: 'serwio',
    name: 'serwio',
    kind: 'Team · full-stack',
    tag: 'java',
    stack: 'Spring Boot 4 · React · Scrum',
    status: 'in progress',
    github: 'https://github.com/serwio-team/serwio',
    cover: '/shots/serwio-login.webp',
    image: '/shots/serwio-asset.webp',
    imageCaption: 'Service asset and its location',
    views: [
      { src: '/shots/serwio-app.webp', caption: 'Service company dashboard' },
      { src: '/shots/serwio-login.webp', caption: 'Serwio sign-in screen' },
    ],
    description:
      "Take an example: a restaurant's heat pump breaks down. The owner has to reach a service company, the company has to find a free technician, and the visit has to fit the restaurant's opening hours. Serwio handles that whole chain in one app. The owner orders the repair, the company assigns it to a branch or a technician, and the technician proposes a time, carries out the visit and writes a report. Serwio accepts only times that fit the location's opening hours and don't clash with the technician's other visits, and every report stays in the device's history. It works for any equipment, from an air conditioner to a production line. The app is still in development, so for now the interface is only in Polish.",
    sections: [
      {
        title: 'What I built',
        items: [
          "Visit scheduling: the technician proposes a time and the owner accepts it, rejects it or suggests another. The backend checks the location's opening hours, also across DST changes, and books the visit under a lock so a technician's visits never overlap.",
          'Visit execution and service reports: starting a visit, recording the outcome, booking a repeat visit, saving report drafts and closing the order once the report is final.',
          "Assigning orders to branches and technicians, and each technician's order list.",
          "Earlier sprints: sign-in, owners' locations and devices, companies with branches and technicians, weekly opening hours.",
        ],
      },
      {
        title: 'Tests and teamwork',
        items: [
          'Domain rule tests, MockMvc API tests with concurrent requests, and two end-to-end HTTP scenarios: a repair, and an inspection that needs a second visit.',
          'GitHub Actions runs every test on each pull request and repeats the end-to-end scenarios on PostgreSQL 17; JaCoCo reports coverage.',
          "We plan sprints in Jira. I review and merge the team's pull requests and resolve integration conflicts; {{serwio.myCommits}} of the {{serwio.allCommits}} commits are mine.",
          'I wrote the specification, the glossary, the ERD and the README.',
        ],
      },
    ],
    tech: [
      'Java 21',
      'Spring Boot 4',
      'Spring Security',
      'Spring Data JPA',
      'PostgreSQL',
      'React',
      'TypeScript',
      'TanStack Query',
      'MockMvc',
      'JaCoCo',
      'GitHub Actions',
      'Scrum',
      'Jira',
    ],
  },
  {
    id: 'sllapp-sign-language-learning-game',
    name: 'sllapp-sign-language-learning-game',
    title: 'SLLAPP',
    kind: 'Club · AI game',
    tag: 'java',
    stack: 'Java 21 · Spring · WebSocket · Vue 3',
    status: 'completed',
    github: 'https://github.com/PJATK-AI/SLLAPP-ScienceCom-2026',
    image: '/shots/sll-round.webp',
    imageCaption: 'Fingerspelling a word during a round',
    views: [
      { src: '/shots/sll-start-ranking.webp', caption: 'Start screen and leaderboard' },
      { src: '/shots/sll-lab-round.webp', caption: 'Testing on the vertical display' },
    ],
    description:
      "Hold a letter in front of the camera. After three stable predictions the game accepts it and moves on to the next letter. For ScienceCom 2026 I connected our club's hand-tracking interface and letter classifier to the game engine and ranking.",
    sections: [
      {
        title: 'My part',
        items: [
          'Wrote the backend: game engine and rules, player sessions over WebSocket with sequence tracking, limits and reconnects, ranking REST API and SQLite storage.',
          'Connected the AI: asynchronous prediction client that completes a letter only after stable predictions.',
          'Frontend integration in Vue 3: hand tracking stream, round protocol, playable round and ranking screen, live diagnostics panel.',
          "Docker Compose for the whole stack (game, backend, Python prediction service); I review and merge the team's pull requests.",
        ],
      },
      {
        title: 'Team and process',
        items: [
          'A club project: a teammate built and trained the letter model, another did the design; I wrote {{sll.myCommits}} of {{sll.allCommits}} commits.',
          'CI in GitHub Actions for the Java backend, the frontend (build, typecheck, tests) and the Python model.',
          'Issues, branches and pull requests for every change.',
        ],
      },
    ],
    tech: [
      'Java 21',
      'Spring Boot',
      'WebSocket',
      'REST',
      'SQLite',
      'Vue 3',
      'TypeScript',
      'MediaPipe',
      'Python',
      'Docker Compose',
      'GitHub Actions',
    ],
  },
  {
    id: 'helpdesk',
    name: 'helpdesk',
    kind: 'Full-stack web app',
    tag: 'java',
    stack: 'Spring Boot 4 · JS · PostgreSQL',
    status: 'complete',
    github: GH + 'helpdesk',
    image: '/shots/helpdesk-ticket.webp',
    imageCaption: 'Ticket details, conversation and assignment',
    views: [{ src: '/shots/helpdesk.webp', caption: 'Agent dashboard' }],
    description:
      'A user reports a problem, an agent picks it up from the queue, and both can follow the conversation and status changes on the ticket. I built the three workspaces for users, agents and administrators.',
    sections: [
      {
        title: 'Features',
        items: [
          'Session authentication; user, agent and administrator roles with role-specific dashboards.',
          'Ticket assignment, statuses, priorities, comments, attachments and change history.',
          'Integration tests, API documentation, Docker Compose and Caddy for VPS deployment.',
        ],
      },
    ],
    tech: [
      'Java 17',
      'Spring Boot 4',
      'Spring Security',
      'Spring Data JPA',
      'PostgreSQL',
      'JavaScript',
      'Vite',
      'Docker Compose',
    ],
  },
  {
    id: 'currency-monitor',
    name: 'currency-monitor',
    kind: 'Full-stack web app',
    tag: 'java',
    stack: 'Spring Boot · React · Caffeine',
    status: 'complete',
    github: GH + 'currency-monitor',
    image: '/shots/currency.webp',
    imageCaption: 'Exchange-rate dashboard',
    views: [{ src: '/shots/currency-history.webp', caption: 'Historical rates' }],
    description:
      'Pick a currency to see its recorded NBP rates, or keep the ones you follow on a watchlist. A scheduled job saves each published rate once, so later requests can use the history in PostgreSQL.',
    sections: [
      {
        title: 'Features',
        items: [
          'Scheduled rate retrieval, historical data in PostgreSQL and duplicate detection.',
          'REST endpoints for currencies and rates with Caffeine caching.',
          'Multi-module Maven: application logic, NBP client, persistence and API, with unit and integration tests.',
        ],
      },
    ],
    tech: [
      'Java 17',
      'Spring Boot',
      'Multi-module Maven',
      'REST API',
      'PostgreSQL',
      'JPA / Hibernate',
      'Docker',
      'Scheduler',
      'Caffeine',
      'React',
      'TypeScript',
    ],
  },
  {
    id: 'train-assistant',
    name: 'train-assistant',
    kind: 'Web + iOS app',
    tag: 'java',
    stack: 'Java 21 · Spring Boot 4 · Capacitor',
    status: 'deployed',
    github: GH + 'train-assistant',
    image: '/shots/train.webp',
    imageCaption: 'Station and connection search',
    imagePreview: '/shots/train-search.webp',
    views: [{ src: '/shots/train-phone.webp', caption: 'Search on a phone' }],
    description:
      'Choose a departure station, a destination and a time to look up a train in the PKP timetable. The web and iOS apps share the search interface. My Spring backend handles timetable requests and keeps the API key on the server.',
    sections: [
      {
        title: 'Features',
        items: [
          'The Spring Boot backend keeps the API key private and validates queries.',
          'It turns upstream errors (rate limits, TLS, timeouts) into clear messages.',
          'Deployed to a VPS with GitHub Actions.',
        ],
      },
    ],
    tech: [
      'Java 21',
      'Spring Boot 4',
      'RestClient',
      'JavaScript',
      'Capacitor',
      'iOS',
      'Docker Compose',
      'Nginx',
      'GitHub Actions',
    ],
  },
  {
    id: 'library-management-api',
    name: 'library-management-api',
    learning: true,
    kind: 'REST API',
    tag: 'java',
    stack: 'Spring Boot · JPA · OpenAPI',
    status: 'complete',
    github: GH + 'library-management-api',
    image: '/shots/library-api.webp',
    imageCaption: 'Library API endpoints in Swagger UI',
    mediaLayout: 'hidden',
    description:
      'A loan connects one reader to one book. The API checks whether the book is already out before recording a loan and handles its return. You can try the requests directly in Swagger UI.',
    sections: [
      {
        title: 'Features',
        items: [
          'Book filtering and checks against lending an already borrowed book.',
          'PostgreSQL persistence, exception handling and OpenAPI documentation.',
        ],
      },
    ],
    tech: ['Java 21', 'Spring Boot', 'REST API', 'Spring Data JPA', 'PostgreSQL', 'OpenAPI'],
  },
  {
    id: 'task-manager-api',
    name: 'task-manager-api',
    learning: true,
    kind: 'Web app',
    tag: 'java',
    stack: 'Spring Security · Thymeleaf · H2',
    status: 'complete',
    github: GH + 'task-manager-api',
    image: '/shots/task-api-login.webp',
    imageCaption: 'Task Manager sign-in form',
    mediaLayout: 'hidden',
    description:
      "Sign in to create tasks and remove them when they are done. Spring Security keeps each user's list private and reserves account management and the API documentation for administrators.",
    sections: [
      {
        title: 'Features',
        items: [
          'Users list, create and delete their own tasks.',
          'User management and OpenAPI documentation require the admin role.',
          'DTO validation, CSRF protection, JPA and H2.',
        ],
      },
    ],
    tech: ['Java 21', 'Spring Boot', 'Spring Security', 'Spring Data JPA', 'Thymeleaf', 'H2', 'OpenAPI'],
  },
  {
    id: 'task-manager-swing',
    name: 'task-manager-swing',
    learning: true,
    kind: 'Desktop app',
    tag: 'java',
    stack: 'Java 17 · Swing · Maven',
    status: 'complete',
    github: GH + 'task-manager-swing-app',
    image: '/shots/task-swing.webp',
    imageCaption: 'Swing task list with two example tasks',
    mediaLayout: 'hidden',
    description:
      'A small Java desktop app for keeping a task list. Add a name, a description and a priority from 1 to 5, then select a row to delete it. I kept the task model separate from the Swing window.',
    sections: [
      {
        title: 'Features',
        items: ['Swing interface and input validation.', 'Separate task model and manager.'],
      },
    ],
    tech: ['Java 17', 'Java Swing', 'Maven'],
  },
  {
    id: 'library-management-frontend',
    name: 'library-management-frontend',
    learning: true,
    kind: 'API test UI',
    tag: 'web',
    stack: 'JavaScript · Fetch · Nginx',
    status: 'complete',
    github: GH + 'library-management-frontend',
    image: '/shots/library.webp',
    imageCaption: 'Browser interface for library operations',
    mediaLayout: 'hidden',
    description:
      'I built this browser client to exercise the library API by hand. Choose a backend, find a book, register a loan and return it through the same interface.',
    sections: [
      {
        title: 'Features',
        items: [
          'Managing books, users and libraries, filtering, loans and returns.',
          'Configurable backend URL.',
          'Nginx and Docker setup for serving the static files.',
        ],
      },
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'Fetch API', 'Nginx', 'Docker'],
  },
  {
    id: 'personal-site',
    name: 'personal-site',
    learning: true,
    kind: 'Portfolio',
    tag: 'web',
    stack: 'HTML · CSS · JS · Pages',
    status: 'v1',
    github: GH + 'personal-site',
    image: '/shots/portfolio-v1.webp',
    imageCaption: 'Home page of the original portfolio',
    mediaLayout: 'hidden',
    description:
      'The first version of this portfolio put my projects, background and certificates on one bilingual page. I built the language and theme switches in vanilla JavaScript and deployed the static files to GitHub Pages.',
    sections: [{ title: 'Features', items: ['Responsive layouts and mobile navigation.'] }],
    tech: ['HTML', 'CSS', 'JavaScript', 'GitHub Actions', 'GitHub Pages'],
  },
  {
    id: 'php-task-manager',
    name: 'php-task-manager',
    learning: true,
    kind: 'Web app',
    tag: 'php',
    stack: 'PHP · sessions · CSV',
    status: 'complete',
    github: GH + 'php-task-manager',
    image: '/shots/php-tasks.webp',
    imageCaption: 'Task editor and filtered task list',
    description:
      'Sign in to a personal task dashboard, filter the list, or take it with you as a CSV. Each account has its own file, and the app backs it up before saving changes.',
    sections: [
      {
        title: 'Features',
        items: ['Task filtering and sorting, CSV import and export.', 'File backups before saving changes.'],
      },
    ],
    tech: ['PHP', 'HTML', 'CSS', 'Session Auth', 'CSV Storage'],
  },
  {
    id: 'php-library-csv',
    name: 'php-library-csv',
    learning: true,
    kind: 'Web app',
    tag: 'php',
    stack: 'PHP · OOP · CSV',
    status: 'complete',
    github: GH + 'php-library-csv',
    image: '/shots/php-library.webp',
    imageCaption: 'Book catalogue and delete controls',
    mediaLayout: 'compact',
    description:
      'A small PHP catalogue that keeps its books in a CSV file. Adding a title exercises the Book class and its validation, and deleting a row updates the stored catalogue.',
    sections: [
      {
        title: 'Features',
        items: ['A Book class with field validation.', 'Form handling and CSV storage for book records.'],
      },
    ],
    tech: ['PHP', 'HTML', 'CSS', 'CSV Storage', 'OOP', 'Form Handling'],
  },
  {
    id: 'sisyphus-the-mushroom',
    name: 'sisyphus-the-mushroom',
    kind: '2D action RPG',
    tag: 'game',
    stack: 'Java 21 · no engine',
    status: 'demo',
    github: GH + 'sisyphus-the-mushroom-game',
    image: '/village-night.webp',
    imageCaption: 'The village at night',
    views: [
      { src: '/boss.webp', caption: 'Slime King: a three-phase boss' },
      { src: '/forest.webp', caption: 'Forest trails and a minimap' },
    ],
    description:
      'Explore the forest, face the Slime King and return to the village between runs. I wrote it from scratch in Java, from pixel rendering to the audio mixer.',
    game: true,
  },
  {
    id: 'text-novel-engine',
    name: 'text-novel-engine',
    kind: 'Text game engine',
    tag: 'game',
    stack: 'Java · Swing · Gradle',
    status: 'complete',
    github: GH + 'text-novel-engine',
    image: '/shots/text-novel.webp',
    imageCaption: 'Story choices in the Java desktop player',
    mediaLayout: 'hidden',
    description:
      'Write scenes and branching choices in an external Java story file. The engine finds and compiles the file, then lets a reader choose the next scene in its Swing player.',
    sections: [
      {
        title: 'Features',
        items: [
          'A hierarchical story model.',
          'Discovery, compilation and loading of external Java story files.',
        ],
      },
    ],
    tech: ['Java', 'Swing UI', 'Gradle', 'Engine Architecture', 'State Management', 'Runtime Compilation'],
  },
] as const satisfies readonly ProjectData[];

/** Projects shown first, in this order; the rest keep their order after them. */
const ORDER: readonly ProjectId[] = [
  'hourforge',
  'serwio',
  'sisyphus-the-mushroom',
  'sllapp-sign-language-learning-game',
  'train-assistant',
  'helpdesk',
  'currency-monitor',
  'text-novel-engine',
];
export const FEATURED: ReadonlySet<ProjectId> = new Set([
  'hourforge',
  'serwio',
  'sisyphus-the-mushroom',
  'sllapp-sign-language-learning-game',
]);

const rank = (id: ProjectId) => {
  const i = ORDER.indexOf(id);
  return i < 0 ? 99 : i;
};

export const PROJECTS: readonly Project[] = [...ALL].sort((a, b) => rank(a.id) - rank(b.id));
export const MAIN_PROJECTS = PROJECTS.filter((p) => !p.learning);
export const LEARNING_PROJECTS = PROJECTS.filter((p) => p.learning);
export const PROJECTS_BY_ID = Object.fromEntries(PROJECTS.map((p) => [p.id, p])) as {
  [P in (typeof ALL)[number] as P['id']]: Project & P;
};
/** For keys that are only known at run time. */
export const findProject = (id: string): Project | undefined => PROJECTS.find((p) => p.id === id);

/** "owner/name" of the project's repository, for API paths. */
export const repoName = (p: Project) => p.github.replace('https://github.com/', '');

/** The window key a project opens (the game has its own page). */
export const windowKeyFor = (p: Project) => (p.game ? 'sisyphus-game' : p.id);

export const PROJECT_IMAGE_WINDOW_PREFIX = 'project-image:';

export function projectScreens(project: Project): { src: string; caption: string; preview?: string }[] {
  return [
    { src: project.image, caption: project.imageCaption, preview: project.imagePreview },
    ...(project.views ?? []),
  ];
}
