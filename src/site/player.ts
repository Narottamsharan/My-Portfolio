import { mailto } from '@/src/data/mail';
import { PICKS, SHOWREEL, SHOWREEL_TALL } from '@/src/data/page';
import { address, cover, facts, findVideo, full, inGroup, isWide, time, VIDEOS, type Video } from '@/src/data/videos';
import { escape } from '@/src/lib/text';
import { easing } from './curve';
import { $, phone, plainClick, reduced, root } from './dom';

const dialog = $<HTMLDialogElement>('.player');
let list: Video[] = VIDEOS;
let at = 0;
let from: HTMLElement | null = null;
let hiring = false;

const screen = $('.scr', dialog);
const current = () => $('[aria-current]', dialog);

// While a video is open, the address is that of its own page, so it can be copied and shared.
const setAddress = (video?: Video) => history.replaceState(null, '', video && findVideo(video.id) ? address(video) : '/');

// Keeps the playing video in view in the list. A closed player has no sizes, so this also runs once it is open.
const showCurrent = () => {
  const ol = $('.list', dialog);
  ol.scrollTop = current().offsetTop - ol.clientHeight / 2 + 23;
};

const fill = () => {
  const video = list[at];
  const facing = facts(video).map(([name, value]) => `<div><dt>${name}</dt><dd>${escape(value)}</dd></div>`).join('');
  const others = list.map((v, i) => `<li><button data-go="${i}"${i === at ? ' aria-current="true"' : ''}><span>${escape(v.title)}</span><i>${time(v.seconds)}</i></button></li>`).join('');
  const ask = hiring
    ? `<a class="btn" href="${mailto('role')}" data-write="role">Write to me about a role</a>`
    : `<a class="btn" href="${mailto('project', `A video like ${video.title}`)}" data-write="project" data-about="${escape(video.title)}">Ask for one like this</a>`;

  dialog.classList.toggle('wide', isWide(video));
  dialog.style.setProperty('--ar', String(video.ar));
  $('.amb', dialog).style.backgroundImage = screen.style.backgroundImage = `url("${cover(video)}")`;
  screen.innerHTML = `<video src="${full(video)}" poster="${cover(video)}" controls autoplay playsinline controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture></video>`;
  $('.side', dialog).innerHTML = `<h2 id="player-title">${escape(video.title)}</h2><p>${escape(video.text)}</p><dl>${facing}</dl><ol class="list" aria-label="More videos">${others}</ol>${ask}`;
  // The recruiter list plays straight through.
  if (hiring) $('video', screen).onended = () => { if (at < list.length - 1) go(at + 1); };
  setAddress(video);
  showCurrent();
};

const go = (i: number) => {
  at = (i + list.length) % list.length;
  from = null;
  fill();
  current().focus({ preventScroll: true });
};

const box = (r: DOMRect) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });

/** The tile itself grows into the player, and shrinks back when you close it. */
const open = (video: Video, videos: Video[], tile: HTMLElement | null, forRecruiters = false) => {
  const start = tile?.getBoundingClientRect();
  hiring = forRecruiters;
  list = videos;
  at = videos.indexOf(video);
  from = tile;
  fill();
  if (!dialog.open) {
    root.style.setProperty('--sb', `${innerWidth - root.clientWidth}px`);
    dialog.showModal();
    showCurrent();
  }
  root.classList.add('lock');
  dialog.scrollTop = 0;
  if (reduced || !start) return;
  const end = screen.getBoundingClientRect();
  const small = `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${start.width / end.width}, ${start.height / end.height})`;
  screen.animate([{ transform: small }, { transform: 'none' }], easing());
};

const close = () => {
  if (!dialog.open) return;
  const start = screen.getBoundingClientRect();
  const tile = from?.isConnected ? from : null;
  dialog.close();
  if (!tile || reduced) return;
  const ghost = document.createElement('div');
  ghost.className = 'ghost';
  ghost.style.backgroundImage = screen.style.backgroundImage;
  document.body.append(ghost);
  tile.style.visibility = 'hidden';
  const done = () => { ghost.remove(); tile.style.visibility = ''; };
  ghost.animate([box(start), box(tile.getBoundingClientRect())], { ...easing(), fill: 'forwards' }).finished.then(done, done);
};

export function startPlayer() {
  dialog.addEventListener('click', (e) => {
    const target = e.target as Element;
    const button = target.closest<HTMLElement>('[data-go]');
    if (button) {
      go(Number(button.dataset.go));
      dialog.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target.closest('.x') || target.matches('.in, .amb')) close();
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dialog.addEventListener('close', () => { screen.innerHTML = ''; root.classList.remove('lock'); setAddress(); });
  dialog.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step && !(e.target as Element).closest('video')) go(at + step);
  });

  // Every video link on the page plays here. With Ctrl, or without this script, it opens the video's page.
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLElement>('[data-id], [data-play]');
    if (!link || e.defaultPrevented || !plainClick(e)) return;
    e.preventDefault();
    if (link.dataset.play) {
      const reel = phone.matches ? SHOWREEL_TALL : SHOWREEL;
      open(link.dataset.play === 'reel' ? reel : PICKS[0], [reel, ...PICKS], $<HTMLElement>('.fan img', link) ?? link, true);
      return;
    }
    const video = findVideo(link.dataset.id!)!;
    open(video, link.matches('.v') ? inGroup(video.group) : VIDEOS, $<HTMLElement>('.pic, img', link));
  });

  // Older links such as /#work/home-tour still open that video.
  const linked = location.hash.startsWith('#work/') && findVideo(location.hash.slice(6));
  if (linked) open(linked, VIDEOS, null);
}
