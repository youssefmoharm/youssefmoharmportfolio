# Youssef Moharm: portfolio

My personal site, in English and Arabic with light and dark themes. It has project case studies, short engineering notes, certificates, a few small in-browser demos and an assistant that answers questions about my work.

**Live:** https://youssefmoharmportfolio.vercel.app

## Stack

React 19 and Vite, Tailwind CSS 3, Framer Motion, Three.js and Lenis, hosted on Vercel. The assistant is one serverless function that calls the Claude API.

## Run it

Needs Node 22.

```bash
npm ci
npm run dev       # http://localhost:5173
npm run lint
npm test
npm run build     # output in dist/
```

The site needs no configuration. The assistant (`api/ask.js`) reads `ANTHROPIC_API_KEY` from the Vercel project settings. Without a key, or under `npm run dev`, the chat falls back to a keyword search over the same content.

## Layout

```text
api/ask.js         assistant endpoint, limited to 20 questions per hour per visitor
src/data/          all content: projects, case studies, notes, Arabic copy
src/i18n/          interface strings
src/sections/      home page sections
src/pages/         case study, notes, now, uses, 404
src/components/    header, chat, terminal, 3D scenes
src/lib/           router, preferences, assistant knowledge, in-browser demos
public/            CV, certificates, project screenshots, video
tests/             content and library checks, run in CI
```

To add or edit a project, change `src/data/portfolioData.js` and its Arabic text in `src/data/ar.js`. The tests fail if an image or certificate it points to is missing.

## Licence

The code is under the [MIT licence](LICENSE). My CV, certificates, photo, video and written content are not covered by it.
