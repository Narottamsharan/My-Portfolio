import { renderToStaticMarkup } from 'react-dom/server';
import { GA_ID } from './data/analytics';
import texts from './data/video-pages.json';
import { SHOWREEL, SHOWREEL_TALL } from './data/page';
import { address, VIDEOS } from './data/videos';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';
import Profile from './pages/Profile';
import VideoPage from './pages/VideoPage';
import { homeHead, notFoundHead, privacyHead, sitemap, videoHead } from './seo';

export interface Output { path: string; file: string; head: string; body: string; script: 'main' | 'visits' | '' }

// Only the start page gets the whole script. The others at most count the visit.
const visits = GA_ID ? 'visits' : '';

/** Every page of the site. */
export const pages = (): Output[] => [
  { path: '/', file: 'index.html', head: homeHead(), body: renderToStaticMarkup(<Home />), script: 'main' },
  ...VIDEOS.map((video, i) => ({
    path: address(video),
    file: `work/${video.id}/index.html`,
    head: videoHead(video, texts[i]),
    body: renderToStaticMarkup(<VideoPage video={video} story={texts[i].story} />),
    script: visits as Output['script'],
  })),
  { path: '/privacy/', file: 'privacy/index.html', head: privacyHead(), body: renderToStaticMarkup(<Privacy />), script: visits },
  { path: '/404', file: '404.html', head: notFoundHead(), body: renderToStaticMarkup(<NotFound />), script: '' },
];

export const analytics = GA_ID;
export const siteMap = () => sitemap(texts);

/** The names of the files in public/media and public/og that the site uses. */
export const shown = [...VIDEOS, SHOWREEL, SHOWREEL_TALL].map((video) => video.id);

/** The one-page PDF for recruiters, see scripts/make-profile.mjs. */
export const profile = (font: string) => `<!doctype html>${renderToStaticMarkup(<Profile font={font} />)}`;
