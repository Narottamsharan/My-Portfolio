import { CERTIFICATES } from '@/src/data/certificates';
import { EXPERIENCES } from '@/src/data/experience';
import { HIRING, PICKS, SKILLS } from '@/src/data/page';
import { PERSONAL_INFO } from '@/src/data/personal';
import { TOOLKIT } from '@/src/data/services';
import { address, time } from '@/src/data/videos';
import { SITE } from '@/src/seo';

const css = (font: string) => `
@font-face { font-family: Host; src: url(${font}) format('woff2'); font-weight: 300 800; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
ul { list-style: none; }
a { color: inherit; text-decoration: none; }
body { font: 400 10.4pt/1.42 Host, sans-serif; color: #10211c; width: 210mm; height: 297mm; padding: 15mm 16mm 12mm; display: flex; flex-direction: column; gap: 7.5mm; background: #fff; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
header { display: flex; justify-content: space-between; align-items: end; gap: 4mm; white-space: nowrap; }
h1 { font-size: 31pt; line-height: 1; letter-spacing: -.035em; font-weight: 600; }
h2 { font-size: 14pt; letter-spacing: -.02em; font-weight: 600; margin-bottom: 2mm; }
header p { font-size: 12pt; margin-top: 2.5mm; }
header ul { text-align: right; }
header a { font-weight: 600; }
.open { background: #f6ab7a; border-radius: 4.5mm; padding: 4mm 5.5mm; font-size: 12.5pt; font-weight: 600; letter-spacing: -.01em; }
main { display: grid; grid-template-columns: 1.72fr 1fr; gap: 10mm; flex: 1; }
main > div { display: flex; flex-direction: column; gap: 7mm; }
.row { display: grid; grid-template-columns: 1fr auto; gap: 0 5mm; padding: 2.7mm 0; border-top: .3mm solid #c5d3cd; }
.row b { font-weight: 650; }
.row span, .row i { font-weight: 400; font-style: normal; color: #475c54; }
.row p { grid-column: 1 / -1; }
.row a { text-decoration: underline; text-underline-offset: .8mm; }
.side li { padding: .6mm 0; }`;

const short = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
const List = ({ title, items }: { title: string; items: string[] }) => <section><h2>{title}</h2><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;

/** Printed to design-proposal/narottam-sharan-profile.pdf by "npm run profile". Every fact comes from src/data. */
export default function Profile({ font }: { font: string }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>{`${PERSONAL_INFO.name}, performance video editor and motion designer`}</title>
        <style dangerouslySetInnerHTML={{ __html: css(font) }} />
      </head>
      <body>
        <header>
          <div><h1>{PERSONAL_INFO.name}</h1><p>Performance video editor and motion designer</p></div>
          <ul>
            <li><a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a></li>
            <li><a href={SITE}>{short(SITE)}</a></li>
            <li><a href={PERSONAL_INFO.linkedin}>{short(PERSONAL_INFO.linkedin)}</a></li>
            <li>{PERSONAL_INFO.location}</li>
          </ul>
        </header>
        <p className="open">Open to {HIRING['Open to'].replace(/^F/, 'f')}.</p>
        <main>
          <div>
            <section>
              <h2>Experience</h2>
              {EXPERIENCES.map((job) => <div key={job.id} className="row"><b>{job.role}, <span>{job.company}</span></b><i>{job.duration}</i><p>{job.description}</p></div>)}
            </section>
            <section>
              <h2>Selected work</h2>
              {PICKS.map((v) => <div key={v.id} className="row"><b><a href={`${SITE}${address(v)}`}>{v.title}</a></b><i>{time(v.seconds)}</i><p>{v.text}</p></div>)}
            </section>
          </div>
          <div className="side">
            <List title="Skills" items={SKILLS.map((s) => s.cv)} />
            <List title="Software" items={TOOLKIT} />
            <List title="Certificates" items={CERTIFICATES.map((c) => c.title)} />
            <List title="Languages" items={[HIRING['Edits in']]} />
          </div>
        </main>
      </body>
    </html>
  );
}
