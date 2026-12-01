import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Loader } from './components/Common/Loader/Loader';
import { Navbar } from './components/Common/NavBar/Navbar';
import { ThemeProvider } from './context/ThemeContext';

// each page is its own file, downloaded separately
const pages = {
  home: () => import('./components/Home/Home').then((m) => ({ default: m.Home })),
  about: () => import('./components/About/About').then((m) => ({ default: m.About })),
  skills: () => import('./components/Skills/Skills').then((m) => ({ default: m.Skills })),
  experience: () => import('./components/Experience/Experience').then((m) => ({ default: m.Experience })),
  projects: () => import('./components/Projects/Projects').then((m) => ({ default: m.Projects })),
  contact: () => import('./components/Contact/Contact').then((m) => ({ default: m.Contact })),
  notFound: () => import('./components/Common/ComingSoon/ComingSoon').then((m) => ({ default: m.ComingSoon })),
};
const Home = lazy(pages.home);
const About = lazy(pages.about);
const Skills = lazy(pages.skills);
const Experience = lazy(pages.experience);
const Projects = lazy(pages.projects);
const Contact = lazy(pages.contact);
const ComingSoon = lazy(pages.notFound);

function App() {
  // first visit: draw the bird while the key images load, then show the site
  const [loaded, setLoaded] = useState(false);

  // fetch every page's code while the bird is being drawn, so moving between pages is instant
  useEffect(() => {
    Object.values(pages).forEach((load) => load().catch(() => {}));
  }, []);

  return (
    <ThemeProvider>
      <AnimatePresence>
        {!loaded && <Loader key="loader" onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {loaded && (
        <div>
          <Navbar />
          <Suspense fallback={<div className="min-h-screen bg-[#faf8f4]" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/experience" element={<Experience />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<ComingSoon title="404" />} />
            </Routes>
          </Suspense>
        </div>
      )}
    </ThemeProvider>
  );
}

export default App;
