import { findVideo, type Video } from './videos';

// The words and choices on the start page. Change them here.

// The showreel: public/media/showreel.mp4 (wide) and showreel-tall.mp4 (phones), each with a .webp picture,
// and showreel-loop.mp4 for the moving tile. To use your own cut, replace those files and change "seconds".
export const SHOWREEL: Video = {
  id: 'showreel',
  title: 'Showreel',
  text: 'Pieces of 21 videos, cut on the beat. Keep an eye on the skip button.',
  seconds: 27,
  ar: 16 / 9,
  group: '',
  year: '',
  client: '',
  tools: [],
};
export const SHOWREEL_TALL: Video = { ...SHOWREEL, id: 'showreel-tall', ar: 9 / 16 };

// The three videos recruiters see after it. An id is the file name in video-inbox.
export const PICKS = ['bcg-matrix-in-a-coffee-cup', 'nayan-sukh-exclusive', 'why-ready-made-erp-fails']
  .map(findVideo)
  .filter((v): v is Video => Boolean(v));

// The layers in the 3D section. "proof" is the video that shows the skill, "cv" is its name in the PDF profile.
export const SKILLS = [
  { name: 'Cut', cv: 'Editing and pacing', text: 'I find the story in the raw footage and set the pace.', tool: 'Premiere Pro', proof: 'schizo-at-onyx' },
  { name: 'Colour', cv: 'Colour grading', text: 'I match the shots, then give them one look.', tool: 'DaVinci Resolve', proof: 'blue-lagoon' },
  { name: 'Motion graphics', cv: 'Motion graphics', text: 'Titles, shapes and type that explain what footage alone can’t.', tool: 'After Effects', proof: 'bcg-matrix-in-a-coffee-cup' },
  { name: 'Captions', cv: 'Captions', text: 'Words that land on time, in your brand’s style.', tool: 'Premiere Pro', proof: 'content-for-your-brand' },
  { name: 'Sound', cv: 'Sound design', text: 'Music, effects and clean voices, timed to the picture.', tool: 'Premiere Pro', proof: '3-idiots-in-real-life' },
];

// Short labels under the tools.
export const TAGS = ['Hooks', 'Word-by-word captions', 'AI video', 'Motion graphics', 'Sound design', 'Colour grading'];

// The box "If you're hiring". The same lines are in the PDF profile.
export const HIRING = {
  'Open to': 'Full-time editing roles, freelance projects and agency work',
  'Current role': 'Video Editor, YZen Media',
  'Edits in': 'Hindi and English',
  'Based in': 'Bhilai, Chhattisgarh, India',
};

// The section for companies, right after the work. Prices, rounds of changes and times are promises: keep them true.
export const OFFER = {
  title: 'Remote video editing for DTC brands and agencies',
  text: 'My desk is in India. Your customers can be anywhere. I take on projects from the US, the UAE, the UK and wherever else English works.',
};
export const ABROAD = {
  'Time zones': 'Dubai is an hour and a half behind me, New York about ten. Send notes in your evening, I read them in my morning.',
  Price: 'One price per project, in US dollars, agreed before I start.',
  Changes: 'Two rounds are included: one for the structure, one for the details.',
  'First step': 'Start with one video. If it works, we talk about the next ten.',
};

// "Your next ___ needs an editor."
export const NEXT = ['ad', 'reel', 'explainer', 'event', 'promo'];

// The resume people can download. To update it, replace public/narottam-sharan-resume.pdf with a file of the same name.
export const RESUME_PDF = '/narottam-sharan-resume.pdf';
