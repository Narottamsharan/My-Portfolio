import { Arrow } from '@/src/components/Icons';
import VideoTile from '@/src/components/VideoTile';
import { GROUPS, inGroup } from '@/src/data/videos';

/** One row for every kind of job. "See all" turns a row into a wall with every video of that kind. */
export default function Work() {
  return (
    <section className="work" id="work">
      <div className="hd">
        <h2>Work</h2>
        <div className="filter" role="group" aria-label="Filter videos">
          {[{ id: 'all', name: 'All' }, ...GROUPS].map(({ id, name }) => <button key={id} data-group={id} aria-pressed={id === 'all'}>{name}</button>)}
        </div>
      </div>
      <div className="box">
        {GROUPS.map(({ id, name, line }) => (
          <section key={id} className="grp" data-group={id} aria-labelledby={`g-${id}`}>
            <div className="t kind">
              <div><h3 id={`g-${id}`}>{name}</h3><p>{line}</p></div>
              <div className="ctl">
                <button className="btn quiet all">See all {inGroup(id).length}</button>
                <button className="arr" data-d="-1" aria-label={`Back in ${name}`}><Arrow /></button>
                <button className="arr" data-d="1" aria-label={`More in ${name}`}><Arrow /></button>
              </div>
            </div>
            <div className="row">{inGroup(id).map((v) => <VideoTile key={v.id} video={v} />)}</div>
          </section>
        ))}
      </div>
    </section>
  );
}
