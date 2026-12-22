import { PROJECTS_BY_ID } from './projects';

/**
 * Text of the two Sisyphus windows ("how it's built" and "developer tools"). The windows render it,
 * and so does the full-text version of the site for AI readers (`digest.ts`).
 */
export const SISYPHUS_INTRO =
  'A top-down 2D action RPG in hand-made pixel art. When you fall in the forest, you wake up in the village with your progress and head back out a little stronger. The first chapter runs from the prologue, through a quiet village and its people, to the first boss, the Slime King.';

/** Two columns of two blocks each, in reading order. */
export const SISYPHUS_FEATURES = [
  {
    title: 'Combat with a swap rhythm',
    text: 'Short sword, heavy sword, pistol and shotgun. Swapping mid-fight gives a damage bonus, and ranged hits mark enemies that melee attacks detonate.',
  },
  {
    title: 'Day, night and the village',
    text: 'A full day and night cycle with local lighting, a village whose residents react to what you do, and a forest with a map and shortcuts.',
  },
  {
    title: 'Story you read in the world',
    text: 'Notes, pages and reports you pick up and re-read, short conversations, and visual-novel scenes where a moment needs them.',
  },
  {
    title: 'Engineering without an engine',
    text: 'A custom PCM mixer, a CPU lighting pipeline, versioned saves with migration and about 28,000 lines of Java, with tests running in CI.',
  },
] as const;

export const SISYPHUS_CHIPS = ['Java 21', 'Swing', '2D tile engine', 'game loop', 'map editor', 'PCM mixer'];

export const SISYPHUS_DEMO = `${PROJECTS_BY_ID['sisyphus-the-mushroom'].github}/releases/latest/download/SisyphusTheMushroom-Demo.jar`;

export const TOOLS_INTRO =
  'A game without an engine also needs its own tools. I built these in Java and Swing next to the game. They load the same code as the game, so what I see in an editor is what the player gets.';

export const TOOLS_NOTE =
  'The tools stay private, so the public repository has the game code and the demo but not the editors.';

/** The window that shows one tool screenshot large; the screenshot's src is the window item. */
export const TOOL_IMAGE_WINDOW = 'sisyphus-tool-image';

export const TOOLS = [
  {
    name: 'World Editor',
    src: '/shots/sisyphus-world-editor.webp',
    alt: 'World Editor with the village map, the tile palette and the entity panel',
    width: 1300,
    height: 760,
    pixel: false,
    text: 'I paint maps from a palette of 247 tiles, then place keys, chests, documents, portals, NPCs and enemies on top. Each placement keeps a stable ID, Validate reports missing fields and tile collisions, and Play from click starts the game from the unsaved draft.',
  },
  {
    name: 'Story Editor',
    src: '/shots/sisyphus-story-editor.webp',
    alt: 'Story Editor playing the Slime King introduction scene in its preview',
    width: 1300,
    height: 760,
    pixel: false,
    text: "The chapter's scenes live in 43 .story scripts. The editor shows a script as blocks or as source, compiles it with the game's own resolver and plays it in a separate session, with pause, single frames, steps and breakpoints. Here it plays the Slime King's entrance.",
  },
  {
    name: 'Map generator',
    src: '/shots/sisyphus-map-generator.webp',
    alt: 'A 160 by 120 forest map generated from code: clearings, trails, a river, lakes and a quarry',
    width: 1280,
    height: 960,
    pixel: true,
    text: 'This 160 × 120 forest comes from code. Clearings are seeded blobs and trails are paths between points, so one changed line rebuilds the whole map the same way every time. Other generators draw sprites, tiles and fonts.',
  },
] as const;

export const CERT_TEXT =
  'I completed this Cisco Networking Academy course at Polsko-Japońska Akademia Technik Komputerowych on 30 June 2026.';
