import { ContactForm, Player } from '@/src/components/Dialogs';
import Header from '@/src/components/Header';
import About from '@/src/sections/About';
import Clients from '@/src/sections/Clients';
import Contact from '@/src/sections/Contact';
import Hero from '@/src/sections/Hero';
import Skills from '@/src/sections/Skills';
import Work from '@/src/sections/Work';

/** The start page. It is sent as finished HTML, and the small script in src/site brings the movement. */
export default function Home() {
  return (
    <>
      <a className="jump" href="#work">Skip to the work</a>
      <Header />
      <main>
        <Hero />
        <Work />
        <Clients />
        <Skills />
        <About />
        <Contact />
      </main>
      <Player />
      <ContactForm />
    </>
  );
}
