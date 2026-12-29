import Header from '@/src/components/Header';
import { GA_ID } from '@/src/data/analytics';
import { PERSONAL_INFO } from '@/src/data/personal';

/** What the site knows about its visitors. Keep it true: change it whenever a service is added or removed. */
export default function Privacy() {
  return (
    <div className="past">
      <a className="jump" href="#main">Skip to content</a>
      <Header base="/" />
      <main id="main" className="one">
        <article className="t words">
          <h1>Privacy, the short cut</h1>
          {GA_ID && (
            <section>
              <h2>Counting visits</h2>
              <p>I use Google Analytics to see how many people visit, where they come from and which videos they watch. It doesn’t tell me who you are, and I show no ads.</p>
              <p>For this, Google gets the pages you open, what you play or click there, how far you scroll, your rough location, and your browser and device type. Two cookies with a random number stay on your device for up to 13 months.</p>
              <p>In Europe I ask first. Elsewhere it is on until you stop it here. It stays off if your browser sends the Global Privacy Control signal.</p>
              <div className="count"><p role="status">Without JavaScript nothing is counted.</p><button className="btn" type="button" hidden>Stop counting me</button></div>
            </section>
          )}
          <section>
            <h2>Writing to me</h2>
            <p>The form sends your name, email address and message through EmailJS to my Gmail inbox. I only use them to reply to you.</p>
          </section>
          <section>
            <h2>Everything else</h2>
            <p>The site remembers your choice of light or dark colours, {GA_ID ? 'whether it may count you, ' : ''}and which videos and headline it showed you last, so the next visit shows others. That stays in your browser. Vercel hosts the site and handles your IP address to deliver it.</p>
          </section>
          <section>
            <h2>Questions</h2>
            <p>I’m {PERSONAL_INFO.name}, from Bhilai in India, and this is my site. Write to <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a> if you want to know what I have from you, or want it deleted.</p>
            <p>How these companies handle data:{' '}
              {GA_ID && <><a href="https://policies.google.com/technologies/partner-sites">Google</a>, </>}
              <a href="https://www.emailjs.com/legal/privacy-policy/">EmailJS</a>, <a href="https://vercel.com/legal/privacy-policy">Vercel</a>.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
