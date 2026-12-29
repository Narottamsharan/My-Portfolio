import { mailto } from '@/src/data/mail';
import { ABROAD, OFFER } from '@/src/data/page';
import { SERVICES } from '@/src/data/services';

/** For companies that want to book work: what they can order, and how it goes when they are in another time zone. */
export default function Clients() {
  return (
    <section className="brands" id="services">
      <div className="t offer">
        <div>
          <h2>{OFFER.title}</h2>
          <p>{OFFER.text}</p>
        </div>
        <a className="btn" href={mailto('project')} data-write="project">Start a project</a>
      </div>
      <div className="t svc">
        {SERVICES.map((s) => (
          <div key={s.title}><h3>{s.title}</h3><p>{s.description}</p>{s.turnaround && <i>Usually {s.turnaround.replaceAll('–', '–\u2060')}</i>}</div>
        ))}
      </div>
      <dl className="t deal">{Object.entries(ABROAD).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </section>
  );
}
