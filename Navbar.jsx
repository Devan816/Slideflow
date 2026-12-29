import React, { useState } from 'react';
import {
  Menu,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Keyboard,
  Play,
  Download,
} from 'lucide-react';
import { NAV_ITEMS } from './Sidebar';

export default function Navbar({
  activePage,
  onNavigate,
  darkMode,
  onToggleTheme,
  isFullscreen,
  onToggleFullscreen,
  onOpenMenu,
  simStatus,
  onExportPDF,
}) {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const currentItem = NAV_ITEMS.find((n) => n.id === activePage);

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between bg-white/80 dark:bg-navy-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-blue-500/15">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            {currentItem?.label || 'SLIDEFLOW'}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
            Sliding Window Protocol Simulator • Go-Back-N ARQ
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {activePage !== 'simulator' && (
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 hover:brightness-110 transition"
          >
            <Play className="w-3.5 h-3.5" />
            Open Simulator
          </button>
        )}

        <button
          type="button"
          onClick={onExportPDF}
          title="Download Simulation PDF Report"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 transition"
        >
          <Download className="w-3.5 h-3.5 text-cyan-500" />
          PDF Report
        </button>

        {/* Keyboard Shortcuts Help */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowShortcuts((s) => !s)}
            title="Keyboard Shortcuts"
            className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-cyan-500 border border-slate-200 dark:border-slate-700/80 transition"
          >
            <Keyboard className="w-4 h-4" />
          </button>
          {showShortcuts && (
            <div className="absolute right-0 mt-2 w-64 p-3.5 rounded-2xl glass-card z-50 text-xs space-y-2">
              <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white pb-1 border-b border-slate-200 dark:border-slate-700">
                <span>Simulator Shortcuts</span>
                <span className="text-[10px] text-cyan-500 font-mono">{simStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Play / Pause</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-950 font-mono">
                  Space
                </kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Step Forward</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-950 font-mono">S</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Next Frame</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-950 font-mono">N</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Reset Simulation</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-950 font-mono">R</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Full Screen</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-950 font-mono">F</kbd>
              </div>
            </div>
          )}
        </div>

        {/* Fullscreen Toggle */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
          className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-cyan-500 border border-slate-200 dark:border-slate-700/80 transition"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Dark / Light Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-amber-400 border border-slate-200 dark:border-slate-700/80 transition"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
