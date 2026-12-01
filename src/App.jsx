import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Loader } from './components/Common/Loader/Loader';
import { Navbar } from './components/Common/NavBar/Navbar';
import { Home } from './components/Home/Home';
import { ThemeProvider } from './context/ThemeContext';
import { About } from './components/About/About';
import { Skills } from './components/Skills/Skills';
import { Experience } from './components/Experience/Experience';
import { Projects } from './components/Projects/Projects';
import { Contact } from './components/Contact/Contact';
import { ComingSoon } from './components/Common/ComingSoon/ComingSoon';

function App() {
  // first visit: draw the bird while the key images load, then show the site
  const [loaded, setLoaded] = useState(false);

  return (
    <ThemeProvider>
      <AnimatePresence>
        {!loaded && <Loader key="loader" onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {loaded && (
        <div>
          <Navbar />
          <div>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/experience" element={<Experience />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<ComingSoon title="404" />} />
            </Routes>
          </div>
        </div>
      )}

    </ThemeProvider>
  );
}

export default App;
