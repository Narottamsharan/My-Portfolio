import { ToolSign } from '@/src/components/Icons';
import Photo from '@/src/components/Photo';
import { CERTIFICATES } from '@/src/data/certificates';
import { EXPERIENCES } from '@/src/data/experience';
import { mailto } from '@/src/data/mail';
import { HIRING, PROFILE_PDF, TAGS } from '@/src/data/page';
import { SERVICES, TOOLKIT } from '@/src/data/services';
import { TESTIMONIALS } from '@/src/data/testimonials';

const Handle = ({ name }: { name: string }) => (
  <g className="h" tabIndex={0} role="slider" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={50}><circle r="29" /><circle r="8" /></g>
);

export default function About() {
  return (
    <section className="about" id="about">
      <div className="t desk"><Photo name="about" sizes="(max-width: 680px) 116vw, (max-width: 1100px) 90vw, 42vw" /></div>

      <div className="t hi">
        <div>
          <h2>About me</h2>
          <p>I’m a performance video editor from Bhilai, Chhattisgarh. Most of what I make is short and vertical: Meta ads, reels, explainers, talking heads and event recaps. I also bring AI-made shots into an edit, with tools like Gemini Veo, and finish them by hand.</p>
        </div>
        <div className="facts">
          <h3>If you’re hiring</h3>
          <dl>{Object.entries(HIRING).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <div>
            <a className="btn" href={mailto('role')} data-write="role">Write to me about a role</a>
            <a className="btn quiet" href={PROFILE_PDF} download>One-page profile, PDF</a>
          </div>
        </div>
      </div>

      <div className="t jobs">
        <h3>Where I’ve worked</h3>
        <ol>
          {EXPERIENCES.map((job) => (
            <li key={job.id}><b>{job.company}</b><span>{job.role}</span><i>{job.duration}</i><p>{job.description}</p></li>
          ))}
        </ol>
      </div>

      <div className="t tools">
        <h3>Toolkit</h3>
        <ul className="kit">{TOOLKIT.map((tool) => <li key={tool}><ToolSign name={tool} />{tool}</li>)}</ul>
        <ul className="tags">{TAGS.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <p>{CERTIFICATES.map((c) => <span key={c.id} className="nb">{c.title}</span>)}</p>
      </div>

      {/* This curve is the easing of every movement on the page. */}
      <div className="t curve">
        <p><b>This page moves on a curve,</b> like a clip in After Effects. Drag the dots to change how it feels.</p>
        <svg viewBox="0 0 260 190" role="group" aria-label="Motion curve">
          <path className="ax" d="M30 150H230M30 40H230" />
          <path className="arm" /><path className="arm" /><path className="ln" />
          <Handle name="Start of the movement" /><Handle name="End of the movement" />
        </svg>
        <div className="track" aria-hidden="true"><i /></div>
      </div>

      <div className="t svc">
        {SERVICES.map((s) => (
          <div key={s.title}><h3>{s.title}</h3><p>{s.description}</p>{s.turnaround && <i>Usually {s.turnaround.replaceAll('–', '–\u2060')}</i>}</div>
        ))}
      </div>

      {/* Empty until a client has confirmed a quote, see src/data/testimonials.ts. */}
      {TESTIMONIALS.filter((q) => q.verified).map((q) => (
        <figure key={q.id} className="t quote">
          <blockquote>{q.testimonial}</blockquote>
          <figcaption>{q.name}, {q.role}, {q.company}</figcaption>
        </figure>
      ))}
    </section>
  );
}
