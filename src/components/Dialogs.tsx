import { BUDGETS, mailto, PROJECT_TYPES } from '@/src/data/mail';
import { LIMITS } from '@/src/lib/email';
import { Close } from './Icons';

/** The player. src/site/player.ts fills it. */
export const Player = () => (
  <dialog className="player" aria-labelledby="player-title">
    <button className="x" aria-label="Close"><Close /></button>
    <div className="amb" />
    <div className="in"><div className="scr" /><div className="side glass" /></div>
  </dialog>
);

/** The contact form. src/site/contact.ts opens and sends it. Without JavaScript the buttons write a normal email. */
export const ContactForm = () => (
  <dialog className="write" aria-labelledby="write-title">
    <form className="t" method="dialog">
      <div className="write-top"><h2 id="write-title">Write to me</h2><button className="x" type="button" aria-label="Close"><Close /></button></div>
      <fieldset className="kinds">
        <legend>What is it about?</legend>
        <label><input type="radio" name="kind" value="project" defaultChecked /><span>A video project</span></label>
        <label><input type="radio" name="kind" value="role" /><span>A full-time role</span></label>
      </fieldset>
      <div className="pair">
        <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" autoComplete="name" required maxLength={LIMITS.name} /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={LIMITS.email} /></div>
      </div>
      <div className="pair only-project">
        <div className="field">
          <label htmlFor="project_type">Type of video</label>
          <select id="project_type" name="project_type">{PROJECT_TYPES.map((type) => <option key={type}>{type}</option>)}</select>
        </div>
        <div className="field">
          <label htmlFor="budget">Budget in US dollars (optional)</label>
          <select id="budget" name="budget"><option value="">Not sure yet</option>{BUDGETS.map((budget) => <option key={budget}>{budget}</option>)}</select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={5} required maxLength={LIMITS.message} />
      </div>
      {/* People never see this field. Only bots fill it in, and their message is dropped. */}
      <div hidden><label htmlFor="website">Leave this empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="send">
        <button className="btn" type="submit">Send message</button>
        <a className="own" href={mailto('project')}>Use my own mail app</a>
      </div>
      <p className="status" role="status" />
      <p className="small">Your message reaches my inbox through EmailJS. I only use it to reply to you. <a href="/privacy/" target="_blank">Privacy</a></p>
    </form>
  </dialog>
);
