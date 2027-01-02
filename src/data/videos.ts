import groups from './groups.json';
import list from './videos.json';

// The videos come from video-inbox. Change a text file there and run "npm run videos", don't edit videos.json.

export interface Video {
  /** Also the address of its page, /work/<id>/, and the name of its files in public/media. */
  id: string;
  title: string;
  group: string;
  seconds: number;
  /** Width divided by height. */
  ar: number;
  year: string;
  client: string;
  tools: string[];
  /** One line, shown under the video. */
  text: string;
}
export interface Group { id: string; name: string; short?: string; line: string }

export const VIDEOS: Video[] = list;
export const GROUPS: Group[] = (groups as Group[]).filter((g) => VIDEOS.some((v) => v.group === g.id));

export const inGroup = (id: string) => VIDEOS.filter((v) => v.group === id);
export const findVideo = (id: string) => VIDEOS.find((v) => v.id === id);

type Files = Pick<Video, 'id'>;
export const full = (v: Files) => `/media/${v.id}.mp4`;
export const loop = (v: Files) => `/media/${v.id}-loop.mp4`;
export const cover = (v: Files) => `/media/${v.id}.webp`;
export const thumb = (v: Files) => `/media/${v.id}-s.webp`;
export const address = (v: Files) => `/work/${v.id}/`;

export const isWide = (v: Pick<Video, 'ar'>) => v.ar > 1;
/** The size of a picture whose shorter side is this long. Covers are 540, thumbs 270. */
export const pictureSize = (v: Pick<Video, 'ar'>, short = 540) =>
  isWide(v) ? { width: Math.round((short * v.ar) / 2) * 2, height: short } : { width: short, height: Math.round(short / v.ar / 2) * 2 };

/** 83 -> "1:23" */
export const time = (seconds: number) => {
  const whole = Math.round(seconds); // first, or 59.7 becomes 0:60
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** The lines beside a video: what it is, for whom, when, and with which programs. */
export const facts = (v: Video) =>
  [
    ['Type', GROUPS.find((g) => g.id === v.group)?.name],
    ['For', v.client],
    ['Year', v.year],
    ['Made with', v.tools.join(', ')],
  ].filter((line): line is [string, string] => Boolean(line[1]));
