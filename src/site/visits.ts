// Counts visits with Google Analytics. The start page, every video page and the privacy page load this file,
// and it starts by itself. Until a visit may be counted, nothing is loaded from Google and nothing is stored.
import { GA_ID } from '@/src/data/analytics';
import { $, $$ } from './dom';

const KEY = 'visits'; // what the visitor chose: yes or no
const LIVE = /(^|\.)narottamvisuals\.in$/.test(location.hostname); // previews and this computer are not counted
const OFF = `ga-disable-${GA_ID}`; // Google's own switch
const page = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };

// In Europe people are asked first. That includes the parts of Spain, Portugal and France on other continents.
const EUROPE = /^(Europe\/|Arctic\/|Asia\/(Nicosia|Famagusta)|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)|Africa\/Ceuta|America\/(Cayenne|Guadeloupe|Marigot|Martinique)|Indian\/(Mayotte|Reunion))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone);
const refusing = Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);

const chosen = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const counting = () => (chosen() ? chosen() === 'yes' : !EUROPE && !refusing);

// Google's script reads this list, and only understands it when the entries are real "arguments" objects.
function gtag(..._: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (page.dataLayer ??= []).push(arguments);
}

let started = false;

/** Counts one thing a visitor did. Never pass a name, an address or a message: Google forbids it, and so does the privacy page. */
export const track = (name: string, facts: Record<string, string> = {}) => {
  if (started && counting()) gtag('event', name, facts);
};

const start = () => {
  page[OFF] = false;
  if (started || !GA_ID || !LIVE) return;
  started = true;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 395 * 86400, cookie_flags: 'SameSite=Lax;Secure' });

  // The page comes first. Google's script is ten times the size of everything else here.
  const load = () => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(script);
  };
  const soon = () => { if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 3000 }); else setTimeout(load, 1500); };
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
};

const stop = () => {
  page[OFF] = true;
  for (const cookie of document.cookie.split('; ').map((c) => c.split('=')[0]).filter((name) => /^_ga(_|$)/.test(name))) {
    for (const domain of ['', `; domain=.${location.hostname.split('.').slice(-2).join('.')}`]) document.cookie = `${cookie}=; path=/; max-age=0${domain}`;
  }
};

const choose = (choice: 'yes' | 'no') => {
  try { localStorage.setItem(KEY, choice); } catch { /* storage is off: the choice holds for this page */ }
  if (choice === 'yes') start(); else stop();
};

/** The question for visitors in Europe. */
const ask = () => {
  const box = document.createElement('aside');
  box.className = 'ask';
  box.setAttribute('aria-label', 'Counting visits');
  box.innerHTML = `<p>May I count your visit with Google Analytics? It shows me which videos people watch. <a href="/privacy/">What it stores</a></p>
    <div><button class="btn" value="yes">Yes, count me</button><button class="btn" value="no">No, thanks</button></div>`;
  box.addEventListener('click', (e) => {
    const button = (e.target as Element).closest('button');
    if (!button) return;
    choose(button.value as 'yes' | 'no');
    box.remove();
  });
  document.body.append(box);
};

/** The switch on the privacy page. */
const startSwitch = (box: HTMLElement) => {
  const button = $<HTMLButtonElement>('button', box);
  const show = () => {
    $('p', box).textContent = counting() ? 'Visits from this browser are counted.' : 'Visits from this browser are not counted.';
    button.textContent = counting() ? 'Stop counting me' : 'Count me';
    button.hidden = false;
  };
  button.addEventListener('click', () => { choose(counting() ? 'no' : 'yes'); show(); });
  show();
};

const watch = () => {
  // Each video counts once it really plays. The silent previews have no controls, so they stay out.
  const seen = new WeakMap<HTMLVideoElement, string>();
  const title = (video: HTMLVideoElement) => $('h1, h2', video.closest('dialog') ?? document).textContent!;
  document.addEventListener('play', (e) => {
    const video = e.target as HTMLVideoElement;
    if (!video.controls || seen.has(video)) return;
    const name = title(video);
    seen.set(video, name);
    if (video.closest('dialog') && location.pathname === '/') return track('play_showreel');
    // In the player the address is that of the video's own page, so it counts as a look at that page.
    if (video.closest('dialog')) track('page_view', { page_title: name, page_location: location.href });
    track('play_video', { video_title: name });
  }, true);
  // Half of a video is where a curious visitor becomes an interested one.
  const half = new WeakSet<HTMLVideoElement>();
  document.addEventListener('timeupdate', (e) => {
    const video = e.target as HTMLVideoElement;
    const name = seen.get(video);
    if (!name || half.has(video) || !(video.currentTime > video.duration / 2)) return;
    half.add(video);
    track('watch_half', { video_title: name });
  }, true);
  document.addEventListener('ended', (e) => {
    const name = seen.get(e.target as HTMLVideoElement);
    if (name) track('finish_video', { video_title: name });
  }, true);
  // Runs after the form has taken its own clicks, so only links that really start an email are left.
  addEventListener('click', (e) => {
    if (!e.defaultPrevented && (e.target as Element).closest('a[href^="mailto:"]')) track('start_email');
    const group = (e.target as Element).closest<HTMLElement>('button[data-group], a[data-group]')?.dataset.group;
    if (group) track('pick_group', { group });
  });
  // How many people get as far as the offer and the contact buttons.
  const reached = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    reached.unobserve(target);
    track(target.matches('.offer') ? 'see_offer' : 'see_contact');
  }), { threshold: .6 });
  $$('.offer, .do').forEach((box) => reached.observe(box));
};

if (GA_ID) {
  if (counting()) start(); else page[OFF] = true;
  watch();
  const own = $$('.count');
  own.forEach(startSwitch);
  if (EUROPE && !refusing && !chosen() && !own.length) ask();
}
