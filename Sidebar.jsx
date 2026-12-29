import React from 'react';
import {
  Home,
  LayoutDashboard,
  Activity,
  BookOpen,
  GitCompare,
  BarChart3,
  HelpCircle,
  Info,
  Radio,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'simulator', label: 'GBN Simulator', icon: Activity, badge: 'Live' },
  { id: 'learning', label: 'Learning Center', icon: BookOpen },
  { id: 'comparison', label: 'Protocol Comparison', icon: GitCompare },
  { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
  { id: 'quiz', label: 'Quiz & Practice', icon: HelpCircle },
  { id: 'about', label: 'Project Info', icon: Info },
];

export default function Sidebar({
  activePage,
  onNavigate,
  simStatus,
  simProgress,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 shrink-0 flex flex-col bg-white/95 dark:bg-navy-900/95 backdrop-blur-xl border-r border-slate-200 dark:border-blue-500/15 transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-blue-500/15">
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-600/30">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="block font-extrabold text-base tracking-tight bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 dark:from-white dark:via-cyan-300 dark:to-blue-400 bg-clip-text text-transparent">
                SLIDEFLOW
              </span>
              <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-0.5">
                Go-Back-N ARQ Lab
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace Modules
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-cyan-200' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Live Engine Status Widget */}
        <div className="p-4 border-t border-slate-200 dark:border-blue-500/15">
          <div className="rounded-xl p-3.5 bg-slate-100 dark:bg-navy-800/80 border border-slate-200 dark:border-blue-500/20">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Engine Status
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] capitalize">
                <span
                  className={`w-2 h-2 rounded-full ${
                    simStatus === 'running'
                      ? 'bg-emerald-400 animate-ping'
                      : simStatus === 'completed'
                      ? 'bg-cyan-400'
                      : simStatus === 'paused'
                      ? 'bg-amber-400'
                      : 'bg-slate-400'
                  }`}
                />
                <span className="text-slate-600 dark:text-slate-300">{simStatus}</span>
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-navy-950 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${simProgress}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 flex justify-between">
              <span>Delivery Progress</span>
              <span className="font-mono font-semibold">{simProgress}%</span>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
