import { PHOTOS } from '@/src/data/photos';

/** A photo from src/data/photos.ts. "sizes" says how wide it is shown, so the browser can pick a file. */
export default function Photo({ name, sizes, first }: { name: keyof typeof PHOTOS; sizes?: string; first?: boolean }) {
  const { path, widths, width, height, alt } = PHOTOS[name];
  const file = (w: number) => `${path}-${w}.webp`;
  return (
    <img
      src={file(widths.includes(width) ? width : widths[0])}
      srcSet={widths.length > 1 ? widths.map((w) => `${file(w)} ${w}w`).join(', ') : undefined}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      fetchPriority={first ? 'high' : undefined}
      loading={first ? undefined : 'lazy'}
    />
  );
}
