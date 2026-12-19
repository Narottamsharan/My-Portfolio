import type { CSSProperties } from 'react';
import Photo from '@/src/components/Photo';
import { SKILLS } from '@/src/data/page';
import { address, findVideo, pictureSize, thumb } from '@/src/data/videos';

const colours = ['#686370', '#8b7067', '#d19d65', '#76472c', '#442d24'];
const beats = Array.from({ length: 30 }, (_, i) => ({
  '--h': (0.22 + 0.78 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.6))).toFixed(2),
  '--d': `${(-((i * 0.37) % 1.4)).toFixed(2)}s`,
}) as CSSProperties);

/** One frame, taken apart while you scroll. src/site/scenes.ts moves the layers. */
export default function Skills() {
  return (
    <section className="skills" id="skills">
      <div className="pin">
        <div className="t how">
          <h2>What I do with your footage</h2>
          <ol className="steps">
            {SKILLS.map((skill, i) => {
              const proof = findVideo(skill.proof);
              return (
                <li key={skill.name}>
                  <button className="st" data-step={i}>{skill.name}</button>
                  <div className="more">
                    <div>
                      <p>{skill.text} <span>{skill.tool}</span></p>
                      {proof && (
                        <a className="proof" href={address(proof)} data-id={proof.id}>
                          <img src={thumb(proof)} {...pictureSize(proof, 270)} alt="" loading="lazy" />
                          <span>See it in <b>{proof.title}</b></span>
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="seg" aria-hidden="true">{SKILLS.map(({ name }) => <i key={name} />)}</div>
        </div>
        <div className="t stage" aria-hidden="true">
          <div className="stack whole">
            <div className="layer shot"><Photo name="skills" /></div>
            <div className="layer look">{colours.map((c) => <i key={c} style={{ '--c': c } as CSSProperties} />)}</div>
            <div className="layer gfx">
              <svg viewBox="0 0 180 320">
                <path className="dr" pathLength="1" d="M20 245H58" />
                <circle className="dr" pathLength="1" cx="146" cy="44" r="13" />
                <path className="tri" d="M142 37.5L153 44L142 50.5Z" />
                <path className="dr" pathLength="1" d="M20 58V32H46" />
                <path className="dr" pathLength="1" d="M160 262V288H134" />
              </svg>
              <b>Narottam Sharan</b>
              <span>Performance video editor</span>
            </div>
            <div className="layer sub"><span>every word</span><b>lands</b></div>
            <div className="layer snd">{beats.map((style, i) => <i key={i} style={style} />)}</div>
          </div>
          <p>Built live on this page, from one photo of me.</p>
        </div>
      </div>
    </section>
  );
}
