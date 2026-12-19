import { Service } from '@/src/types';

export const SERVICES: Service[] = [
  {
    title: 'Ads and short-form video',
    description: 'Meta ads, Instagram Reels and YouTube Shorts. Cut, captions, sound and colour.',
    icon: 'Smartphone',
    turnaround: '2–3 days',
  },
  {
    title: 'YouTube and commercials',
    description: 'Longer videos, product spots and brand films, from raw footage to final export.',
    icon: 'Film',
    turnaround: '5–7 days for YouTube, 2–4 weeks for commercials',
  },
  {
    title: 'Motion graphics',
    description: 'Titles, animated text and graphics that explain what the footage alone can’t.',
    icon: 'Sparkles',
  },
  {
    title: 'AI video',
    description: 'AI-made visuals brought into an edit and finished by hand.',
    icon: 'MonitorPlay',
  },
];

export const CAPABILITIES = [
  'Storytelling',
  'Motion graphics',
  'Colour grading',
  'Sound design',
  'Captions',
];

export const TOOLKIT = [
  'Premiere Pro',
  'After Effects',
  'DaVinci Resolve',
  'Gemini Veo',
  'Claude',
  'Blender',
  'CapCut',
];
