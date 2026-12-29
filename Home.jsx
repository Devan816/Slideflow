import React from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Compass,
  Activity,
  ShieldAlert,
  BarChart3,
  BookOpen,
  Terminal,
  Cpu,
  Users,
  CheckCircle2,
  ArrowRight,
  Radio,
} from 'lucide-react';

const TEAM = [
  { name: 'Ganesha H M', usn: '4GH24CS051' },
  { name: 'Khadar Basha', usn: '4GH24CS059' },
  { name: 'Kiranakumar K', usn: '4GH24CS061' },
  { name: 'Devanagouda', usn: '4GH25CS401' },
];

export default function Home({ onNavigate }) {
  return (
    <div className="space-y-10 pb-8">
      {/* Top Landing Quick Nav */}
      <div className="glass-card rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white">
            <Radio className="w-4 h-4" />
          </div>
          <span className="font-extrabold tracking-tight text-slate-900 dark:text-white">
            SLIDEFLOW
          </span>
          <span className="hidden sm:inline-block text-xs text-slate-400">
            | Sliding Window Protocol Simulator
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {[
            { id: 'simulator', label: 'Simulator' },
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'learning', label: 'Learning Center' },
            { id: 'comparison', label: 'Compare ARQ' },
            { id: 'quiz', label: 'Quiz' },
            { id: 'about', label: 'Project Info' },
          ].map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-cyan-500 transition"
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="glass-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              Computer Networks Interactive Laboratory • Go-Back-N ARQ
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Understand Reliable Data Transmission Visually.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              <strong>SLIDEFLOW</strong> is an interactive Go-Back-N ARQ sliding window simulator
              engineered for Computer Networks education. Watch frames traverse full-duplex links,
              inject packet loss, observe cumulative acknowledgements, and analyze real protocol
              throughput in real time.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-blue-600/30 hover:brightness-110 transition"
              >
                <Play className="w-4 h-4" />
                Start Simulation
              </button>
              <button
                type="button"
                onClick={() => {
                  document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-navy-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 transition"
              >
                <Compass className="w-4 h-4 text-cyan-500" />
                Explore Features
              </button>
            </div>
          </div>

          {/* Animated Sender-to-Receiver Illustration */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl p-5 bg-navy-950 border border-blue-500/30 shadow-2xl space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>LIVE PROTOCOL PREVIEW</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  GBN ARQ
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="px-3 py-2.5 rounded-xl bg-blue-600/20 border border-blue-500/40 text-center">
                  <span className="block text-[10px] text-blue-300 font-semibold">SENDER</span>
                  <span className="font-mono text-xs font-bold text-white">Win [0..3]</span>
                </div>

                <div className="flex-1 relative h-14 flex flex-col justify-center gap-2 overflow-hidden">
                  {/* Animated Data Frame */}
                  <div className="relative h-5 rounded-full bg-navy-900 border border-slate-800 overflow-hidden">
                    <motion.div
                      animate={{ x: ['0%', '260%'] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                      className="w-14 h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 text-[9px] font-mono font-bold text-white flex items-center justify-center"
                    >
                      FRM 2
                    </motion.div>
                  </div>
                  {/* Animated ACK */}
                  <div className="relative h-5 rounded-full bg-navy-900 border border-slate-800 overflow-hidden">
                    <motion.div
                      animate={{ x: ['260%', '0%'] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear', delay: 0.6 }}
                      className="w-14 h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-[9px] font-mono font-bold text-white flex items-center justify-center"
                    >
                      ACK 2
                    </motion.div>
                  </div>
                </div>

                <div className="px-3 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-center">
                  <span className="block text-[10px] text-emerald-300 font-semibold">RECEIVER</span>
                  <span className="font-mono text-xs font-bold text-white">Exp: 2</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[
                  { n: 0, label: 'ACKed', cls: 'bg-emerald-500/20 border-emerald-500 text-emerald-300' },
                  { n: 1, label: 'ACKed', cls: 'bg-emerald-500/20 border-emerald-500 text-emerald-300' },
                  { n: 2, label: 'Sending', cls: 'bg-blue-500/20 border-blue-500 text-blue-300' },
                  { n: 3, label: 'Retx', cls: 'bg-purple-500/20 border-purple-500 text-purple-300' },
                ].map((f) => (
                  <div
                    key={f.n}
                    className={`rounded-lg border py-1.5 text-center font-mono text-[10px] ${f.cls}`}
                  >
                    <div className="font-bold">F{f.n}</div>
                    <div>{f.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features-section" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Key Features</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Everything required for classroom demonstrations, CN lab experiments, and self-paced study.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Activity,
              title: 'Real Go-Back-N Engine',
              desc: 'Accurate sliding window pointers, cumulative ACKs, oldest-frame timer, and full window retransmission.',
            },
            {
              icon: ShieldAlert,
              title: 'Interactive Error Injection',
              desc: 'Drop specific frames, drop ACKs, click live in-flight packets, or configure random channel loss probability.',
            },
            {
              icon: Terminal,
              title: 'Live Trace & Export',
              desc: 'Color-coded millisecond event log with CSV export and structured PDF simulation reports.',
            },
            {
              icon: BarChart3,
              title: 'Real-Time Analytics',
              desc: 'Interactive Recharts graphs plus multi-window efficiency sweeps (N=1..8) computed from actual runs.',
            },
            {
              icon: BookOpen,
              title: 'Beginner & Advanced Modes',
              desc: 'Illustrated Learning Center, protocol comparison matrix, and a 12-question interactive quiz.',
            },
            {
              icon: Cpu,
              title: '7 Ready-Made Scenarios',
              desc: 'One-click presets for Normal, Single Loss, Multi-Loss, Timeout, Small/Large Window, and High Latency.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="glass-card rounded-2xl p-5 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center text-cyan-500">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{feat.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works & Benefits */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">How It Works</h2>
          <ol className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {[
              'Choose a ready-made scenario or customize frame count, window size N, delays, and loss rate.',
              'Start, pause, or step through transmission frame by frame while observing packets in the channel.',
              'Watch the receiver verify sequence numbers, discard out-of-order frames, and issue cumulative ACKs.',
              'Inspect timeout recoveries, retransmission bursts, and export your analytics report as PDF or CSV.',
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Benefits of the Simulator
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {[
              'Transforms abstract textbook ARQ state diagrams into concrete visual motion.',
              'Demonstrates why Go-Back-N retransmits intact post-loss frames compared to Selective Repeat.',
              'Quantifies how Window Size N trades off pipelining speed against retransmission penalty.',
              '100% browser-based with zero backend setup required for lab demonstrations.',
            ].map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onNavigate('learning')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 hover:underline pt-1"
          >
            Explore Learning Center <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Project Team Preview */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Project Team</h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Guide: <strong className="text-slate-800 dark:text-slate-200">Prof. Kiran M P</strong> •
            GEC Hassan (2026–27)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TEAM.map((member) => (
            <div
              key={member.usn}
              className="rounded-xl p-4 bg-slate-50 dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800"
            >
              <p className="text-sm font-bold text-slate-900 dark:text-white">{member.name}</p>
              <p className="text-xs font-mono text-cyan-500 mt-1">{member.usn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800/80">
        SLIDEFLOW — Sliding Window Protocol Simulator • Department of Computer Science & Engineering,
        Government Engineering College, Hassan (Academic Year 2026–27)
      </footer>
    </div>
  );
}
