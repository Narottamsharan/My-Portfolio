import type { CSSProperties } from 'react';
import { Play, Skip } from '@/src/components/Icons';
import Photo from '@/src/components/Photo';
import { MovingPicture } from '@/src/components/VideoTile';
import { HEADLINES, pickHeadline } from '@/src/data/headlines';
import { PICKS, SHOWREEL } from '@/src/data/page';
import { address, cover, full, GROUPS, inGroup, pictureSize, thumb, time } from '@/src/data/videos';

const number = ['no', 'one', 'two', 'three', 'four', 'five'][PICKS.length];
const total = time(PICKS.reduce((sum, v) => sum + v.seconds, 0));
const [line] = HEADLINES;
const reel = { href: full(SHOWREEL), 'data-play': 'reel' };
const three = { href: address(PICKS[0]), 'data-play': 'picks' };

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="t me">
        <Photo name="hero" sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 39vw" first />
        <div className="glass">
          <h1>Narottam Sharan</h1>
          <p>Performance video editor and motion designer, Bhilai, India</p>
        </div>
      </div>

      <div className="t say">
        <p className="big" style={{ '--k': line.size } as CSSProperties}>
          <span className="set">
            <span>{line.setup[0]}</span> <span>{line.setup[1]}</span>{' '}
            <button className="skip ready" type="button"><span>Skip ad</span><Skip /></button>
          </span>{' '}
          <span className="hit">{line.hit}</span>
        </p>
        <script dangerouslySetInnerHTML={{ __html: pickHeadline }} />
        <div>
          <p>Meta ads, reels and AI video. <span className="nb">Open to full-time and freelance work.</span></p>
          <a className="btn quiet" href="#work">See the work</a>
          <div className="gos">
            <a className="btn reel" {...reel}><Play />{SHOWREEL.title}, {time(SHOWREEL.seconds)}</a>
            <a className="btn three" {...three}>Top {number}, {total}</a>
          </div>
        </div>
      </div>

      <div className="t pick">
        <p className="starter">Hiring? Start here.</p>
        <a className="reel" {...reel}>
          <MovingPicture video={SHOWREEL} />
          <span className="glass"><Play /><span>{SHOWREEL.title}</span><i>{time(SHOWREEL.seconds)}</i></span>
        </a>
        <a className="three" {...three}>
          <span><b>Or my top {number}</b><i>{total} in all</i></span>
          <span className="fan" aria-hidden="true">
            {PICKS.map((v, i) => <img key={v.id} src={thumb(v)} {...pictureSize(v, 270)} alt="" style={{ '--i': i - (PICKS.length - 1) / 2 } as CSSProperties} />)}
          </span>
        </a>
      </div>

      {/* The script fills these with other videos on every visit. */}
      <div className="cats" role="group" aria-label="Video categories">
        {GROUPS.map((group, i) => {
          const videos = inGroup(group.id);
          return (
            <a key={group.id} className="panel" href="#work" data-group={group.id} style={{ '--i': i } as CSSProperties}>
              <noscript><img className="now" src={cover(videos[0])} {...pictureSize(videos[0])} alt="" /></noscript>
              <span className="glass"><span>{group.short ?? group.name}</span><i>{videos.length}<u className="unseen"> videos</u></i></span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
