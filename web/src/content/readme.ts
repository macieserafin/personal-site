/**
 * The README window's text. The window renders it, and so does the full-text version of the site
 * for AI readers (`digest.ts`), so both always say the same thing. `{{token}}` values are live.
 */
export type ReadmeItem = { lead: string; text: string };
export type ReadmeSection = { heading: string; items?: ReadmeItem[]; paragraphs?: string[] };

export const README_TITLE = '# maciej-serafin';
export const README_INTRO = 'Java & Spring developer from Gdańsk.';

export const README_SECTIONS: ReadmeSection[] = [
  {
    heading: '## Status',
    items: [
      {
        lead: 'Studying:',
        text: 'Computer Science at PJATK, Cybersecurity, semester {{pjatk.semester}} of 7, full-time',
      },
      { lead: 'Working:', text: 'supervisor at Solid MCG since 2024' },
      { lead: 'Looking for:', text: 'an internship or first backend role in Java & Spring' },
      {
        lead: 'Available:',
        text: 'right away. My current employer has agreed to end my contract by mutual consent as soon as I start in IT.',
      },
    ],
  },
  {
    heading: '## How I got here',
    paragraphs: [
      'It started with games and questions. Why does the character walk up when I press up? How does the computer know what I want? As a kid I asked so many of them that I wore people out. Hardware never pulled me in. Software did: games, apps and the way they are built.',
      'My first code was HTML and CSS, plain and ugly pages that I had a lot of fun making. In 7th grade I signed up for extra C# classes and spent two years on the basics. When I chose an IT technical school, I already knew I wanted to be a programmer. There I learned to dig: search for answers, find pieces of code and put them together into something that works.',
      "At school we wrote down a concept for a game, and I came back to it when I started university. I didn't want to learn Unity or Unreal, so I followed YouTube tutorials for simple games and kept combining what I learned. The prototypes grew into one codebase I wrote from scratch: rendering, lighting, audio and saves. Today it runs the whole first chapter of a story-driven top-down shooter. The public demo is a short technical slice of it.",
      'At university I found web development, and backend most of all: business logic and databases. I fell for Java, and Spring was exactly what I was looking for. It taught me to design ERD schemas, REST APIs and WebSocket communication. Next I want to learn backend in C# with ASP.NET Core, and after that try other popular backend languages: Python, Go, Kotlin and TypeScript on Node.js.',
      'My job changed how I write code. Every commit and pull request has to be consistent and checked, because years of work taught me to keep things in order. Running a team there taught me to plan work, and I used that on SLLAPP.',
    ],
  },
  {
    heading: '## How I work',
    items: [
      {
        lead: 'I start on paper.',
        text: 'I write down whatever is in my head, however messy. Then I use AI to turn the notes into a plan, and I edit and check it until the pieces fit together.',
      },
      {
        lead: 'When I get stuck,',
        text: "AI is my first lifeline, and research confirms what it told me. It's easier to search for a claim than for an answer to a question, so that's how I know the AI isn't making things up.",
      },
      {
        lead: 'For tests,',
        text: 'I pick the area and the flow I expect and describe them. Then I generate the tests and step through each one to check it follows that flow.',
      },
      {
        lead: 'AI is part of my daily toolkit.',
        text: 'As a member of an AI research club I treat it as part of how software is built now, and I use it with care.',
      },
      {
        lead: 'In a team',
        text: 'I can lead or work under someone, as long as the work is organised and the workflow is clear.',
      },
    ],
    paragraphs: ["I'm looking for an ambitious team that puts heart and effort into what it builds."],
  },
];

export const CONTACT = {
  email: 'macieserafin@gmail.com',
  github: 'https://github.com/macieserafin',
  linkedin: 'https://www.linkedin.com/in/maciej-serafin-4b2739174/',
};
