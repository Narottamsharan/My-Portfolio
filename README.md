# Narottam Sharan – Performance Video Editor

The portfolio at <https://narottamvisuals.in>. 25 videos, each with its own page, a showreel, and a contact form for job offers and freelance projects.

## Start

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. No keys are needed.

| Command | What it does |
|---|---|
| `npm run dev` | Shows the site while you work on it |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run preview` | Shows the finished site at <http://127.0.0.1:4173>, with the same headers as on Vercel |
| `npm run videos` | Puts new and changed videos on the site, see [How to send your videos](HOW_TO_SEND_VIDEOS.md) |
| `npm run profile` | Makes a one-page PDF from the site’s data, in `design-proposal/`. It is not on the site |
| `npm run lint` | Checks the types |
| `npm run check` | Everything before publishing: types, tests, build, and the finished site in a real browser |
| `npm test` | Only the quick tests, without a browser |
| `npm run test:site` | Only the browser tests, on the last build |
| `npm run measure` | Measures how fast the last build opens |

`npm run videos` needs ffmpeg. It, `npm run profile` and the browser tests need Chrome or Edge. The tests can only reach this computer: they never send an email or count a visit.

## Where to change things

| I want to change | File |
|---|---|
| Videos, their titles, captions and page texts | `video-inbox/`, then `npm run videos` |
| Names of the video groups | `src/data/groups.json` |
| The top three, the showreel, the skills, the hiring facts | `src/data/page.ts` |
| Jobs, services, tools, certificates, links | `src/data/` |
| Photos | `public/images/`, their list is in `src/data/photos.ts` |
| Titles and descriptions for Google | `src/seo.ts` |
| Colours, sizes, the phone version | `src/styles/main.css`, `src/styles/phone.css` |
| Google Analytics | `src/data/analytics.ts`, the privacy page is `src/pages/Privacy.tsx` |
| Security headers and redirects | `vercel.json` |

The resume people download is `public/narottam-sharan-resume.pdf`. To update it, replace that file and keep its name.

## How it works

React writes every page as finished HTML when the site is built. The browser gets no React. Only the start page loads a small script, for the moving previews, the player, the 3D scenes and the form. The video pages work without JavaScript, they only load a small file that counts the visit.

```text
video-inbox/      your original videos (only on this computer) and a text file for each
public/media/     the website versions: full video, silent preview, covers
public/images/    photos
public/og/        pictures for shared links
src/data/         all words and lists
src/sections/     the parts of the start page
src/pages/        start page, video page, page not found, PDF profile
src/site/         the script of the start page
src/styles/       the look
scripts/          build, preview, check, video and PDF tools
tests/            unit/ for the code, site/ for the finished site, tools/ that both use
```

## Contact

**Narottam Sharan**, performance video editor and motion designer

- Portfolio: <https://narottamvisuals.in>
- Email: narottamsharan.work@gmail.com
- Instagram: <https://instagram.com/narottam_sharan>
- LinkedIn: <https://www.linkedin.com/in/narottam-sharan-18b203218>

## License

This project is a personal portfolio. All media, branding and showcased work remain the property of their respective owners.
