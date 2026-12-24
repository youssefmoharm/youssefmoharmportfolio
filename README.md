# Youssef Moharm's portfolio

Live at [youssefmoharmportfolio.vercel.app](https://youssefmoharmportfolio.vercel.app), in English and Arabic (`/ar`).

React 19, Vite, Tailwind CSS, Framer Motion and Three.js, hosted on Vercel.

## Run it

```sh
npm install
npm run dev      # local site, without the /api functions
npm run lint
npm run build    # site plus one HTML file per page, 404.html and sitemap.xml
npm test         # run after a build to include the page checks
```

## Where things are

| What | Where |
| --- | --- |
| Projects, skills, experience, certificates | `src/data/portfolioData.js`, Arabic in `src/data/ar.js` |
| Case studies and notes | `src/data/cases.js`, `src/data/notes.js` |
| Interface text, both languages | `src/i18n/strings.js` |
| Site address, page list, titles and descriptions | `src/lib/site.js` |
| CV source | `cv/resume.html` |

To update the CV, edit `cv/resume.html`, print it to PDF from Chrome, and save it as `public/Youssef-Moharm-resume.pdf`.

When a custom domain is connected, change `SITE` in `src/lib/site.js`, and the address in `index.html` and `public/robots.txt`.

## Environment variables

Set these in the Vercel project. The site works without them.

| Name | Used for | Without it |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | "Ask my portfolio" chat, `api/ask.js` | The chat button is hidden |
| `RESEND_API_KEY` | Contact form, `api/contact.js` | The form opens the visitor's email app |
| `CONTACT_TO`, `CONTACT_FROM` | Contact form addresses | Built-in defaults |
