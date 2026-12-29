import React from 'react';
import { GraduationCap, Building2, BookOpen, UserCheck, Users, Calendar } from 'lucide-react';

const TEAM_MEMBERS = [
  { index: 1, name: 'Ganesha H M', usn: '4GH24CS051' },
  { index: 2, name: 'Khadar Basha', usn: '4GH24CS059' },
  { index: 3, name: 'Kiranakumar K', usn: '4GH24CS061' },
  { index: 4, name: 'Devanagouda', usn: '4GH25CS401' },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-500 mb-2">
              Academic Project Dossier
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Sliding Window Protocol Simulator
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              SLIDEFLOW — Interactive Go-Back-N ARQ Educational Web Application
            </p>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs font-mono">
            Academic Year: <strong className="text-cyan-500">2026–27</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl p-4 bg-slate-50 dark:bg-navy-900/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <Building2 className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">Institution</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                Government Engineering College, Hassan
              </p>
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-slate-50 dark:bg-navy-900/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <GraduationCap className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">Department</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                Computer Science and Engineering
              </p>
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-slate-50 dark:bg-navy-900/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">Subject</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">Computer Networks</p>
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-slate-50 dark:bg-navy-900/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <UserCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">Project Guide</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">Prof. Kiran M P</p>
            </div>
          </div>
        </div>

        {/* Project Team */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Project Team</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TEAM_MEMBERS.map((m) => (
              <div
                key={m.usn}
                className="rounded-2xl p-4 bg-slate-50 dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center">
                    {m.index}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{m.name}</p>
                    <p className="text-xs text-slate-500">B.E. Computer Science & Engineering</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold">
                  {m.usn}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-blue-500/10 border border-blue-500/20 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
          <span>
            Built with React.js, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Recharts, and
            jsPDF for interactive Computer Networks demonstrations.
          </span>
        </div>
      </div>
    </div>
  );
}
