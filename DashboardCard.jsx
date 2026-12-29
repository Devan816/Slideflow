import React from 'react';
import { motion } from 'framer-motion';

export default function DashboardCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  delay = 0,
}) {
  const accentStyles = {
    blue: 'from-blue-500/20 to-indigo-500/5 text-blue-500 dark:text-blue-400 border-blue-500/20',
    cyan: 'from-cyan-500/20 to-sky-500/5 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    emerald:
      'from-emerald-500/20 to-teal-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    amber:
      'from-amber-500/20 to-orange-500/5 text-amber-600 dark:text-amber-400 border-amber-500/20',
    rose: 'from-rose-500/20 to-red-500/5 text-rose-600 dark:text-rose-400 border-rose-500/20',
    purple:
      'from-violet-500/20 to-purple-500/5 text-violet-600 dark:text-purple-400 border-violet-500/20',
  };

  const style = accentStyles[accent] || accentStyles.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="glass-card rounded-2xl p-5 hover:border-blue-500/40 transition-all duration-200 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-mono">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${style} border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
