// The photos on the start page. Each one exists in a few widths, and the browser takes the one that fits.
// To replace a photo, keep the file names and widths in public/images, or change them here.
export interface Photo { path: string; widths: number[]; width: number; height: number; alt: string }

export const PHOTOS = {
  hero: { path: '/images/profile/hoodie-green', widths: [640, 1000, 1430], width: 1430, height: 1880, alt: 'Narottam Sharan in a black hoodie, between two glass blocks marked Pr and Ae' },
  about: { path: '/images/about/laptop', widths: [640, 1000, 1495], width: 1000, height: 1177, alt: 'Narottam smiling at a laptop, with earphones in' },
  contact: { path: '/images/workspace/on-set', widths: [640, 1025, 1337], width: 1025, height: 1535, alt: 'Two people setting up a camera on a gimbal during a night shoot' },
  skills: { path: '/images/skills/night-city-tall', widths: [690], width: 690, height: 1226, alt: '' },
} satisfies Record<string, Photo>;
