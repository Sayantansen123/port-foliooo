import { Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Common/NavBar/Navbar';
import { Home } from './components/Home/Home';
import { ThemeProvider } from './context/ThemeContext';
import { About } from './components/About/About';
import { Skills } from './components/Skills/Skills';
import { ComingSoon } from './components/Common/ComingSoon/ComingSoon';

function App() {
  return (
    <ThemeProvider>
      <div>
        <Navbar />
        <div>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<ComingSoon title="Experience" />} />
            <Route path="/projects" element={<ComingSoon title="Projects" />} />
            <Route path="/contact" element={<ComingSoon title="Contact Me" />} />
            <Route path="*" element={<ComingSoon title="404" />} />
          </Routes>
        </div>
      </div>

    </ThemeProvider>
  );
}

export default App;
