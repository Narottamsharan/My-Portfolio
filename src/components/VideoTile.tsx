import type { CSSProperties } from 'react';
import { address, cover, isWide, loop, pictureSize, thumb, time, type Video } from '@/src/data/videos';

/** The cover, with the silent preview over it. The preview only loads once the tile is on screen. */
export const MovingPicture = ({ video }: { video: Video }) => (
  <>
    <img className="now" src={cover(video)} {...pictureSize(video)} alt="" loading="lazy" />
    <video src={loop(video)} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
  </>
);

/** The cover alone. Where it is shown small, the browser takes the small file. Browsers that don't know "auto" take the large one. */
const StillPicture = ({ video }: { video: Video }) => {
  const large = pictureSize(video);
  return <img className="now" src={cover(video)} srcSet={`${thumb(video)} ${pictureSize(video, 270).width}w, ${cover(video)} ${large.width}w`} sizes={`auto, ${large.width}px`} {...large} alt="" loading="lazy" />;
};

/** A link to the video's own page. On the start page a click plays it right there. */
export default function VideoTile({ video, still }: { video: Video; still?: boolean }) {
  return (
    <a className={isWide(video) ? 'v wide' : 'v'} href={address(video)} data-id={video.id} style={{ '--ar': video.ar } as CSSProperties}>
      <span className="flip">
        <span className="pic">
          {still ? <StillPicture video={video} /> : <MovingPicture video={video} />}
          {!still && <i className="len" aria-hidden="true">Play with sound</i>}
        </span>
        <span className="cap">
          <b>{video.title} <i>{time(video.seconds)}</i></b>
          <small>{video.text}</small>
        </span>
      </span>
    </a>
  );
}
