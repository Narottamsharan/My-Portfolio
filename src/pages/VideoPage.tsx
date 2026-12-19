import type { CSSProperties } from 'react';
import Header from '@/src/components/Header';
import VideoTile from '@/src/components/VideoTile';
import { mailto } from '@/src/data/mail';
import { cover, facts, full, isWide, pictureSize, time, VIDEOS, type Video } from '@/src/data/videos';

/** One video, one page. It is plain HTML on the live site. Its only script counts the visit. */
export default function VideoPage({ video, story }: { video: Video; story: string[] }) {
  const at = VIDEOS.indexOf(video);
  const others = [...VIDEOS.slice(at + 1), ...VIDEOS.slice(0, at)];
  const more = [...others.filter((v) => v.group === video.group), ...others.filter((v) => v.group !== video.group)].filter((v) => !isWide(v)).slice(0, 5);

  return (
    <div className="past">
      <a className="jump" href="#main">Skip to content</a>
      <Header base="/" />
      <main id="main" className="one">
        <article className={isWide(video) ? 'show wide' : 'show'} style={{ '--ar': video.ar } as CSSProperties}>
          <video className="film" src={full(video)} poster={cover(video)} {...pictureSize(video, 720)} controls playsInline preload="metadata" />
          <div className="t tell">
            <div>
              <h1>{video.title}</h1>
              <p className="line">{video.text}</p>
              {story.map((text) => <p key={text}>{text}</p>)}
            </div>
            <dl>
              {[...facts(video), ['Length', time(video.seconds)]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
            </dl>
            <p className="go">
              <a className="btn" href={mailto('project', `A video like ${video.title}`)}>Ask for one like this</a>
              <a className="btn quiet" href="/#work">See all work</a>
            </p>
          </div>
        </article>
        <section className="also">
          <h2>More work</h2>
          <div className="row">{more.map((v) => <VideoTile key={v.id} video={v} still />)}</div>
        </section>
        <p className="foot"><a href="/privacy/">Privacy</a></p>
      </main>
    </div>
  );
}
