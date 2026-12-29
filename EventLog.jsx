import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Trash2, Download, FileText, Filter } from 'lucide-react';
import { exportEventLogCSV } from '../logic/exportUtils';

const EVENT_BADGE = {
  INFO: 'bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-500/30',
  TRANSMIT: 'bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-500/30',
  RETRANSMIT: 'bg-purple-500/20 text-purple-600 dark:text-purple-300 border-purple-500/30',
  RECEIVED: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  ACK_GEN: 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
  ACK_RECV: 'bg-teal-500/20 text-teal-600 dark:text-teal-300 border-teal-500/30',
  WINDOW_SLIDE: 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
  DROPPED: 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/30',
  OUT_OF_ORDER: 'bg-orange-500/20 text-orange-600 dark:text-orange-300 border-orange-500/30',
  TIMEOUT: 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40',
  COMPLETE: 'bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 border-emerald-500/50',
};

export default function EventLog({ logs, config, onClear, onExportPDF }) {
  const [filterType, setFilterType] = useState('ALL');
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef(null);

  const filtered =
    filterType === 'ALL'
      ? logs
      : filterType === 'ERRORS'
      ? logs.filter((l) => ['DROPPED', 'OUT_OF_ORDER', 'TIMEOUT'].includes(l.type))
      : logs.filter((l) => l.type === filterType);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filtered.length, autoScroll]);

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Live Protocol Event Log
          </h3>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-200 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
            {filtered.length} events
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs">
            <Filter className="w-3 h-3 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent text-xs focus:outline-none text-slate-700 dark:text-slate-200"
            >
              <option value="ALL" className="dark:bg-navy-900">All Events</option>
              <option value="ERRORS" className="dark:bg-navy-900">Errors & Timeouts</option>
              <option value="TRANSMIT" className="dark:bg-navy-900">Transmissions</option>
              <option value="RETRANSMIT" className="dark:bg-navy-900">Retransmissions</option>
              <option value="ACK_RECV" className="dark:bg-navy-900">ACKs Received</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setAutoScroll((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
              autoScroll
                ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
                : 'bg-slate-100 dark:bg-navy-900 text-slate-500 border-slate-200 dark:border-slate-700'
            }`}
          >
            Auto-scroll
          </button>

          <button
            type="button"
            onClick={() => exportEventLogCSV(logs, config)}
            title="Download CSV"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-navy-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 transition"
          >
            <Download className="w-3 h-3 text-cyan-500" />
            CSV
          </button>

          {onExportPDF && (
            <button
              type="button"
              onClick={onExportPDF}
              title="Download PDF Report"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-navy-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-500/50 transition"
            >
              <FileText className="w-3 h-3 text-blue-500" />
              PDF
            </button>
          )}

          <button
            type="button"
            onClick={onClear}
            title="Clear Event Log"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>
      </div>

      {/* Log Stream */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-[230px] max-h-[340px] overflow-y-auto rounded-xl p-3 bg-slate-950/95 text-slate-200 font-mono text-xs space-y-1.5 border border-slate-800"
      >
        {filtered.length === 0 ? (
          <div className="text-slate-500 text-center py-8">No matching events recorded.</div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start gap-2.5 py-1 px-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <span className="text-slate-500 shrink-0 w-16 text-right">
                [{(entry.timeMs / 1000).toFixed(2)}s]
              </span>
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-bold border shrink-0 ${
                  EVENT_BADGE[entry.type] || EVENT_BADGE.INFO
                }`}
              >
                {entry.type}
              </span>
              <span className="text-slate-200 leading-relaxed">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
