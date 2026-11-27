export type StackTile = {
  label: string;
  note?: string;
  title: string;
  tags: string[];
  /** core = the big Java & Spring tile */
  size?: 'core' | 'wide';
};

/** Skills grid, strongest first. */
export const STACK: StackTile[] = [
  {
    label: '[1] backend',
    title: 'Java & Spring',
    size: 'core',
    tags: [
      'Java 17 / 21',
      'Spring Boot',
      'Spring Security',
      'Spring Data JPA',
      'Hibernate',
      'REST',
      'OAuth 2.0 / OIDC',
      'TOTP',
      'Flyway',
    ],
  },
  {
    label: '[2] testing',
    note: '{{hf.allTests}} in hourforge',
    title: 'Testing',
    size: 'wide',
    tags: ['JUnit 5', 'Mockito', 'MockMvc', 'Testcontainers', 'Vitest', 'Playwright'],
  },
  { label: '[3] data', title: 'Databases', tags: ['PostgreSQL', 'MariaDB', 'SQL'] },
  { label: '[4] web', title: 'Web', tags: ['React', 'TypeScript', 'Vite', 'PHP'] },
  {
    label: '[5] ops',
    note: 'runs hourforge.pl',
    title: 'Linux & delivery',
    size: 'wide',
    tags: [
      'Docker',
      'Compose',
      'GitHub Actions',
      'GHCR',
      'Caddy',
      'Nginx',
      'Bash',
      'SSH',
      'Prometheus',
      'restic',
    ],
  },
  { label: '[6] net', note: 'CCNA ITN', title: 'Networks', tags: ['TCP/IP', 'IPv4/IPv6', 'subnetting'] },
  { label: '[7] cs', title: 'CS basics', tags: ['algorithms', 'C#', 'C++', 'ASM'] },
  { label: '[8] tools', title: 'Tooling', tags: ['Git', 'Maven', 'Gradle', 'IntelliJ', 'OpenAPI'] },
  { label: '[9] ai', title: 'AI workflow', tags: ['Claude', 'Codex', 'agents'] },
  {
    label: '[10] people',
    title: 'Team & process',
    size: 'wide',
    tags: ['Scrum', 'Jira', 'team coordination', 'English B2'],
  },
];
