import { Envelope } from '@/src/components/Icons';
import Photo from '@/src/components/Photo';
import { mailto } from '@/src/data/mail';
import { NEXT, PROFILE_PDF } from '@/src/data/page';
import { PERSONAL_INFO } from '@/src/data/personal';
import { SOCIALS } from '@/src/data/socials';

/** The last screen unfolds while you scroll. src/site/scenes.ts moves it, src/site/contact.ts rolls the word. */
export default function Contact() {
  return (
    <section className="end">
      <span className="anchor" id="contact" />
      <div className="fold">
        <div className="t mail on">
          <h2 aria-label="Your next video needs an editor.">
            <span aria-hidden="true">
              <span className="w">Your</span> <span className="w">next</span><br />
              <span className="w roll">{NEXT.map((word, i) => <i key={word} className={i ? undefined : 'now'}>{word}</i>)}</span><br />
              <span className="w">needs</span> <span className="w">an</span><br className="ph" /> <span className="w">editor.</span>
            </span>
          </h2>
          <div className="do">
            <a className="btn" href={mailto('project')} data-write="project">Start a project</a>
            <a className="btn line" href={mailto('role')} data-write="role">Hire me full-time</a>
          </div>
          <div className="addr">
            <span>
              <a className="to" href={`mailto:${PERSONAL_INFO.email}`}><Envelope />{PERSONAL_INFO.email}</a>
              <button className="copy" aria-live="polite">Copy</button>
            </span>
            <nav aria-label="Social profiles and privacy">{SOCIALS.map((s) => <a key={s.platform} href={s.url} target="_blank" rel="noopener">{s.platform}</a>)}<a href="/privacy/">Privacy</a></nav>
          </div>
        </div>
        <div className="t city"><Photo name="contact" sizes="(max-width: 1100px) 100vw, 33vw" /></div>
        <div className="t next">
          <p>Open to freelance projects, agency work and <span className="nb">full-time</span> editing roles, anywhere in the world.</p>
          <a href={PROFILE_PDF} download>Download my one-page profile</a>
        </div>
      </div>
    </section>
  );
}
