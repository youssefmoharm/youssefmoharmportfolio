# Youssef Moharm: portfolio

My personal site, in English and Arabic with light and dark themes. It has project case studies, short engineering notes, certificates, a few small in-browser demos and an assistant that answers questions about my work.

**Live:** https://youssefmoharmportfolio.vercel.app

## Stack

React 19 and Vite, Tailwind CSS 3, Framer Motion, Three.js and Lenis, hosted on Vercel. Two serverless functions run the assistant (Claude API) and the contact form (Resend).

## Run it

Needs Node 22.

```bash
npm ci
npm run dev       # http://localhost:5173
npm run lint
npm run build     # output in dist/, one HTML file per page, 404.html and sitemap.xml
npm test          # run after a build to include the page checks
```

The site works without configuration. These settings in the Vercel project turn on the rest:

| Name | Used for | Without it |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Assistant, `api/ask.js` | The chat button is hidden |
| `RESEND_API_KEY` | Contact form, `api/contact.js` | The form opens the visitor's email app |
| `CONTACT_TO`, `CONTACT_FROM` | Contact form addresses | Built-in defaults |

## Layout

```text
api/ask.js         assistant endpoint, limited to 20 questions per hour per visitor
api/contact.js     contact form endpoint, limited to 5 messages per hour per visitor
src/data/          all content: projects, case studies, notes, Arabic copy
src/i18n/          interface strings
src/sections/      home page sections
src/pages/         case study, notes, now, uses, lab, 404
src/components/    header, chat, terminal, 3D scenes
src/lib/           router, preferences, assistant knowledge, in-browser demos
scripts/           writes the per-page HTML after a build
cv/                source of the CV
public/            CV, certificates, project screenshots, video
tests/             content and library checks, run in CI
```

To add or edit a project, change `src/data/portfolioData.js` and its Arabic text in `src/data/ar.js`. The tests fail if an image or certificate it points to is missing.

Page titles, descriptions and the site address are in `src/lib/site.js`. When a custom domain is connected, change `SITE` there, and the address in `index.html` and `public/robots.txt`.

To update the CV, edit `cv/resume.html`, print it to PDF from Chrome, and save it as `public/Youssef-Moharm-resume.pdf`.

## Licence

The code is under the [MIT licence](LICENSE). My CV, certificates, photo, video and written content are not covered by it.
