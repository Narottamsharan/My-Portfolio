import { Envelope, HalfMoon } from './Icons';

/** The menu. Pages other than the start page pass base="/", so the links lead back to it. */
export default function Header({ base = '' }: { base?: string }) {
  return (
    <header className="top">
      <a className="me-link" href={base || '#top'}>Narottam Sharan</a>
      <nav aria-label="Main">
        <a href={`${base}#work`}>Work</a>
        <a href={`${base}#skills`}>Skills</a>
        <a href={`${base}#about`}>About</a>
        <a className="hire" href={`${base}#contact`}>Hire me</a>
        <a className="reach" href={`${base}#contact`} aria-label="Contact me"><Envelope /></a>
      </nav>
      {!base && <button className="theme" aria-label="Light colours" aria-pressed="false"><HalfMoon /></button>}
    </header>
  );
}
