export const CLUB_LINKS = {
  instagram: 'https://www.instagram.com/pjaitk/',
  linkedin: 'https://www.linkedin.com/company/pjatk-ai/',
  board: 'https://github.com/orgs/PJATK-AI/projects/1',
};

/** Posts from the club’s Instagram, newest first: by event date where the graphic gives one, else by post date. */
export const CLUB_EVENTS = [
  {
    date: '4 Dec 2026',
    title: 'SLLAPP: the sign language game',
    image: '/club-sllapp.jpg',
    position: 'top',
    href: 'https://www.instagram.com/p/Dgh_11bkcFG/',
  },
  {
    date: '25 Nov 2026',
    title: 'Responsible AI: talk by Dr Olgun Aydın',
    image: '/club-responsible-ai.jpg',
    position: 'top',
    href: 'https://www.instagram.com/p/DgKQnYaxhot/',
  },
  {
    date: '23 Nov 2026',
    title: 'The club team for 2026/27',
    image: '/team-2026.jpg',
    href: 'https://www.instagram.com/p/DgF0W3MEbln/',
  },
  {
    date: '23 Nov 2026',
    title: 'PJATK{AI} in 6 slides',
    image: '/welcome.jpg',
    href: 'https://www.instagram.com/p/DgFzu1IkTvH/',
  },
  {
    date: '18 Nov 2026',
    title: 'CV through a recruiter’s eyes, workshop',
    image: '/club-cv-workshop.jpg',
    href: 'https://www.instagram.com/p/DgKQjbPxATF/',
  },
  {
    date: '12 Nov 2026',
    title: 'Agents beyond the demo, Trójmiasto AI Meetup #2',
    image: '/club-ai-meetup.jpg',
    position: 'top',
    href: 'https://www.instagram.com/p/DgKP3uFESPx/',
  },
  {
    date: '5 Nov 2026',
    title: 'Claude Community Trójmiasto #2',
    image: '/meetup-claude-community.jpg',
    href: 'https://www.instagram.com/p/DgHfi7QEcTS/',
  },
  {
    date: '28 Oct 2026',
    title: 'Trip to PyData Trójmiasto',
    image: '/pydata-trojmiasto.jpg',
    href: 'https://www.instagram.com/p/DgHfNxXEW_2/',
  },
];

export type SllappMedia = {
  id: string;
  src: string;
  label: string;
  caption: string;
  width: number;
  height: number;
  video?: { hdr: string; sdr: string };
};

export const SLLAPP_SCREENS = [
  {
    id: 'start',
    src: '/shots/sll-start-ranking.webp',
    label: 'Start screen',
    caption: 'Start: nick, hand and the best players',
    width: 1600,
    height: 1000,
  },
  {
    id: 'round',
    src: '/shots/sll-round.webp',
    label: 'Live round',
    caption: 'A round: sign L, then I, S',
    width: 1000,
    height: 626,
  },
  {
    id: 'results',
    src: '/shots/sll-round-end.webp',
    label: 'Results',
    caption: 'End of the round and the ranking',
    width: 1000,
    height: 626,
  },
] as const satisfies readonly SllappMedia[];

export const SLLAPP_LAB_PHOTOS = [
  {
    id: 'lab-round',
    src: '/shots/sll-lab-round.webp',
    label: 'Round test',
    caption: 'Playing a round on the vertical screen',
    width: 900,
    height: 1056,
  },
  {
    id: 'lab-camera',
    src: '/shots/sll-lab-camera.webp',
    label: 'Camera setup',
    caption: 'Framing the camera before a round',
    width: 900,
    height: 1600,
  },
] as const satisfies readonly SllappMedia[];

export const SLLAPP_BOOTH = [
  {
    id: 'booth-film',
    src: '/shots/sll-booth-round-cover.webp',
    video: {
      hdr: '/shots/sll-booth-round-hlg.mp4',
      sdr: '/shots/sll-booth-round-sdr.mp4',
    },
    label: 'Watch the round',
    caption: 'Fingerspelling at the PJATK booth',
    width: 960,
    height: 960,
  },
  {
    id: 'booth-round',
    src: '/shots/sll-booth-round.webp',
    label: 'Signing O',
    caption: 'Signing O in PROCENT, with the hand landmarks on the monitor',
    width: 900,
    height: 1600,
  },
  {
    id: 'booth-setup',
    src: '/shots/sll-booth-setup.webp',
    label: 'The station',
    caption: 'The webcam and start screen at the PJATK booth',
    width: 1080,
    height: 1440,
  },
] as const satisfies readonly SllappMedia[];

export const SLLAPP_MEDIA: readonly SllappMedia[] = [
  ...SLLAPP_SCREENS,
  ...SLLAPP_LAB_PHOTOS,
  ...SLLAPP_BOOTH,
];

export const SLLAPP_WALKTHROUGH = [
  {
    label: 'Camera',
    title: 'Track the hand',
    image: SLLAPP_LAB_PHOTOS[1],
    text: 'The player picks a hand and signs to the camera. MediaPipe finds 21 landmarks on that hand in the browser.',
    contribution: 'I built the WebSocket session that sends landmark samples to the game backend.',
  },
  {
    label: 'Recognition',
    title: 'Recognise the letter',
    image: SLLAPP_SCREENS[1],
    text: "A teammate's Python classifier predicts a letter from the landmarks. The backend checks for three confident matches in a row and a minimum hold time.",
    contribution: 'I connected the classifier to the game and wrote the rules for accepting a prediction.',
  },
  {
    label: 'Score',
    title: 'Add to the score',
    image: SLLAPP_SCREENS[2],
    text: "Once the letter is accepted, the engine adds points and advances to the next letter. When time runs out, the round's score can appear on the leaderboard.",
    contribution: 'I implemented the scoring flow and built the ranking API with SQLite storage.',
  },
] as const;

/** How a sign becomes a point; `mine` marks the parts Maciej built. */
export const SLLAPP_PIPELINE = [
  {
    layer: 'browser',
    title: 'Camera + hand tracking',
    text: 'Vue 3 and MediaPipe find 21 hand landmarks per frame.',
  },
  {
    layer: 'websocket',
    title: 'Session stream',
    text: 'Samples with sequence numbers, limits, reconnects.',
    mine: true,
  },
  {
    layer: 'spring boot',
    title: 'Game engine',
    text: 'Rounds, rules, a letter counts after 3 stable predictions.',
    mine: true,
  },
  {
    layer: 'python',
    title: 'Letter model',
    text: 'Trained classifier served over HTTP. Built by a teammate.',
  },
  {
    layer: 'rest + sqlite',
    title: 'Ranking',
    text: 'Stores scores and serves them back to the game.',
    mine: true,
  },
];
