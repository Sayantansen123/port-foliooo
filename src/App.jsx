import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Loader } from './components/Common/Loader/Loader';
import { Navbar } from './components/Common/NavBar/Navbar';
import { ThemeProvider } from './context/ThemeContext';
import { SiteReadyContext } from './context/siteReady';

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

// the page you landed on: its code must be loaded before the loader lets go
const ROUTE_PAGE = {
  '/': 'home',
  '/about': 'about',
  '/skills': 'skills',
  '/experience': 'experience',
  '/projects': 'projects',
  '/contact': 'contact',
};
const firstPage = pages[ROUTE_PAGE[window.location.pathname.replace(/\/+$/, '') || '/'] || 'notFound']().catch(() => {});

function App() {
  // first visit: draw the bird while the key images load, then show the site
  const [loaded, setLoaded] = useState(false);
  // true once the loader has fully faded out, so page intros start in view
  const [introDone, setIntroDone] = useState(false);

  // the other pages' code, once the first page is showing (so it never slows the first one down)
  useEffect(() => {
    if (!loaded) return;
    Object.values(pages).forEach((load) => load().catch(() => {}));
  }, [loaded]);

  return (
    <ThemeProvider>
      <AnimatePresence onExitComplete={() => setIntroDone(true)}>
        {!loaded && <Loader key="loader" waitFor={firstPage} onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {loaded && (
        <SiteReadyContext.Provider value={introDone}>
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
        </SiteReadyContext.Provider>
      )}
    </ThemeProvider>
  );
}

export default App;
