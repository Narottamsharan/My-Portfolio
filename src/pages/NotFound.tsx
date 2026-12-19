import Header from '@/src/components/Header';

export default function NotFound() {
  return (
    <div className="past">
      <Header base="/" />
      <main id="main" className="one lost">
        <div className="t">
          <h1>This page was cut.</h1>
          <p>The address has no page behind it. The videos are all still here.</p>
          <p className="go"><a className="btn" href="/#work">See the work</a><a className="btn quiet" href="/">Go to the start</a></p>
        </div>
      </main>
    </div>
  );
}
