import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Simulator from './pages/Simulator';
import Learning from './pages/Learning';
import Comparison from './pages/Comparison';
import Analytics from './pages/Analytics';
import Quiz from './pages/Quiz';
import About from './pages/About';
import { useSimulation } from './hooks/useSimulation';
import { exportSimulationPDF } from './logic/exportUtils';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('slideflow_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const appContainerRef = useRef(null);
  const sim = useSimulation();

  // Apply dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('slideflow_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  // Listen to browser fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await (appContainerRef.current || document.documentElement).requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const ackedCount = sim.simState.frames.filter((f) => f.ackedAtSender).length;
  const simProgress = Math.round((ackedCount / sim.simState.config.totalFrames) * 100);

  return (
    <div
      ref={appContainerRef}
      className="min-h-screen flex bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 transition-colors duration-200"
    >
      {!isFullscreen && (
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          simStatus={sim.simState.status}
          simProgress={simProgress}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          activePage={activePage}
          onNavigate={setActivePage}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((d) => !d)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onOpenMenu={() => setMobileOpen(true)}
          simStatus={sim.simState.status}
          onExportPDF={() => exportSimulationPDF(sim.simState)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activePage === 'home' && <Home onNavigate={setActivePage} />}
          {activePage === 'dashboard' && <Dashboard sim={sim} onNavigate={setActivePage} />}
          {activePage === 'simulator' && (
            <Simulator
              sim={sim}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              onNavigate={setActivePage}
            />
          )}
          {activePage === 'learning' && <Learning onNavigate={setActivePage} />}
          {activePage === 'comparison' && <Comparison onNavigate={setActivePage} />}
          {activePage === 'analytics' && <Analytics sim={sim} />}
          {activePage === 'quiz' && <Quiz />}
          {activePage === 'about' && <About />}
        </main>
      </div>
    </div>
  );
}
