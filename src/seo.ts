import { HEADLINES } from './data/headlines';
import { OFFER } from './data/page';
import { PERSONAL_INFO } from './data/personal';
import { SERVICES, TOOLKIT } from './data/services';
import { address, cover, full, time, VIDEOS, type Video } from './data/videos';

// Everything search engines and link previews read. scripts/prerender.mjs writes it into each page.
export const SITE = 'https://narottamvisuals.in';
const NAME = PERSONAL_INFO.name;
const PERSON = { '@id': `${SITE}/#narottam` };

const HOME = {
  title: `Performance Video Editor for DTC Brands | ${NAME}`,
  description: `Remote video editor for D2C brands and agencies in the US, UAE and worldwide. Meta ads, reels, product films, motion graphics and AI video by ${NAME}.`,
};

/** What only the video's own page shows. It comes from the text file in video-inbox. */
export interface PageText { id: string; page: string; uploaded: string; story: string[] }

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = (video: Video) => `${SITE}${address(video)}`;
const summary = (video: Video) => `${video.text} Edited by ${NAME}${video.client ? ` for ${video.client}` : ''}. Length ${time(video.seconds)}.`;

interface Page { path: string; title: string; description: string; image: string; imageAlt: string; schema: object[]; index?: boolean }

const head = ({ path, title, description, image, imageAlt, schema, index = true }: Page) => [
  `<title>${escape(title)}</title>`,
  `<meta name="description" content="${escape(description)}" />`,
  ...(index ? [`<link rel="canonical" href="${SITE}${path}" />`, '<meta name="robots" content="max-image-preview:large, max-video-preview:-1" />'] : ['<meta name="robots" content="noindex" />']),
  '<meta property="og:type" content="website" />',
  `<meta property="og:site_name" content="${NAME}" />`,
  `<meta property="og:url" content="${SITE}${path}" />`,
  `<meta property="og:title" content="${escape(title)}" />`,
  `<meta property="og:description" content="${escape(description)}" />`,
  `<meta property="og:image" content="${SITE}${image}" />`,
  '<meta property="og:image:width" content="1200" />',
  '<meta property="og:image:height" content="630" />',
  `<meta property="og:image:alt" content="${escape(imageAlt)}" />`,
  '<meta name="twitter:card" content="summary_large_image" />',
  ...(schema.length ? [`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c')}</script>`] : []),
].join('\n    ');

export const homeHead = () => head({
  path: '/',
  ...HOME,
  image: '/og.jpg',
  imageAlt: `${NAME}, next to the words: ${[...HEADLINES[0].setup, HEADLINES[0].hit].join(' ')}`,
  schema: [
    { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: NAME, inLanguage: 'en', publisher: PERSON },
    { '@type': 'ProfilePage', '@id': `${SITE}/#page`, url: `${SITE}/`, name: HOME.title, isPartOf: { '@id': `${SITE}/#site` }, mainEntity: PERSON },
    {
      '@type': 'Person',
      ...PERSON,
      name: NAME,
      url: `${SITE}/`,
      image: `${SITE}${PERSONAL_INFO.profileImage}`,
      description: HOME.description,
      jobTitle: 'Video Editor',
      worksFor: { '@type': 'Organization', name: 'YZen Media' },
      address: { '@type': 'PostalAddress', addressLocality: 'Bhilai', addressRegion: 'Chhattisgarh', addressCountry: 'IN' },
      knowsAbout: [...SERVICES.map((service) => service.title), ...TOOLKIT],
      sameAs: [PERSONAL_INFO.linkedin, PERSONAL_INFO.youtube, PERSONAL_INFO.instagram],
    },
    // The offer on the page, for companies in any country.
    {
      '@type': 'Service',
      '@id': `${SITE}/#services`,
      name: OFFER.title,
      description: OFFER.text,
      serviceType: 'Video editing',
      url: `${SITE}/#services`,
      provider: PERSON,
      areaServed: [...['United States', 'United Arab Emirates', 'United Kingdom'].map((name) => ({ '@type': 'Country', name })), 'Worldwide'],
      audience: { '@type': 'BusinessAudience', audienceType: 'DTC brands and marketing agencies' },
      hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Video editing services', itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.description } })) },
    },
  ],
});

export const videoHead = (video: Video, text: PageText) => head({
  path: address(video),
  title: `${text.page} | ${NAME}`,
  description: summary(video),
  image: `/og/${video.id}.jpg`,
  imageAlt: `A frame from ${video.title}`,
  schema: [
    {
      '@type': 'VideoObject',
      '@id': `${url(video)}#video`,
      name: video.title,
      description: text.story[0] ?? video.text,
      thumbnailUrl: [`${SITE}${cover(video)}`, `${SITE}/og/${video.id}.jpg`],
      uploadDate: text.uploaded,
      duration: `PT${Math.floor(video.seconds / 60)}M${video.seconds % 60}S`,
      contentUrl: `${SITE}${full(video)}`,
      editor: { '@type': 'Person', ...PERSON, name: NAME, url: `${SITE}/` },
      mainEntityOfPage: url(video),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: NAME, item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: video.title, item: url(video) },
      ],
    },
  ],
});

export const notFoundHead = () => head({ path: '/', title: `Page not found | ${NAME}`, description: 'There is no page at this address.', image: '/og.jpg', imageAlt: '', schema: [], index: false });

// Visitors need this page, a search for the name does not.
export const privacyHead = () => head({ path: '/privacy/', title: `Privacy | ${NAME}`, description: 'What this site counts, what the contact form sends, and how to switch counting off.', image: '/og.jpg', imageAlt: '', schema: [], index: false });

export const sitemap = (texts: PageText[]) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url><loc>${SITE}/</loc></url>
${VIDEOS.map((video, i) => `  <url>
    <loc>${url(video)}</loc>
    <video:video>
      <video:thumbnail_loc>${SITE}${cover(video)}</video:thumbnail_loc>
      <video:title>${escape(video.title)}</video:title>
      <video:description>${escape(texts[i].story[0] ?? video.text)}</video:description>
      <video:content_loc>${SITE}${full(video)}</video:content_loc>
      <video:duration>${video.seconds}</video:duration>
      <video:publication_date>${texts[i].uploaded}</video:publication_date>
    </video:video>
  </url>`).join('\n')}
</urlset>
`;
