import { renderToStaticMarkup } from 'react-dom/server';
import texts from './data/video-pages.json';
import { SHOWREEL, SHOWREEL_TALL } from './data/page';
import { address, VIDEOS } from './data/videos';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import VideoPage from './pages/VideoPage';
import { homeHead, notFoundHead, sitemap, videoHead } from './seo';

export interface Output { path: string; file: string; head: string; body: string; script: boolean }

/** Every page of the site. Only the start page gets the script. */
export const pages = (): Output[] => [
  { path: '/', file: 'index.html', head: homeHead(), body: renderToStaticMarkup(<Home />), script: true },
  ...VIDEOS.map((video, i) => ({
    path: address(video),
    file: `work/${video.id}/index.html`,
    head: videoHead(video, texts[i]),
    body: renderToStaticMarkup(<VideoPage video={video} story={texts[i].story} />),
    script: false,
  })),
  { path: '/404', file: '404.html', head: notFoundHead(), body: renderToStaticMarkup(<NotFound />), script: false },
];

export const siteMap = () => sitemap(texts);

/** The names of the files in public/media and public/og that the site uses. */
export const shown = [...VIDEOS, SHOWREEL, SHOWREEL_TALL].map((video) => video.id);

/** The one-page PDF for recruiters, see scripts/make-profile.mjs. */
export const profile = (font: string) => `<!doctype html>${renderToStaticMarkup(<Profile font={font} />)}`;
